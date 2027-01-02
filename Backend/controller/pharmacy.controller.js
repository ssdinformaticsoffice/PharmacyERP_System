import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Pharmacy from "../modules/pharmacy.model.js";
import Subscription from "../modules/subscription.model.js";
import Admin from "../modules/admin.model.js";
import Category from "../modules/category.model.js";
import Medicine from "../modules/medicine.model.js";
import { generateToken } from "../utils/generateToken.js";
import { generateSlug } from "../utils/generateSlug.js";
import { getPlanDetails, syncSubscriptionStatus } from "../middlewares/subscription.middleware.js";

const RESERVED_SUBDOMAINS = [
  "www", "admin", "superadmin", "api", "app", "auth", "login",
  "signup", "register", "support", "help", "pharmacy", "pharmora",
];

const signPayment = (paymentId, amount, subscriptionId) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(`${paymentId}:${amount}:${subscriptionId}`)
    .digest("hex");

const issueAdminToken = (admin, pharmacyId) =>
  generateToken({ id: admin._id, role: admin.role, pharmacyId }, "7d");

export const checkSubdomain = async (req, res) => {
  const subdomain = generateSlug(req.params.subdomain);

  if (subdomain.length < 3 || RESERVED_SUBDOMAINS.includes(subdomain)) {
    return res.status(400).json({
      success: true,
      available: false,
      message: "Subdomain is invalid or reserved",
    });
  }

  const exists = await Pharmacy.findOne({ subdomain });
  return res.status(200).json({
    success: true,
    available: !exists,
    subdomain,
  });
};

const getRegistrationToken = (req) =>
  req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1]
    : req.body.registrationToken;

const verifyRegistrationToken = (token) => {
  let decoded;
  try {
    decoded = jwtVerify(token);
  } catch {
    const err = new Error("Invalid or expired registration token");
    err.status = 401;
    throw err;
  }
  if (decoded.purpose !== "registration") {
    const err = new Error("Invalid registration token");
    err.status = 403;
    throw err;
  }
  return decoded;
};

export const registerStep1 = async (req, res) => {
  const { name, ownerName, email, phone, subdomain } = req.body;

  if (!name || !ownerName || !email || !phone || !subdomain) {
    return res.status(400).json({
      success: false,
      message: "Pharmacy Name, Owner Name, Email, Mobile Number and Subdomain are required",
    });
  }

  const slug = generateSlug(subdomain);
  if (slug.length < 3 || !/^[a-z0-9-]+$/.test(slug)) {
    return res.status(400).json({
      success: false,
      message: "Subdomain must be at least 3 characters (letters, numbers, hyphens)",
    });
  }
  if (RESERVED_SUBDOMAINS.includes(slug)) {
    return res.status(400).json({
      success: false,
      message: "This subdomain is reserved",
    });
  }

  const existing = await Pharmacy.findOne({
    $or: [
      { subdomain: slug },
      { email: email.toLowerCase().trim() },
      { phone: phone.trim() },
    ],
  });

  if (existing) {
    return res.status(409).json({
      success: false,
      message: "Subdomain, email or mobile number is already registered",
    });
  }

  const data = {
    name: name.trim(),
    ownerName: ownerName.trim(),
    email: email.toLowerCase().trim(),
    phone: phone.trim(),
    subdomain: slug,
  };

  const registrationToken = generateToken(
    { purpose: "registration", step: 1, data },
    "1d"
  );

  return res.status(201).json({
    success: true,
    message: "Step 1 completed",
    registrationToken,
    pharmacy: { ...data, registrationStep: 1 },
  });
};

export const registerStep2 = async (req, res) => {
  const { drugLicense, gstNumber, city, state, address, password, confirmPassword } = req.body;
  const token = getRegistrationToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Registration token is required",
    });
  }

  let decoded;
  try {
    decoded = verifyRegistrationToken(token);
  } catch (err) {
    return res.status(err.status || 401).json({
      success: false,
      message: err.message,
    });
  }

  if (Number(decoded.step) < 1 || !decoded.data) {
    return res.status(400).json({
      success: false,
      message: "Please complete Step 1 before Step 2",
    });
  }

  if (!drugLicense || !city || !state || !password || !confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Drug License Number, City, State, Password and Confirm Password are required",
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Password and Confirm Password do not match",
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 6 characters",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const data = {
    ...decoded.data,
    drugLicense: drugLicense.trim(),
    gstNumber: gstNumber ? gstNumber.trim() : "",
    city: city.trim(),
    state: state.trim(),
    address: address ? address.trim() : "",
    pendingPassword: hashedPassword,
  };

  const registrationToken = generateToken(
    { purpose: "registration", step: 2, data },
    "1d"
  );

  return res.status(200).json({
    success: true,
    message: "Step 2 completed",
    registrationToken,
    pharmacy: {
      name: data.name,
      subdomain: data.subdomain,
      registrationStep: 2,
    },
  });
};

