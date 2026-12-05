import React, { useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import axios from 'axios'

const TAB_BASIC = 'basic'
const TAB_HEALTH = 'health'
const TAB_EMERGENCY = 'emergency'

const MyProfile = () => {
  const { userData, setUserData, token, backendUrl, loadUserProfile } = useAppContext()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState(TAB_BASIC)
  const [isEdit, setIsEdit] = useState(false)
  const [image, setImage] = useState(null)
  const [loading, setLoading] = useState(false)

  const updateProfile = async () => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('name', userData.name)
      formData.append('phone', userData.phone)
      formData.append('address', JSON.stringify(userData.address))
      formData.append('gender', userData.gender)
      formData.append('dob', userData.dob)
      if (image) formData.append('image', image)

      const { data } = await axios.post(`${backendUrl}/api/user/update-profile`, formData, { headers: { token } })
      if (data.success) {
        toast.success('Profile updated!')
        await loadUserProfile()
        setIsEdit(false)
        setImage(null)
      } else toast.error(data.message)
    } catch { toast.error('Could not update profile') } finally { setLoading(false) }
  }

  if (!userData) return (
    <div className="flex items-center justify-center min-h-96">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
    </div>
  )

  const h = userData.medicalHistory || {}
  const onboardingDone = userData.onboardingCompleted

  const InfoRow = ({ label, value }) => (
    <div className="flex justify-between py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-text-muted">{label}</span>
      <span className="text-sm font-medium text-text-main text-right max-w-[55%]">{value || '—'}</span>
    </div>
  )

  const ChipList = ({ items }) => {
    if (!items || items.length === 0) return <span className="text-sm text-text-muted">None</span>
    return (
      <div className="flex flex-wrap gap-1.5">
        {items.map(item => (
          <span key={item} className="bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full font-medium">{item}</span>
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="section-title mb-6">My Profile</h1>

      <div className="bg-white rounded-3xl shadow-card overflow-hidden">
        {/* Profile header */}
        <div className="bg-gradient-to-r from-primary to-primary-dark p-8 text-white text-center">
          <div className="relative inline-block mb-4">
            <img
              src={image ? URL.createObjectURL(image) : (userData.image || `https://ui-avatars.com/api/?name=${userData.name}&background=fff&color=1A6DC4&size=120`)}
              alt="Profile"
              className="w-24 h-24 rounded-2xl object-cover border-4 border-white/30"
            />
            {isEdit && (
              <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-lg flex items-center justify-center cursor-pointer shadow">
                <span className="text-sm">📷</span>
                <input type="file" accept="image/*" hidden onChange={e => setImage(e.target.files[0])} />
              </label>
            )}
          </div>
          {isEdit ? (
            <input
              value={userData.name}
              onChange={e => setUserData({ ...userData, name: e.target.value })}
              className="bg-white/20 text-white placeholder-white/70 rounded-xl px-4 py-2 text-center font-bold text-lg w-full max-w-xs"
            />
          ) : (
            <h2 className="text-xl font-bold">{userData.name}</h2>
          )}
          <p className="text-blue-100 text-sm mt-1">{userData.email}</p>
          {!onboardingDone && (
            <button
              onClick={() => navigate('/onboarding')}
              className="mt-3 bg-white/20 hover:bg-white/30 text-white text-sm px-4 py-1.5 rounded-full transition-colors border border-white/30">
              ⚕️ Complete health profile →
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {[
            [TAB_BASIC, '👤 Basic'],
            [TAB_HEALTH, '🏥 Health'],
            [TAB_EMERGENCY, '🚨 Emergency'],
          ].map(([key, label]) => (
            <button key={key} onClick={() => setActiveTab(key)}
              className={`flex-1 py-3 text-sm font-medium transition-colors
                ${activeTab === key ? 'text-primary border-b-2 border-primary' : 'text-text-muted hover:text-text-main'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="p-6">
          {activeTab === TAB_BASIC && (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-medium text-text-muted uppercase tracking-wide mb-1 block">Phone</label>
                  {isEdit
                    ? <input value={userData.phone} onChange={e => setUserData({ ...userData, phone: e.target.value })} className="input-field" />
                    : <p className="text-text-main font-medium">{userData.phone || '—'}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-text-muted uppercase tracking-wide mb-1 block">Date of Birth</label>
                  {isEdit
                    ? <input type="date" value={userData.dob} onChange={e => setUserData({ ...userData, dob: e.target.value })} className="input-field" />
                    : <p className="text-text-main font-medium">{userData.dob || '—'}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-text-muted uppercase tracking-wide mb-1 block">Gender</label>
                  {isEdit
                    ? (
                      <select value={userData.gender} onChange={e => setUserData({ ...userData, gender: e.target.value })} className="input-field">
                        <option>Not Selected</option>
                        <option>Male</option><option>Female</option><option>Other</option>
                      </select>
                    )
                    : <p className="text-text-main font-medium">{userData.gender || '—'}</p>}
                </div>
                {h.bloodGroup && (
                  <div>
                    <label className="text-xs font-medium text-text-muted uppercase tracking-wide mb-1 block">Blood Group</label>
                    <p className="text-text-main font-medium">{h.bloodGroup}</p>
                  </div>
                )}
                {h.height && (
                  <div>
                    <label className="text-xs font-medium text-text-muted uppercase tracking-wide mb-1 block">Height / Weight</label>
                    <p className="text-text-main font-medium">{h.height} cm / {h.weight} kg</p>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-text-muted uppercase tracking-wide mb-1 block">Address</label>
                {isEdit ? (
                  <div className="space-y-2">
                    <input value={userData.address?.line1} onChange={e => setUserData({ ...userData, address: { ...userData.address, line1: e.target.value } })} className="input-field" placeholder="Address Line 1" />
                    <input value={userData.address?.line2} onChange={e => setUserData({ ...userData, address: { ...userData.address, line2: e.target.value } })} className="input-field" placeholder="Address Line 2" />
                  </div>
                ) : (
                  <p className="text-text-main font-medium">
                    {userData.address?.line1 ? `${userData.address.line1}, ${userData.address.line2}` : '—'}
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                {isEdit ? (
                  <>
                    <button onClick={updateProfile} disabled={loading} className="btn-primary flex-1 disabled:opacity-50">
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button onClick={() => { setIsEdit(false); setImage(null) }} className="btn-outline flex-1">Cancel</button>
                  </>
                ) : (
                  <button onClick={() => setIsEdit(true)} className="btn-primary">Edit Profile</button>
                )}
              </div>
            </div>
          )}

          {activeTab === TAB_HEALTH && (
            <div className="space-y-5">
              {!onboardingDone ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">📋</div>
                  <h3 className="font-bold text-text-main mb-2">Health Profile Not Set Up</h3>
                  <p className="text-text-muted text-sm mb-4">Complete your health onboarding to see your medical history here and get better doctor matches.</p>
                  <button onClick={() => navigate('/onboarding')} className="btn-primary">Complete Health Profile</button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="text-xs font-medium text-text-muted uppercase tracking-wide mb-2 block">Chronic Conditions</label>
                    <ChipList items={h.chronicConditions} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-text-muted uppercase tracking-wide mb-2 block">Known Allergies</label>
                    <ChipList items={h.allergies} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-text-muted uppercase tracking-wide mb-2 block">Current Medications</label>
                    <ChipList items={h.currentMedications} />
                  </div>
                  <InfoRow label="Past Surgeries" value={h.pastSurgeries} />
                  <InfoRow label="Family History" value={h.familyHistory} />
                  <div className="grid grid-cols-3 gap-3 mt-2">
                    {[
                      { label: 'Smoking', value: h.smokingStatus, icon: '🚬' },
                      { label: 'Alcohol', value: h.alcoholUse, icon: '🍷' },
                      { label: 'Exercise', value: h.exerciseFrequency, icon: '🏃' },
                    ].map(({ label, value, icon }) => (
                      <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
                        <div className="text-xl mb-1">{icon}</div>
                        <p className="text-xs text-text-muted">{label}</p>
                        <p className="text-sm font-semibold text-text-main mt-0.5">{value || '—'}</p>
                      </div>
                    ))}
                  </div>
                  {h.primaryConcern && (
                    <div className="bg-blue-50 rounded-xl p-4">
                      <p className="text-xs text-blue-500 mb-1">Primary Health Concern</p>
                      <p className="text-sm text-blue-800">{h.primaryConcern}</p>
                    </div>
                  )}
                  <button onClick={() => navigate('/onboarding')} className="btn-outline text-sm">
                    Update Health Profile
                  </button>
                </>
              )}
            </div>
          )}

          {activeTab === TAB_EMERGENCY && (
            <div className="space-y-4">
              {!onboardingDone ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">🚨</div>
                  <p className="text-text-muted text-sm mb-4">Complete your health profile to set emergency contacts.</p>
                  <button onClick={() => navigate('/onboarding')} className="btn-primary">Complete Health Profile</button>
                </div>
              ) : (
                <>
                  <div className="bg-red-50 rounded-xl p-4">
                    <InfoRow label="Emergency Contact" value={h.emergencyContactName} />
                    <InfoRow label="Emergency Phone" value={h.emergencyContactPhone} />
                  </div>
                  <div className="bg-blue-50 rounded-xl p-4">
                    <InfoRow label="Insurance Provider" value={h.insuranceProvider} />
                  </div>
                  <button onClick={() => navigate('/onboarding')} className="btn-outline text-sm">
                    Update Emergency Info
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick access cards */}
      <div className="grid grid-cols-2 gap-4 mt-6">
        <button onClick={() => navigate('/ai-chat')}
          className="bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-2xl p-5 text-left hover:opacity-90 transition-opacity">
          <div className="text-2xl mb-2">🤖</div>
          <p className="font-bold text-sm">AI Health Chat</p>
          <p className="text-blue-100 text-xs mt-1">Discuss symptoms & get guidance</p>
        </button>
        <button onClick={() => navigate('/doctors')}
          className="bg-gradient-to-br from-primary to-primary-dark text-white rounded-2xl p-5 text-left hover:opacity-90 transition-opacity">
          <div className="text-2xl mb-2">🩺</div>
          <p className="font-bold text-sm">Find Doctors</p>
          <p className="text-blue-100 text-xs mt-1">Matched to your health profile</p>
        </button>
      </div>
    </div>
  )
}

export default MyProfile