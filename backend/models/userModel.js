import mongoose from 'mongoose'

const medicalHistorySchema = new mongoose.Schema({
  bloodGroup: { type: String, default: '' },
  allergies: { type: [String], default: [] },
  chronicConditions: { type: [String], default: [] },
  currentMedications: { type: [String], default: [] },
  pastSurgeries: { type: String, default: '' },
  familyHistory: { type: String, default: '' },
  smokingStatus: { type: String, default: 'Never' },
  alcoholUse: { type: String, default: 'Never' },
  exerciseFrequency: { type: String, default: 'Rarely' },
  primaryConcern: { type: String, default: '' },
  preferredSpeciality: { type: String, default: '' },
  emergencyContactName: { type: String, default: '' },
  emergencyContactPhone: { type: String, default: '' },
  insuranceProvider: { type: String, default: '' },
  height: { type: String, default: '' },
  weight: { type: String, default: '' },
}, { _id: false })

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, default: '' }, // empty for Google OAuth users
  image: { type: String, default: '' },
  address: { type: Object, default: { line1: '', line2: '' } },
  gender: { type: String, default: 'Not Selected' },
  dob: { type: String, default: 'Not Selected' },
  phone: { type: String, default: '0000000000' },
  googleId: { type: String, default: '' },
  authProvider: { type: String, default: 'local' }, // 'local' | 'google'
  onboardingCompleted: { type: Boolean, default: false },
  medicalHistory: { type: medicalHistorySchema, default: () => ({}) },
  notifications: [{
    id: { type: String },
    type: { type: String },
    title: { type: String },
    message: { type: String },
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }]
}, { minimize: false })

const userModel = mongoose.models.user || mongoose.model('user', userSchema)
export default userModel