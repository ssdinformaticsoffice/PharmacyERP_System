import { v2 as cloudinary } from "cloudinary";
import { AppError } from "../utils/error.js";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MIME_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const hasValidImageSignature = (buffer, mimeType) => {
  if (mimeType === "image/jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  return mimeType === "image/webp"
    && buffer.length >= 12
    && buffer.toString("ascii", 0, 4) === "RIFF"
    && buffer.toString("ascii", 8, 12) === "WEBP";
};

export const uploadImageBuffer = async (buffer, contentType, folder) => {
  const mimeType = String(contentType || "").split(";")[0].trim().toLowerCase();
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new AppError("Select an image to upload", 400);
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new AppError("Image must be 5 MB or smaller", 413);
  }
  if (!MIME_EXTENSIONS[mimeType] || !hasValidImageSignature(buffer, mimeType)) {
    throw new AppError("Upload a valid JPG, PNG, or WebP image", 415);
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUD_NAME || process.env.cloud_name;
  const apiKey = process.env.CLOUDINARY_API_KEY || process.env.API_KEY || process.env.api_key;
  const apiSecret = process.env.CLOUDINARY_API_SECRET
    || process.env.CLOUDINARY_API_SECRATE
    || process.env.API_SECRET
    || process.env.api_secret
    || process.env.API_SECRATE
    || process.env.api_secrate;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new AppError("Cloudinary is not configured. Set its cloud name, API key, and API secret in Backend/.env", 503);
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, uploaded) => {
        if (error) {
          const invalidSignature = /invalid signature/i.test(error.message || "");
          reject(new AppError(
            invalidSignature
              ? "Cloudinary rejected the credentials. Verify the cloud name, API key, and API secret are from the same Cloudinary account."
              : error.message || "Cloudinary image upload failed",
            502
          ));
          return;
        }
        if (!uploaded?.secure_url) {
          reject(new AppError("Cloudinary did not return an image URL", 502));
          return;
        }
        resolve(uploaded);
      }
    );
    stream.end(buffer);
  });
  return { url: result.secure_url };
};