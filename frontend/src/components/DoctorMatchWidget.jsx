import React, { useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import axios from 'axios'

// Embeddable widget — drop this anywhere on Home page or Doctors page
const DoctorMatchWidget = () => {
  const { token, backendUrl } = useAppContext()
  const navigate = useNavigate()
  const [symptoms, setSymptoms] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [isListening, setIsListening] = useState(false)

  const startMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) { toast.error('Voice not supported — try Chrome'); return }
    const r = new SpeechRecognition()
    r.lang = 'en-US'
    r.onstart = () => setIsListening(true)
    r.onend = () => setIsListening(false)
    r.onresult = (e) => setSymptoms(e.results[0][0].transcript)
    r.start()
  }

  const findDoctors = async () => {
    if (!token) { navigate('/login'); return }
    if (!symptoms.trim()) { toast.error('Please describe your symptoms'); return }
    setLoading(true)
    try {
      const { data } = await axios.post(`${backendUrl}/api/user/match-doctors`,
        { symptoms },
        { headers: { token } }
      )
      if (data.success) setResults(data)
      else toast.error(data.message)
    } catch { toast.error('Could not match doctors') }
    finally { setLoading(false) }
  }

  return (
    <div className="bg-white rounded-3xl shadow-card-hover p-6 w-full max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
          <span className="text-xl">🔍</span>
        </div>
        <div>
          <h3 className="font-bold text-text-main">AI Doctor Matchmaker</h3>
          <p className="text-xs text-text-muted">Describe symptoms — we'll find the right specialist</p>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="flex-1 relative">
          <input
            type="text"
            value={symptoms}
            onChange={e => setSymptoms(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && findDoctors()}
            placeholder="e.g. headache and dizziness for 3 days..."
            className="input-field pr-10 w-full"
          />
          <button onClick={startMic}
            className={`absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center transition-colors
              ${isListening ? 'bg-red-100 text-red-500 animate-pulse' : 'text-gray-400 hover:text-primary hover:bg-gray-100'}`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </button>
        </div>
        <button onClick={findDoctors} disabled={loading} className="btn-primary px-5 disabled:opacity-50">
          {loading ? '...' : 'Match'}
        </button>
      </div>

      {results && (
        <div className="mt-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-text-main">
              Matched: <span className="text-primary">{results.matchedSpeciality}</span>
            </p>
            <span className="text-xs text-text-muted bg-gray-50 px-2 py-1 rounded-full">
              {results.doctors.length} found
            </span>
          </div>
          <div className="space-y-3">
            {results.doctors.map(doc => (
              <div key={doc._id}
                onClick={() => navigate(`/appointment/${doc._id}`)}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-primary/30 hover:bg-primary/5 cursor-pointer transition-colors">
                <img
                  src={doc.image || `https://ui-avatars.com/api/?name=${doc.name}&background=1A6DC4&color=fff&size=48`}
                  alt={doc.name}
                  className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-text-main text-sm truncate">{doc.name}</p>
                  <p className="text-xs text-primary">{doc.speciality} · {doc.experience}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-yellow-400 text-xs">★ {doc.rating || '4.5'}</span>
                    <span className="text-xs text-text-muted">· ${doc.fees}</span>
                  </div>
                </div>
                <div className="text-primary text-sm">→</div>
              </div>
            ))}
          </div>
          <button onClick={() => navigate('/doctors')} className="w-full text-center text-sm text-text-muted hover:text-text-main mt-3 py-2">
            Browse all doctors →
          </button>
        </div>
      )}
    </div>
  )
}

export default DoctorMatchWidget