export const registerStep3 = async (req, res) => {
  const { plan } = req.body;
  const token = getRegistrationToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Registration token is required",
    });
  }

  let decoded;
  try {
    decoded = verifyRegistrationToken(token);
  } catch (err) {
    return res.status(err.status || 401).json({
      success: false,
      message: err.message,
    });
  }

  if (Number(decoded.step) < 2 || !decoded.data?.pendingPassword) {
    return res.status(400).json({
      success: false,
      message: "Please complete Step 2 before selecting a subscription",
    });
  }

  const planDetails = await getPlanDetails(plan);
  if (!planDetails) {
    return res.status(400).json({
      success: false,
      message: "Invalid plan. Choose free_trial, monthly or yearly",
    });
  }

  const data = decoded.data;
  const existing = await Pharmacy.findOne({
    $or: [
      { subdomain: data.subdomain },
      { email: data.email },
      { phone: data.phone },
    ],
  });

  if (existing) {
    return res.status(409).json({
      success: false,
      message: "Subdomain, email or mobile number is already registered",
    });
  }

  const planKey = String(planDetails.key || plan || "").toLowerCase();
  const isFree = planKey === "free_trial" || Number(planDetails.amount) === 0;

  const pharmacy = await Pharmacy.create({
    name: data.name,
    ownerName: data.ownerName,
    email: data.email,
    phone: data.phone,
    subdomain: data.subdomain,
    drugLicense: data.drugLicense,
    gstNumber: data.gstNumber,
    city: data.city,
    state: data.state,
    address: data.address,
    pendingPassword: data.pendingPassword,
    registrationStep: 3,
    status: isFree ? "active" : "pending_payment",
    isRegistrationComplete: false,
  });

  const subscription = await Subscription.create({
    pharmacyId: pharmacy._id,
    plan: planKey,
    amount: planDetails.amount,
    startDate: planDetails.startDate,
    endDate: planDetails.endDate,
    status: "pending",
    paymentStatus: isFree ? "not_required" : "pending",
  });

  pharmacy.subscription = subscription._id;
  await pharmacy.save();

  if (isFree) {
    const result = await activatePharmacy(pharmacy, subscription, "trial_activated");
    return res.status(201).json(result);
  }

  const paymentId = `order_${subscription._id.toString()}_${Date.now()}`;
  const paymentSignature = signPayment(paymentId, subscription.amount, subscription._id.toString());
  subscription.paymentId = paymentId;
  subscription.paymentGateway = "pharmora_payment";
  subscription.paymentSignature = paymentSignature;
  await subscription.save();

  const verifyToken = generateToken(
    { id: pharmacy._id, purpose: "registration" },
    "1d"
  );

  return res.status(201).json({
    success: true,
    message: "Step 3 completed. Complete payment verification to activate your pharmacy.",
    requiresPayment: true,
    registrationToken: verifyToken,
    payment: {
      paymentId,
      amount: subscription.amount,
      currency: subscription.currency,
      plan: subscription.plan,
      signature: paymentSignature,
    },
  });
};

export const verifyPayment = async (req, res) => {
  const { registrationToken, paymentId, signature } = req.body;
  const token = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1]
    : registrationToken;

  if (!token || !paymentId || !signature) {
    return res.status(400).json({
      success: false,
      message: "Registration token, paymentId and signature are required",
    });
  }

  let decoded;
  try {
    decoded = jwtVerify(token);
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired registration token",
    });
  }

  const pharmacy = await Pharmacy.findById(decoded.id).select("+pendingPassword");
  if (!pharmacy || pharmacy.isRegistrationComplete) {
    return res.status(404).json({
      success: false,
      message: "Pending registration not found",
    });
  }

  const subscription = await Subscription.findById(pharmacy.subscription);
  if (!subscription) {
    return res.status(404).json({
      success: false,
      message: "Subscription not found",
    });
  }

  const expectedSignature = signPayment(
    paymentId,
    subscription.amount,
    subscription._id.toString()
  );

  if (signature !== expectedSignature) {
    subscription.paymentStatus = "failed";
    await subscription.save();

    return res.status(400).json({
      success: false,
      message: "Payment verification failed: invalid signature",
    });
  }

  const result = await activatePharmacy(pharmacy, subscription, paymentId);
  return res.status(200).json(result);
};

