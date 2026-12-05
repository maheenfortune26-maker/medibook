import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import validator from 'validator'
import { v2 as cloudinary } from 'cloudinary'
import userModel from '../models/userModel.js'
import doctorModel from '../models/doctorModel.js'
import appointmentModel from '../models/appointmentModel.js'

const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'image' },
      (error, result) => { if (error) reject(error); else resolve(result) }
    )
    stream.end(buffer)
  })
}

// Register user
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) return res.json({ success: false, message: 'Missing details' })
    if (!validator.isEmail(email)) return res.json({ success: false, message: 'Invalid email' })
    if (password.length < 8) return res.json({ success: false, message: 'Password must be at least 8 characters' })

    const existing = await userModel.findOne({ email })
    if (existing) return res.json({ success: false, message: 'Email already registered' })

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)
    const newUser = new userModel({ name, email, password: hashedPassword })
    const user = await newUser.save()
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)
    res.json({ success: true, token, onboardingCompleted: false })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Login user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await userModel.findOne({ email })
    if (!user) return res.json({ success: false, message: 'User does not exist' })

    const isMatch = await bcrypt.compare(password, user.password)
    if (isMatch) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)
      res.json({ success: true, token, onboardingCompleted: user.onboardingCompleted })
    } else {
      res.json({ success: false, message: 'Invalid credentials' })
    }
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Get user profile
const getProfile = async (req, res) => {
  try {
    const userData = await userModel.findById(req.userId).select('-password')
    res.json({ success: true, userData })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const { userId } = req
    const { name, phone, address, dob, gender } = req.body
    const imageFile = req.file
    if (!name || !phone || !dob || !gender) return res.json({ success: false, message: 'Data missing' })
    await userModel.findByIdAndUpdate(userId, { name, phone, address: JSON.parse(address), dob, gender })
    if (imageFile) {
      const imageUpload = await uploadToCloudinary(imageFile.buffer)
      await userModel.findByIdAndUpdate(userId, { image: imageUpload.secure_url })
    }
    res.json({ success: true, message: 'Profile updated' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Save onboarding
const saveOnboarding = async (req, res) => {
  try {
    const { userId } = req
    const {
      bloodGroup, allergies, chronicConditions, currentMedications,
      pastSurgeries, familyHistory, smokingStatus, alcoholUse,
      exerciseFrequency, primaryConcern, preferredSpeciality,
      emergencyContactName, emergencyContactPhone, insuranceProvider,
      height, weight, gender, dob, phone
    } = req.body

    const medicalHistory = {
      bloodGroup, allergies, chronicConditions, currentMedications,
      pastSurgeries, familyHistory, smokingStatus, alcoholUse,
      exerciseFrequency, primaryConcern, preferredSpeciality,
      emergencyContactName, emergencyContactPhone, insuranceProvider,
      height, weight
    }

    await userModel.findByIdAndUpdate(userId, {
      medicalHistory,
      onboardingCompleted: true,
      gender: gender || 'Not Selected',
      dob: dob || 'Not Selected',
      phone: phone || '0000000000'
    })
    res.json({ success: true, message: 'Health profile saved' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Doctor matchmaking
const matchDoctors = async (req, res) => {
  try {
    const { userId } = req
    const { symptoms, preferredSpeciality } = req.body

    const user = await userModel.findById(userId).select('medicalHistory')
    const history = user?.medicalHistory || {}

    const specialityMap = {
      'skin': 'Dermatologist', 'rash': 'Dermatologist', 'acne': 'Dermatologist',
      'heart': 'Cardiologist', 'chest': 'Cardiologist',
      'child': 'Pediatricians', 'baby': 'Pediatricians', 'fever': 'Pediatricians',
      'women': 'Gynecologist', 'period': 'Gynecologist', 'pregnancy': 'Gynecologist',
      'brain': 'Neurologist', 'headache': 'Neurologist', 'migraine': 'Neurologist',
      'stomach': 'Gastroenterologist', 'digest': 'Gastroenterologist', 'nausea': 'Gastroenterologist',
      'bone': 'Orthopedic Surgeon', 'joint': 'Orthopedic Surgeon', 'knee': 'Orthopedic Surgeon',
      'mental': 'Psychiatrist', 'anxiety': 'Psychiatrist', 'depress': 'Psychiatrist',
      'eye': 'Ophthalmologist', 'vision': 'Ophthalmologist',
      'ear': 'ENT Specialist', 'throat': 'ENT Specialist', 'nose': 'ENT Specialist',
    }

    let targetSpeciality = preferredSpeciality || history.preferredSpeciality || 'General physician'

    if (symptoms) {
      const lower = symptoms.toLowerCase()
      for (const [keyword, spec] of Object.entries(specialityMap)) {
        if (lower.includes(keyword)) { targetSpeciality = spec; break }
      }
    }

    let doctors = await doctorModel.find({
      speciality: targetSpeciality, available: true, approvalStatus: 'approved'
    }).select('-password').limit(5)

    if (doctors.length === 0) {
      doctors = await doctorModel.find({
        speciality: 'General physician', available: true, approvalStatus: 'approved'
      }).select('-password').limit(5)
    }

    // Also try without approvalStatus filter (for older doctor records)
    if (doctors.length === 0) {
      doctors = await doctorModel.find({
        speciality: { $in: [targetSpeciality, 'General physician'] }, available: true
      }).select('-password').limit(5)
    }

    doctors = doctors.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    res.json({ success: true, doctors, matchedSpeciality: targetSpeciality })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// AI chat — handled on frontend, this is just a stub
const aiHealthChat = async (req, res) => {
  res.json({ success: false, message: 'AI chat is handled client-side' })
}

// Book appointment
const bookAppointment = async (req, res) => {
  try {
    const { userId } = req
    const { docId, slotDate, slotTime } = req.body
    const docData = await doctorModel.findById(docId).select('-password')
    if (!docData.available) return res.json({ success: false, message: 'Doctor not available' })

    let slots_booked = docData.slots_booked
    if (slots_booked[slotDate]) {
      if (slots_booked[slotDate].includes(slotTime)) return res.json({ success: false, message: 'Slot not available' })
      slots_booked[slotDate].push(slotTime)
    } else {
      slots_booked[slotDate] = [slotTime]
    }

    const userData = await userModel.findById(userId).select('-password')
    delete docData.slots_booked

    const appointmentData = {
      userId, docId, userData, docData,
      amount: docData.fees, slotTime, slotDate, date: Date.now()
    }

    const newAppointment = new appointmentModel(appointmentData)
    await newAppointment.save()
    await doctorModel.findByIdAndUpdate(docId, { slots_booked })
    res.json({ success: true, message: 'Appointment booked' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Cancel appointment
const cancelAppointment = async (req, res) => {
  try {
    const { userId } = req
    const { appointmentId } = req.body
    const appointmentData = await appointmentModel.findById(appointmentId)
    if (appointmentData.userId !== userId) return res.json({ success: false, message: 'Unauthorized' })
    await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })

    const { docId, slotDate, slotTime } = appointmentData
    const doctorData = await doctorModel.findById(docId)
    let slots_booked = doctorData.slots_booked
    slots_booked[slotDate] = slots_booked[slotDate].filter(e => e !== slotTime)
    await doctorModel.findByIdAndUpdate(docId, { slots_booked })
    res.json({ success: true, message: 'Appointment cancelled' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// List appointments
const listAppointment = async (req, res) => {
  try {
    const appointments = await appointmentModel.find({ userId: req.userId })
    res.json({ success: true, appointments })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

const paymentRazorpay = async (req, res) => res.json({ success: false, message: 'Payment not configured' })
const verifyRazorpay = async (req, res) => res.json({ success: false, message: 'Payment not configured' })
const symptomCheck = async (req, res) => res.json({ success: true, message: 'Use AI chat on frontend' })
const getNotifications = async (req, res) => {
  try {
    const user = await userModel.findById(req.userId).select('notifications')
    res.json({ success: true, notifications: user?.notifications || [] })
  } catch (error) { res.json({ success: false, message: error.message }) }
}
const markNotificationsRead = async (req, res) => {
  try {
    await userModel.findByIdAndUpdate(req.userId, { $set: { 'notifications.$[].read': true } })
    res.json({ success: true })
  } catch (error) { res.json({ success: false, message: error.message }) }
}

export {
  registerUser, loginUser,
  getProfile, updateProfile,
  saveOnboarding, matchDoctors, aiHealthChat,
  bookAppointment, cancelAppointment, listAppointment,
  paymentRazorpay, verifyRazorpay,
  symptomCheck, getNotifications, markNotificationsRead
}