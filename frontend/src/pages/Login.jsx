import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { toast } from 'react-toastify'
import axios from 'axios'

// ✅ Defined OUTSIDE Login so React keeps the same component & input focus across re-renders
const Field = ({ label, children }) => (
  <div>
    <label className="text-sm font-medium text-text-main mb-1 block">{label}</label>
    {children}
  </div>
)

const Login = () => {
  const navigate = useNavigate()
  const { token, setToken, backendUrl, setDoctorToken } = useAppContext()
  const [userType, setUserType] = useState('patient')
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    name: '', email: '', password: '',
    speciality: '', degree: '', experience: '', about: '',
    fees: '', licenseNumber: '', hospitalAffiliation: '', phone: '', address: ''
  })

  useEffect(() => {
    if (token) navigate('/')
  }, [token, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (userType === 'patient') {
        const endpoint = mode === 'login' ? '/api/user/login' : '/api/user/register'
        const payload = mode === 'login'
          ? { email: form.email, password: form.password }
          : { name: form.name, email: form.email, password: form.password }

        const { data } = await axios.post(`${backendUrl}${endpoint}`, payload)
        if (data.success) {
          setToken(data.token)
          localStorage.setItem('token', data.token)
          toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!')
          if (!data.onboardingCompleted && mode === 'register') {
            navigate('/onboarding')
          }
        } else {
          toast.error(data.message)
        }
      } else {
        if (mode === 'login') {
          const { data } = await axios.post(`${backendUrl}/api/doctor/login`, {
            email: form.email, password: form.password
          })
          if (data.success) {
            localStorage.setItem('dtoken', data.token)
            setDoctorToken(data.token)
            toast.success('Welcome, Doctor!')
            navigate('/doctor-dashboard')
          } else {
            toast.error(data.message)
          }
        } else {
          const formData = new FormData()
          Object.entries(form).forEach(([k, v]) => { if (v) formData.append(k, v) })
          formData.set('address', JSON.stringify({ line1: form.address, line2: '' }))

          const { data } = await axios.post(`${backendUrl}/api/doctor/register`, formData)
          if (data.success) {
            toast.success(data.message)
            setMode('login')
          } else {
            toast.error(data.message)
          }
        }
      }
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const specialities = [
    'General physician', 'Gynecologist', 'Dermatologist', 'Pediatricians',
    'Neurologist', 'Gastroenterologist', 'Cardiologist', 'Orthopedic Surgeon',
    'Psychiatrist', 'Ophthalmologist', 'ENT Specialist', 'Urologist'
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="text-2xl font-bold text-primary">Medi<span className="text-gray-800">Book</span></span>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-lg p-8">
          {/* Patient / Doctor tabs */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-5">
            {[['patient', '🧑‍⚕️ Patient'], ['doctor', '👨‍⚕️ Doctor']].map(([key, label]) => (
              <button type="button" key={key} onClick={() => { setUserType(key); setMode('login') }}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors
                  ${userType === key ? 'bg-white shadow text-primary' : 'text-gray-500'}`}>
                {label}
              </button>
            ))}
          </div>

          {/* Login / Register tabs */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6">
            {[['login', 'Sign In'], ['register', userType === 'doctor' ? 'Join as Doctor' : 'Create Account']].map(([key, label]) => (
              <button type="button" key={key} onClick={() => setMode(key)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors
                  ${mode === key ? 'bg-white shadow text-primary' : 'text-gray-500'}`}>
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <Field label="Full Name">
                <input type="text" required value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </Field>
            )}

            <Field label="Email Address">
              <input type="email" required value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </Field>

            <Field label="Password">
              <input type="password" required value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="At least 8 characters"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </Field>

            {userType === 'doctor' && mode === 'register' && (
              <>
                <Field label="Speciality">
                  <select required value={form.speciality}
                    onChange={e => setForm({ ...form, speciality: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                    <option value="">Select your speciality</option>
                    {specialities.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Degree">
                    <input type="text" required value={form.degree}
                      onChange={e => setForm({ ...form, degree: e.target.value })}
                      placeholder="MBBS, MD"
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </Field>
                  <Field label="Experience">
                    <input type="text" required value={form.experience}
                      onChange={e => setForm({ ...form, experience: e.target.value })}
                      placeholder="5 Years"
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Consultation Fee ($)">
                    <input type="number" required value={form.fees}
                      onChange={e => setForm({ ...form, fees: e.target.value })}
                      placeholder="50"
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </Field>
                  <Field label="Phone">
                    <input type="tel" value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      placeholder="+92300..."
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </Field>
                </div>
                <Field label="Medical License Number">
                  <input type="text" required value={form.licenseNumber}
                    onChange={e => setForm({ ...form, licenseNumber: e.target.value })}
                    placeholder="Your PMDC license number"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </Field>
                <Field label="Hospital / Clinic Name">
                  <input type="text" value={form.hospitalAffiliation}
                    onChange={e => setForm({ ...form, hospitalAffiliation: e.target.value })}
                    placeholder="e.g. PIMS Hospital, Islamabad"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </Field>
                <Field label="Clinic Address">
                  <input type="text" value={form.address}
                    onChange={e => setForm({ ...form, address: e.target.value })}
                    placeholder="Street, City"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </Field>
                <Field label="About / Professional Bio">
                  <textarea required value={form.about}
                    onChange={e => setForm({ ...form, about: e.target.value })}
                    rows={3} placeholder="Brief description of your expertise and approach..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
                </Field>
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                  <p className="text-xs text-amber-700 font-medium">⏳ Approval Required</p>
                  <p className="text-xs text-amber-600 mt-0.5">Your application will be reviewed by our admin team within 24-48 hours before your profile goes live.</p>
                </div>
              </>
            )}

            <button type="submit" disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark text-white py-3 rounded-xl font-semibold text-sm transition-colors mt-2 disabled:opacity-50">
              {loading ? 'Please wait...'
                : mode === 'login' ? 'Sign In'
                : userType === 'doctor' ? 'Submit Application'
                : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="text-primary font-semibold hover:underline">
              {mode === 'login' ? (userType === 'doctor' ? 'Join as Doctor' : 'Sign up free') : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login