const jwtVerify = (token) => jwt.verify(token, process.env.JWT_SECRET);
async function activatePharmacy(pharmacy, subscription, paymentId) {
  let admin = await Admin.findOne({ pharmacyId: pharmacy._id });

  if (!admin) {
    admin = await Admin.create({
      pharmacyId: pharmacy._id,
      name: pharmacy.ownerName,
      email: pharmacy.email,
      phone: pharmacy.phone,
      password: pharmacy.pendingPassword,
      role: "admin",
      isActive: true,
    });
  }

  subscription.status = "active";
  subscription.paymentStatus = "verified";
  subscription.paymentId = paymentId || subscription.paymentId;
  subscription.verifiedAt = new Date();
  await subscription.save();

  pharmacy.status = "active";
  pharmacy.isRegistrationComplete = true;
  pharmacy.adminAccount = admin._id;
  pharmacy.pendingPassword = undefined;
  await pharmacy.save();

  return {
    success: true,
    message: "Pharmacy registered and Admin account created successfully",
    token: issueAdminToken(admin, pharmacy._id),
    pharmacy: {
      id: pharmacy._id,
      name: pharmacy.name,
      subdomain: pharmacy.subdomain,
      status: pharmacy.status,
      email: pharmacy.email,
    },
    subscription: {
      id: subscription._id,
      plan: subscription.plan,
      status: subscription.status,
      amount: subscription.amount,
      endDate: subscription.endDate,
    },
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  };
};


export const renewSubscription = async (req, res) => {
  const { plan } = req.body;
  const planDetails = await getPlanDetails(plan);
  const planKey = String(planDetails?.key || plan || "").toLowerCase();
  if (!planDetails) {
    return res.status(400).json({ success: false, message: "Invalid or inactive plan selected" });
  }

  const subscription = await Subscription.findOne({ pharmacyId: req.pharmacyId });
  if (!subscription) {
    return res.status(404).json({ success: false, message: "Subscription not found" });
  }

  const isFree = planKey === "free_trial" || Number(planDetails.amount) === 0;
  const baseDate = new Date(subscription.endDate) > new Date() ? new Date(subscription.endDate) : new Date();

  subscription.renewalHistory.push({
    plan: subscription.plan,
    amount: subscription.amount,
    startDate: subscription.startDate,
    endDate: subscription.endDate,
    paymentId: subscription.paymentId,
    renewedAt: new Date(),
  });

  subscription.plan = planKey;
  subscription.amount = Number(planDetails.amount) || 0;
  subscription.startDate = new Date();
  subscription.endDate = new Date(baseDate.getTime() + Number(planDetails.days || 30) * 24 * 60 * 60 * 1000);
  subscription.status = "active";
  subscription.paymentStatus = isFree ? "not_required" : "verified";
  subscription.paymentId = isFree ? `TRIAL-${Date.now()}` : `PAY-${Date.now()}`;
  subscription.paymentGateway = isFree ? "Free Trial" : "Manual/Offline";
  subscription.verifiedAt = new Date();
  await subscription.save();

  await Pharmacy.findByIdAndUpdate(req.pharmacyId, { status: "active" });

  return res.status(200).json({
    success: true,
    message: "Plan activated successfully",
    subscription: {
      plan: subscription.plan,
      status: subscription.status,
      amount: subscription.amount,
      startDate: subscription.startDate,
      endDate: subscription.endDate,
    },
  });
};

export const getMySubscription = async (req, res) => {
  const { subscription } = await syncSubscriptionStatus(req.pharmacyId);

  return res.status(200).json({
    success: true,
    subscription,
    daysRemaining: subscription
      ? Math.max(0, Math.ceil((new Date(subscription.endDate) - new Date()) / (24 * 60 * 60 * 1000)))
      : 0,
  });
};

export const getPublicSite = async (req, res) => {
  const pharmacy = await Pharmacy.findOne({
    subdomain: generateSlug(req.params.subdomain),
    isRegistrationComplete: true,
    status: "active",
  }).select("-pendingPassword");

  if (!pharmacy) {
    return res.status(404).json({
      success: false,
      message: "Pharmacy website not found",
    });
  }

  const { subscription, isActive } = await syncSubscriptionStatus(pharmacy._id);
  if (!isActive) {
    return res.status(403).json({
      success: false,
      message: "Pharmacy website is currently unavailable",
    });
  }

  const [categories, medicines] = await Promise.all([
    Category.find({ pharmacyId: pharmacy._id, isPublic: true }).sort({ name: 1 }),
    Medicine.find({ pharmacyId: pharmacy._id, isPublic: true }).sort({ name: 1 }),
  ]);

  return res.status(200).json({
    success: true,
    pharmacy: {
      name: pharmacy.name,
      ownerName: pharmacy.ownerName,
      subdomain: pharmacy.subdomain,
      phone: pharmacy.phone,
      email: pharmacy.email,
      city: pharmacy.city,
      state: pharmacy.state,
      address: pharmacy.address,
      website: pharmacy.website,
    },
    categories,
    medicines,
  });
};



