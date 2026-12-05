import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { toast } from 'react-toastify'
import axios from 'axios'

const steps = [
  { id: 'basic', title: 'Basic Info', icon: '👤' },
  { id: 'health', title: 'Health History', icon: '🏥' },
  { id: 'lifestyle', title: 'Lifestyle', icon: '🌿' },
  { id: 'emergency', title: 'Emergency & Insurance', icon: '🚨' },
]

const CHRONIC_OPTIONS = [
  'Diabetes', 'Hypertension', 'Asthma', 'Heart Disease',
  'Arthritis', 'Thyroid', 'Cancer', 'Kidney Disease', 'None'
]

const ALLERGY_OPTIONS = [
  'Penicillin', 'Aspirin', 'Sulfa drugs', 'Latex',
  'Peanuts', 'Shellfish', 'Pollen', 'Dust', 'None'
]

const SPECIALITIES = [
  'General physician', 'Gynecologist', 'Dermatologist', 'Pediatricians',
  'Neurologist', 'Gastroenterologist', 'Cardiologist', 'Psychiatrist', 'Not Sure'
]

const Onboarding = () => {
  const navigate = useNavigate()
  const { token, backendUrl, loadUserProfile } = useAppContext()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    // Basic
    gender: '', dob: '', phone: '', height: '', weight: '', bloodGroup: '',
    // Health
    chronicConditions: [], allergies: [], currentMedications: '',
    pastSurgeries: '', familyHistory: '',
    // Lifestyle
    smokingStatus: 'Never', alcoholUse: 'Never', exerciseFrequency: 'Sometimes',
    primaryConcern: '', preferredSpeciality: 'Not Sure',
    // Emergency
    emergencyContactName: '', emergencyContactPhone: '', insuranceProvider: ''
  })

  const toggle = (field, value) => {
    setForm(f => ({
      ...f,
      [field]: f[field].includes(value)
        ? f[field].filter(v => v !== value)
        : [...f[field].filter(v => v !== 'None'), value]
    }))
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const payload = {
        ...form,
        currentMedications: form.currentMedications.split(',').map(s => s.trim()).filter(Boolean),
      }
      const { data } = await axios.post(`${backendUrl}/api/user/complete-onboarding`, payload, {
        headers: { token }
      })
      if (data.success) {
        toast.success('Health profile saved! Welcome to MediBook 🎉')
        await loadUserProfile()
        navigate('/')
      } else {
        toast.error(data.message)
      }
    } catch {
      toast.error('Could not save profile')
    } finally {
      setLoading(false)
    }
  }

  const nextStep = () => {
    if (step < steps.length - 1) setStep(s => s + 1)
    else handleSubmit()
  }

  const Field = ({ label, children, hint }) => (
    <div>
      <label className="text-sm font-semibold text-text-main mb-1 block">{label}</label>
      {hint && <p className="text-xs text-text-muted mb-1">{hint}</p>}
      {children}
    </div>
  )

  const ChipGroup = ({ options, selected, onToggle }) => (
    <div className="flex flex-wrap gap-2">
      {options.map(opt => (
        <button key={opt} type="button"
          onClick={() => onToggle(opt)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors
            ${selected.includes(opt)
              ? 'bg-primary text-white border-primary'
              : 'bg-white text-text-muted border-gray-200 hover:border-primary'}`}>
          {opt}
        </button>
      ))}
    </div>
  )

  const renderStep = () => {
    switch (steps[step].id) {
      case 'basic':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Gender">
                <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className="input-field">
                  <option value="">Select</option>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </Field>
              <Field label="Date of Birth">
                <input type="date" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })} className="input-field" />
              </Field>
            </div>
            <Field label="Phone Number">
              <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1234567890" className="input-field" />
            </Field>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Blood Group">
                <select value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })} className="input-field">
                  <option value="">Unknown</option>
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b}>{b}</option>)}
                </select>
              </Field>
              <Field label="Height (cm)">
                <input type="number" value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} placeholder="170" className="input-field" />
              </Field>
              <Field label="Weight (kg)">
                <input type="number" value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} placeholder="70" className="input-field" />
              </Field>
            </div>
          </div>
        )

      case 'health':
        return (
          <div className="space-y-5">
            <Field label="Chronic Conditions" hint="Select all that apply">
              <ChipGroup options={CHRONIC_OPTIONS} selected={form.chronicConditions} onToggle={v => toggle('chronicConditions', v)} />
            </Field>
            <Field label="Known Allergies" hint="Select all that apply">
              <ChipGroup options={ALLERGY_OPTIONS} selected={form.allergies} onToggle={v => toggle('allergies', v)} />
            </Field>
            <Field label="Current Medications" hint="Comma-separated list">
              <input type="text" value={form.currentMedications} onChange={e => setForm({ ...form, currentMedications: e.target.value })} placeholder="e.g. Metformin, Lisinopril" className="input-field" />
            </Field>
            <Field label="Past Surgeries / Hospitalizations">
              <textarea value={form.pastSurgeries} onChange={e => setForm({ ...form, pastSurgeries: e.target.value })} rows={2} placeholder="e.g. Appendectomy 2018, none" className="input-field resize-none" />
            </Field>
            <Field label="Family Medical History">
              <textarea value={form.familyHistory} onChange={e => setForm({ ...form, familyHistory: e.target.value })} rows={2} placeholder="e.g. Father has diabetes, mother has hypertension" className="input-field resize-none" />
            </Field>
          </div>
        )

      case 'lifestyle':
        return (
          <div className="space-y-5">
            {[
              { label: 'Smoking', field: 'smokingStatus', opts: ['Never', 'Former', 'Occasional', 'Daily'] },
              { label: 'Alcohol Use', field: 'alcoholUse', opts: ['Never', 'Rarely', 'Socially', 'Regularly'] },
              { label: 'Exercise Frequency', field: 'exerciseFrequency', opts: ['Rarely', 'Sometimes', '3x/week', 'Daily'] },
            ].map(({ label, field, opts }) => (
              <Field key={field} label={label}>
                <div className="flex gap-2 flex-wrap">
                  {opts.map(opt => (
                    <button key={opt} type="button" onClick={() => setForm({ ...form, [field]: opt })}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors
                        ${form[field] === opt ? 'bg-primary text-white border-primary' : 'bg-white text-text-muted border-gray-200 hover:border-primary'}`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </Field>
            ))}
            <Field label="Primary Health Concern" hint="What brings you to MediBook?">
              <textarea value={form.primaryConcern} onChange={e => setForm({ ...form, primaryConcern: e.target.value })} rows={2} placeholder="e.g. Regular checkups, managing chronic condition, skin issues..." className="input-field resize-none" />
            </Field>
            <Field label="Preferred Type of Doctor">
              <div className="flex flex-wrap gap-2">
                {SPECIALITIES.map(s => (
                  <button key={s} type="button" onClick={() => setForm({ ...form, preferredSpeciality: s })}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors
                      ${form.preferredSpeciality === s ? 'bg-primary text-white border-primary' : 'bg-white text-text-muted border-gray-200 hover:border-primary'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        )

      case 'emergency':
        return (
          <div className="space-y-4">
            <div className="bg-red-50 rounded-xl p-4 mb-2">
              <p className="text-sm text-red-700 font-medium">🚨 Emergency Contact</p>
              <p className="text-xs text-red-500 mt-1">Who should we contact in a medical emergency?</p>
            </div>
            <Field label="Emergency Contact Name">
              <input type="text" value={form.emergencyContactName} onChange={e => setForm({ ...form, emergencyContactName: e.target.value })} placeholder="Full name (e.g. parent, spouse)" className="input-field" />
            </Field>
            <Field label="Emergency Contact Phone">
              <input type="tel" value={form.emergencyContactPhone} onChange={e => setForm({ ...form, emergencyContactPhone: e.target.value })} placeholder="+1234567890" className="input-field" />
            </Field>
            <Field label="Insurance Provider" hint="Optional — helps doctors understand coverage">
              <input type="text" value={form.insuranceProvider} onChange={e => setForm({ ...form, insuranceProvider: e.target.value })} placeholder="e.g. Aetna, Blue Cross, None" className="input-field" />
            </Field>
            <div className="bg-blue-50 rounded-xl p-4 mt-4">
              <p className="text-sm text-blue-700">🔒 Your health data is private and encrypted. Only you and your doctors can access it.</p>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light to-white flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-text-main">Set Up Your Health Profile</h1>
          <p className="text-text-muted text-sm mt-1">Help us match you with the right doctors</p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {steps.map((s, i) => (
            <React.Fragment key={s.id}>
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors
                ${i === step ? 'bg-primary text-white' : i < step ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                <span>{i < step ? '✓' : s.icon}</span>
                <span className="hidden sm:inline">{s.title}</span>
              </div>
              {i < steps.length - 1 && (
                <div className={`h-px w-6 ${i < step ? 'bg-green-400' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-card-hover p-8">
          <div className="flex items-center gap-2 mb-5">
            <span className="text-2xl">{steps[step].icon}</span>
            <h2 className="text-lg font-bold text-text-main">{steps[step].title}</h2>
          </div>

          {renderStep()}

          <div className="flex gap-3 mt-6">
            {step > 0 && (
              <button onClick={() => setStep(s => s - 1)} className="btn-outline flex-1">
                Back
              </button>
            )}
            <button onClick={nextStep} disabled={loading} className="btn-primary flex-1 disabled:opacity-50">
              {loading ? 'Saving...' : step === steps.length - 1 ? 'Complete Setup' : 'Next →'}
            </button>
          </div>

          {step === 0 && (
            <button onClick={() => { navigate('/'); }} className="w-full text-center text-sm text-text-muted mt-3 hover:text-text-main">
              Skip for now (you can complete this later in profile)
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default Onboarding