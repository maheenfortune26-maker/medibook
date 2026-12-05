import React, { useState, useEffect } from 'react'
import { useAppContext } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import axios from 'axios'

const DoctorDashboard = () => {
  const { doctorToken, backendUrl, doctorLogout } = useAppContext()
  const navigate = useNavigate()
  const [dashData, setDashData] = useState(null)
  const [profile, setProfile] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!doctorToken) { navigate('/login'); return }
    fetchData()
  }, [doctorToken])

  const fetchData = async () => {
    try {
      const headers = { token: doctorToken }
      const [dash, prof, appts] = await Promise.all([
        axios.get(`${backendUrl}/api/doctor/dashboard`, { headers }),
        axios.get(`${backendUrl}/api/doctor/profile`, { headers }),
        axios.get(`${backendUrl}/api/doctor/appointments`, { headers }),
      ])
      if (dash.data.success) setDashData(dash.data.dashData)
      if (prof.data.success) setProfile(prof.data.profileData)
      if (appts.data.success) setAppointments(appts.data.appointments)
    } catch { toast.error('Could not load dashboard') }
    finally { setLoading(false) }
  }

  const toggleAvailability = async () => {
    try {
      const { data } = await axios.post(`${backendUrl}/api/doctor/update-profile`,
        { fees: profile.fees, address: JSON.stringify(profile.address), available: !profile.available, about: profile.about },
        { headers: { token: doctorToken } }
      )
      if (data.success) { toast.success('Availability updated'); fetchData() }
    } catch { toast.error('Could not update') }
  }

  const completeAppointment = async (id) => {
    try {
      const { data } = await axios.post(`${backendUrl}/api/doctor/complete-appointment`,
        { appointmentId: id }, { headers: { token: doctorToken } }
      )
      if (data.success) { toast.success('Marked as complete'); fetchData() }
    } catch { toast.error('Could not update appointment') }
  }

  const cancelAppointment = async (id) => {
    try {
      const { data } = await axios.post(`${backendUrl}/api/doctor/cancel-appointment`,
        { appointmentId: id }, { headers: { token: doctorToken } }
      )
      if (data.success) { toast.success('Appointment cancelled'); fetchData() }
    } catch { toast.error('Could not cancel') }
  }

  if (!doctorToken) return null
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  )

  const stats = [
    { label: 'Earnings', value: `$${dashData?.earnings || 0}`, icon: '💰', color: 'from-green-400 to-green-600' },
    { label: 'Appointments', value: dashData?.appointments || 0, icon: '📅', color: 'from-blue-400 to-blue-600' },
    { label: 'Patients', value: dashData?.patients || 0, icon: '👥', color: 'from-purple-400 to-purple-600' },
  ]

  const upcoming = appointments.filter(a => !a.isCompleted && !a.cancelled)
  const completed = appointments.filter(a => a.isCompleted)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <img
            src={profile?.image || `https://ui-avatars.com/api/?name=${profile?.name || 'D'}&background=1A6DC4&color=fff&size=56`}
            alt="Doctor"
            className="w-14 h-14 rounded-2xl object-cover"
          />
          <div>
            <h1 className="text-2xl font-bold text-text-main">{profile?.name}</h1>
            <p className="text-primary font-medium">{profile?.speciality}</p>
            <div className="flex items-center gap-2 mt-1">
              <div className={`w-2 h-2 rounded-full ${profile?.available ? 'bg-green-400' : 'bg-gray-300'}`} />
              <span className="text-xs text-text-muted">{profile?.available ? 'Available' : 'Unavailable'}</span>
              <button onClick={toggleAvailability} className="text-xs text-primary hover:underline">
                (change)
              </button>
            </div>
          </div>
        </div>
        <button onClick={doctorLogout} className="btn-outline text-sm text-red-500 border-red-200 hover:bg-red-50">
          Sign Out
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {stats.map(({ label, value, icon, color }) => (
          <div key={label} className={`bg-gradient-to-br ${color} text-white rounded-2xl p-5`}>
            <div className="text-3xl mb-2">{icon}</div>
            <div className="text-2xl font-bold">{value}</div>
            <div className="text-white/80 text-sm">{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
        {[['overview', '📊 Overview'], ['upcoming', `📅 Upcoming (${upcoming.length})`], ['completed', `✅ Completed (${completed.length})`]].map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === key ? 'bg-white shadow text-primary' : 'text-text-muted'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-card">
            <h3 className="font-bold text-text-main mb-4">Profile Details</h3>
            <div className="space-y-3">
              {[
                { label: 'Degree', value: profile?.degree },
                { label: 'Experience', value: profile?.experience },
                { label: 'Consultation Fee', value: `$${profile?.fees}` },
                { label: 'License', value: profile?.licenseNumber || '—' },
                { label: 'Hospital', value: profile?.hospitalAffiliation || '—' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-text-muted">{label}</span>
                  <span className="text-sm font-medium text-text-main">{value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-card">
            <h3 className="font-bold text-text-main mb-4">Recent Appointments</h3>
            {dashData?.latestAppointments?.length ? (
              <div className="space-y-3">
                {dashData.latestAppointments.map((a, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <img
                      src={a.userData?.image || `https://ui-avatars.com/api/?name=${a.userData?.name || 'P'}&background=e8f0fe&color=1A6DC4&size=36`}
                      alt="Patient"
                      className="w-9 h-9 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-main truncate">{a.userData?.name}</p>
                      <p className="text-xs text-text-muted">{a.slotDate} · {a.slotTime}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                      ${a.isCompleted ? 'bg-green-100 text-green-600'
                        : a.cancelled ? 'bg-red-100 text-red-500'
                        : 'bg-blue-100 text-blue-600'}`}>
                      {a.isCompleted ? 'Done' : a.cancelled ? 'Cancelled' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-muted text-sm text-center py-6">No appointments yet</p>
            )}
          </div>
        </div>
      )}

      {/* Upcoming */}
      {activeTab === 'upcoming' && (
        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          {upcoming.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">📅</div>
              <p className="text-text-muted">No upcoming appointments</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {upcoming.map((a) => (
                <div key={a._id} className="flex items-center gap-4 p-5 hover:bg-gray-50 transition-colors">
                  <img
                    src={a.userData?.image || `https://ui-avatars.com/api/?name=${a.userData?.name || 'P'}&background=e8f0fe&color=1A6DC4&size=44`}
                    alt="Patient"
                    className="w-11 h-11 rounded-xl object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-text-main">{a.userData?.name}</p>
                    <p className="text-sm text-text-muted">{a.slotDate} at {a.slotTime}</p>
                    <p className="text-xs text-text-muted">{a.userData?.phone || ''}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => completeAppointment(a._id)}
                      className="text-xs bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg font-medium transition-colors">
                      ✓ Complete
                    </button>
                    <button onClick={() => cancelAppointment(a._id)}
                      className="text-xs bg-red-50 hover:bg-red-100 text-red-500 px-3 py-1.5 rounded-lg font-medium transition-colors border border-red-100">
                      ✕ Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Completed */}
      {activeTab === 'completed' && (
        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          {completed.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">✅</div>
              <p className="text-text-muted">No completed appointments yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {completed.map((a) => (
                <div key={a._id} className="flex items-center gap-4 p-5">
                  <img
                    src={a.userData?.image || `https://ui-avatars.com/api/?name=${a.userData?.name || 'P'}&background=e8f0fe&color=1A6DC4&size=44`}
                    alt="Patient"
                    className="w-11 h-11 rounded-xl object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-text-main">{a.userData?.name}</p>
                    <p className="text-sm text-text-muted">{a.slotDate} at {a.slotTime}</p>
                  </div>
                  <span className="text-xs bg-green-100 text-green-600 px-3 py-1 rounded-full font-medium">
                    Completed
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default DoctorDashboard