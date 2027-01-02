import React, { useState } from 'react'
import { CheckCircle2, ImagePlus, Lock, Mail, Phone, Shield, User } from 'lucide-react'
import { adminApi } from '../services/api'

const Profile = ({ store, onUpdateStore }) => {
  const [form, setForm] = useState({
    owner: store.owner,
    email: store.email,
    phone: store.phone,
    role: store.role,
    avatar: store.avatar || '',
  })
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [saved, setSaved] = useState(false)
  const [pwSaved, setPwSaved] = useState(false)
  const [profileError, setProfileError] = useState('')

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setProfileError('Choose a JPG, PNG, or WebP image.')
      e.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileError('Image must be 5 MB or smaller.')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setAvatarFile(file)
      setAvatarPreview(String(reader.result || ''))
      setProfileError('')
    }
    reader.onerror = () => setProfileError('Could not read the selected image.')
    reader.readAsDataURL(file)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setProfileError('')
    try {
      let avatar = form.avatar
      if (avatarFile) {
        const uploaded = await adminApi.uploadProfileAvatar(avatarFile)
        avatar = uploaded.data?.url
        if (!avatar) throw new Error('Image upload did not return a URL.')
        setForm((previous) => ({ ...previous, avatar }))
        setAvatarFile(null)
        setAvatarPreview('')
      }
      const updated = await onUpdateStore?.({
        owner: form.owner,
        email: form.email,
        phone: form.phone,
        avatar,
        ownerInitials: form.owner.trim()[0]?.toUpperCase() || 'S',
      })
      if (updated === false) return
      setForm((previous) => ({ ...previous, avatar }))
      setAvatarFile(null)
      setAvatarPreview('')
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (error) {
      setProfileError(error.message || 'Could not update profile.')
    }
  }

  const displayedAvatar = avatarPreview || form.avatar

  const handlePassword = (e) => {
    e.preventDefault()
    setPwSaved(true)
    setTimeout(() => setPwSaved(false), 2500)
  }

  return (
    <div className="space-y-5">
      {/* Banner Card */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#cdeadd] bg-gradient-to-r from-[#ebf8f1] to-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="relative">
            {displayedAvatar ? (
              <img src={displayedAvatar} alt={`${store.owner} profile`} className="h-16 w-16 rounded-2xl object-cover shadow-md" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0e8e55] to-[#07633b] text-2xl font-extrabold text-white shadow-md">
                {store.ownerInitials}
              </div>
            )}
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#0f1f2e]">{store.owner}</h2>
            <p className="text-sm font-medium text-[#4b5d6b]">
              {store.role} • {store.name}
            </p>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#e3f5ec] px-3 py-0.5 text-[11px] font-bold text-[#0b7a48]">
              <Shield className="h-3 w-3" /> Verified Store Account
            </span>
          </div>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3f5ec] px-4 py-1.5 text-xs font-bold text-[#0b7a48]">
            <CheckCircle2 className="h-4 w-4" /> Profile updated!
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Account Form */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs xl:col-span-7"
        >
          <h3 className="border-b border-slate-100 pb-3 text-base font-bold text-[#0f1f2e]">
            Personal Information
          </h3>
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#334155]">
              <ImagePlus className="h-3.5 w-3.5 text-[#0b7a48]" /> Profile Photo
            </label>
            <div className="flex items-center gap-3">
              {displayedAvatar ? (
                <img src={displayedAvatar} alt="Profile preview" className="h-14 w-14 rounded-full object-cover" />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e3f5ec] text-lg font-bold text-[#0b7a48]">
                  {store.ownerInitials}
                </div>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#edf9f3] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0b7a48]"
              />
              {displayedAvatar && (
                <button
                  type="button"
                  onClick={() => {
                    setForm((previous) => ({ ...previous, avatar: '' }))
                    setAvatarFile(null)
                    setAvatarPreview('')
                  }}
                  className="cursor-pointer text-xs font-semibold text-red-600"
                >
                  Remove
                </button>
              )}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">JPG, PNG, or WebP; max 5 MB</p>
            {profileError && <p role="alert" className="mt-2 text-sm text-red-600">{profileError}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#334155]">
                <User className="h-3.5 w-3.5 text-[#0b7a48]" /> Full Name
              </label>
              <input
                type="text"
                value={form.owner}
                onChange={(e) => setForm({ ...form, owner: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#334155]">
                <Mail className="h-3.5 w-3.5 text-[#0b7a48]" /> Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#334155]">
                <Phone className="h-3.5 w-3.5 text-[#0b7a48]" /> Mobile Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-[#0b7a48] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#09643b]"
            >
              Update Profile
            </button>
          </div>
        </form>

        {/* Security */}
        <form
          onSubmit={handlePassword}
          className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs xl:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="flex items-center gap-1.5 text-base font-bold text-[#0f1f2e]">
              <Lock className="h-4 w-4 text-[#0b7a48]" /> Change Password
            </h3>
            {pwSaved && (
              <span className="text-xs font-bold text-[#0b7a48]">Updated ✓</span>
            )}
          </div>

          <div className="space-y-3">
            <input
              type="password"
              required
              placeholder="Current Password"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
            />
            <input
              type="password"
              required
              placeholder="New Password"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
            />
            <input
              type="password"
              required
              placeholder="Confirm New Password"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0c854e]"
            />
          </div>

          <button
            type="submit"
            className="w-full cursor-pointer rounded-full border border-[#a8d6c0] bg-[#edf9f3] py-2.5 text-sm font-bold text-[#0b5e38] transition hover:bg-[#dff4ea]"
          >
            Save New Password
          </button>
        </form>
      </div>
    </div>
  )
}

export default Profile
