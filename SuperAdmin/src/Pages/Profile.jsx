import React, { useState, useRef } from 'react';
import { StatusBadge } from './SharedUI';
import { EditIcon, ShieldIcon, KeyIcon } from './Icons';
import { getInitials } from './mockData';
import { superAdminApi, normalizeProfile } from '../services/api';

export default function Profile({ authUser, onToast, onProfileUpdate }) {
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState({
    fullName: authUser?.name || 'Dr. Aarav Mehta',
    email: authUser?.email || 'admin@pharmasmart.io',
    mobile: authUser?.mobile || authUser?.phone || '',
    gender: authUser?.gender || 'Male',
    avatar: authUser?.avatar || '',
    adminId: 'ADM-0001',
    role: authUser?.role || 'Super Admin',
    status: 'Active',
    createdAt: '2024-06-15',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: profile.fullName,
    email: profile.email,
    mobile: profile.mobile,
    gender: profile.gender,
    avatar: profile.avatar,
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');

  const handleStartEdit = () => {
    setAvatarFile(null);
    setAvatarPreview('');
    setForm({
      fullName: profile.fullName,
      email: profile.email,
      mobile: profile.mobile,
      gender: profile.gender,
      avatar: profile.avatar,
    });
    setProfileError('');
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setAvatarFile(null);
    setAvatarPreview('');
    setForm({
      fullName: profile.fullName,
      email: profile.email,
      mobile: profile.mobile,
      gender: profile.gender,
      avatar: profile.avatar,
    });
    setProfileError('');
    setIsEditing(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setProfileError('Choose a JPG, PNG, or WebP image.');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileError('Image must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarFile(file);
      setAvatarPreview(String(reader.result || ''));
      setProfileError('');
    };
    reader.onerror = () => setProfileError('Could not read the selected image.');
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');

    if (!form.fullName.trim() || !form.email.trim() || !form.mobile.trim()) {
      setProfileError('Full name, email, and mobile number are required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setProfileError('Please enter a valid email address.');
      return;
    }

    try {
      setIsSavingProfile(true);
      let avatar = form.avatar;
      if (avatarFile) {
        const uploaded = await superAdminApi.uploadProfileAvatar(avatarFile);
        avatar = uploaded.data?.url;
        if (!avatar) throw new Error('Image upload did not return a URL.');
        setForm((prev) => ({ ...prev, avatar }));
        setAvatarFile(null);
        setAvatarPreview('');
      }
      const data = await superAdminApi.updateProfile({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        gender: form.gender,
        avatar,
      });
      const updatedProfile = normalizeProfile(data.profile || data.superAdmin);
      setProfile((prev) => ({ ...prev, ...updatedProfile }));
      onProfileUpdate?.(updatedProfile);
      setForm((prev) => ({ ...prev, avatar }));
      setAvatarFile(null);
      setAvatarPreview('');
      setIsEditing(false);
      onToast('Profile updated successfully');
    } catch (err) {
      setProfileError(err.message || 'Could not update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (
      !passwords.currentPassword.trim() ||
      !passwords.newPassword.trim() ||
      !passwords.confirmPassword.trim()
    ) {
      setPasswordError('All password fields are required.');
      return;
    }

    if (passwords.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }

    try {
      await superAdminApi.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
        confirmPassword: passwords.confirmPassword,
      });
      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      onToast('Password changed successfully');
    } catch (err) {
      setPasswordError(err.message || 'Could not change password.');
    }
  };

  const handleCancelPassword = () => {
    setPasswords({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setPasswordError('');
  };

  const displayedAvatar = isEditing ? (avatarPreview || form.avatar) : profile.avatar;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Super Admin Profile
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            View and update your personal details, account information, and password.
          </p>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleStartEdit}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <EditIcon className="w-4 h-4" />
            Edit Profile
          </button>
        )}
      </div>

      {/* Personal Information Card */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative shrink-0">
            {displayedAvatar ? (
              <img
                src={displayedAvatar}
                alt={profile.fullName}
                className="w-20 h-20 rounded-full object-cover border-2 border-teal-500/30"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-500 to-sky-600 text-white text-2xl font-bold flex items-center justify-center border-2 border-teal-500/20">
                {getInitials(profile.fullName, 'SA')}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-lg font-bold text-slate-900 truncate">
                {profile.fullName}
              </h3>
              <StatusBadge status={profile.status} />
            </div>
            <p className="text-sm text-slate-500 mt-0.5">{profile.email}</p>
            {isEditing && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Change Photo
                </button>
                {(avatarPreview || form.avatar) && (
                  <button
                    type="button"
                    onClick={() => {
                      setForm((prev) => ({ ...prev, avatar: '' }));
                      setAvatarFile(null);
                      setAvatarPreview('');
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="p-6 space-y-5">
          {profileError && (
            <div className="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {profileError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
                  required
                />
              ) : (
                <p className="px-3.5 py-2 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-100 rounded-lg">
                  {profile.fullName}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              {isEditing ? (
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
                  required
                />
              ) : (
                <p className="px-3.5 py-2 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-100 rounded-lg">
                  {profile.email}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mobile Number
              </label>
              {isEditing ? (
                <input
                  type="tel"
                  value={form.mobile}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, mobile: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
                  required
                />
              ) : (
                <p className="px-3.5 py-2 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-100 rounded-lg">
                  {profile.mobile}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Gender
              </label>
              {isEditing ? (
                <select
                  value={form.gender}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, gender: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              ) : (
                <p className="px-3.5 py-2 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-100 rounded-lg">
                  {profile.gender}
                </p>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </div>
      </form>

      {/* Read-Only Account Information Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
          <ShieldIcon className="w-5 h-5 text-teal-600" />
          <h3 className="text-base font-semibold text-slate-900">
            Account Information
          </h3>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-1.5">
              Admin ID
            </p>
            <input
              type="text"
              value={profile.adminId}
              readOnly
              className="w-full px-3 py-2 text-sm font-mono font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg cursor-not-allowed"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 mb-1.5">Role</p>
            <input
              type="text"
              value={profile.role}
              readOnly
              className="w-full px-3 py-2 text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg cursor-not-allowed"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 mb-1.5">
              Account Status
            </p>
            <div className="h-[38px] px-3 flex items-center bg-slate-50 border border-slate-200 rounded-lg">
              <StatusBadge status={profile.status} />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 mb-1.5">
              Account Created
            </p>
            <input
              type="text"
              value={profile.createdAt}
              readOnly
              className="w-full px-3 py-2 text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      {/* Change Password Card */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6 space-y-5"
      >
        <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
          <KeyIcon className="w-5 h-5 text-teal-600" />
          <h3 className="text-base font-semibold text-slate-900">
            Change Password
          </h3>
        </div>

        {passwordError && (
          <div className="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {passwordError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords((prev) => ({
                  ...prev,
                  currentPassword: e.target.value,
                }))
              }
              placeholder="Enter current password"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              New Password
            </label>
            <input
              type="password"
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords((prev) => ({
                  ...prev,
                  newPassword: e.target.value,
                }))
              }
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Confirm Password
            </label>
            <input
              type="password"
              value={passwords.confirmPassword}
              onChange={(e) =>
                setPasswords((prev) => ({
                  ...prev,
                  confirmPassword: e.target.value,
                }))
              }
              placeholder="Re-enter new password"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={handleCancelPassword}
            className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
