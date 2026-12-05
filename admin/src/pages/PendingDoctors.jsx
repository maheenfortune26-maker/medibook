import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import axios from 'axios'

// This is an admin panel component — goes in admin/src/pages/admin/PendingDoctors.jsx
const PendingDoctors = () => {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [rejectModal, setRejectModal] = useState(null) // docId
  const [rejectReason, setRejectReason] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'
  const atoken = localStorage.getItem('aToken')

  const fetchPending = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/pending-doctors`, {
        headers: { atoken }
      })
      if (data.success) setDoctors(data.doctors)
    } catch {
      toast.error('Could not load pending doctors')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPending() }, [])

  const approve = async (docId) => {
    setActionLoading(true)
    try {
      const { data } = await axios.post(`${backendUrl}/api/admin/approve-doctor`, { docId }, { headers: { atoken } })
      if (data.success) {
        toast.success('Doctor approved!')
        setDoctors(prev => prev.filter(d => d._id !== docId))
      } else toast.error(data.message)
    } catch {
      toast.error('Action failed')
    } finally {
      setActionLoading(false)
    }
  }

  const reject = async () => {
    if (!rejectReason.trim()) { toast.error('Please provide a rejection reason'); return }
    setActionLoading(true)
    try {
      const { data } = await axios.post(`${backendUrl}/api/admin/reject-doctor`,
        { docId: rejectModal, reason: rejectReason }, { headers: { atoken } })
      if (data.success) {
        toast.success('Doctor rejected')
        setDoctors(prev => prev.filter(d => d._id !== rejectModal))
        setRejectModal(null)
        setRejectReason('')
      } else toast.error(data.message)
    } catch {
      toast.error('Action failed')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
    </div>
  )

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Pending Doctor Applications</h1>
        <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm font-medium">
          {doctors.length} pending
        </span>
      </div>

      {doctors.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">✅</div>
          <h3 className="text-lg font-semibold text-gray-700">All caught up!</h3>
          <p className="text-gray-400 mt-1">No pending doctor applications.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {doctors.map(doc => (
            <div key={doc._id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start gap-4">
                <img
                  src={doc.image || `https://ui-avatars.com/api/?name=${doc.name}&background=1A6DC4&color=fff&size=80`}
                  alt={doc.name}
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{doc.name}</h3>
                      <p className="text-primary font-medium">{doc.speciality}</p>
                      <p className="text-gray-500 text-sm">{doc.email}</p>
                    </div>
                    <span className="bg-amber-50 text-amber-600 text-xs px-2 py-1 rounded-full font-medium flex-shrink-0">
                      Self-registered
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                    {[
                      { label: 'Degree', value: doc.degree },
                      { label: 'Experience', value: doc.experience },
                      { label: 'Fees', value: `$${doc.fees}` },
                      { label: 'Phone', value: doc.phone || '—' },
                    ].map(({ label, value }) => (
                      <div key={label} className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                        <p className="text-sm font-semibold text-gray-700">{value}</p>
                      </div>
                    ))}
                  </div>

                  {doc.licenseNumber && (
                    <div className="mt-3 bg-blue-50 rounded-xl p-3">
                      <p className="text-xs text-blue-500">License: <span className="font-semibold text-blue-700">{doc.licenseNumber}</span></p>
                      {doc.hospitalAffiliation && (
                        <p className="text-xs text-blue-500 mt-1">Hospital: <span className="font-semibold text-blue-700">{doc.hospitalAffiliation}</span></p>
                      )}
                    </div>
                  )}

                  {doc.about && (
                    <p className="text-sm text-gray-500 mt-3 line-clamp-2">{doc.about}</p>
                  )}

                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={() => approve(doc._id)}
                      disabled={actionLoading}
                      className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50">
                      ✓ Approve
                    </button>
                    <button
                      onClick={() => setRejectModal(doc._id)}
                      disabled={actionLoading}
                      className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-5 py-2 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 border border-red-100">
                      ✕ Reject
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-bold text-gray-800 mb-2">Reject Application</h3>
            <p className="text-sm text-gray-500 mb-4">The doctor will be notified with this reason.</p>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              rows={3}
              placeholder="e.g. License verification failed, incomplete application..."
              className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-300"
            />
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setRejectModal(null); setRejectReason('') }}
                className="flex-1 border border-gray-200 rounded-xl py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={reject} disabled={actionLoading}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-xl py-2 text-sm font-semibold transition-colors disabled:opacity-50">
                {actionLoading ? 'Processing...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PendingDoctors