import doctorModel from '../models/doctorModel.js'
import appointmentModel from '../models/appointmentModel.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import validator from 'validator'
import { v2 as cloudinary } from 'cloudinary'

const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'image' },
      (error, result) => {
        if (error) reject(error)
        else resolve(result)
      }
    )
    stream.end(buffer)
  })
}

// Get available public doctors (excludes pending/rejected applications)
const doctorList = async (req, res) => {
  try {
    const doctors = await doctorModel.find({
      available: true,
      approvalStatus: { $nin: ['pending', 'rejected'] }
    }).select(['-password', '-email'])
    res.json({ success: true, doctors })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Doctor self-registration
const registerDoctor = async (req, res) => {
  try {
    const {
      name, email, password, speciality, degree, experience,
      about, fees, address, licenseNumber, hospitalAffiliation, phone
    } = req.body
    const imageFile = req.file

    if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees) {
      return res.json({ success: false, message: 'Missing required details' })
    }
    if (!validator.isEmail(email)) return res.json({ success: false, message: 'Invalid email' })
    if (password.length < 8) return res.json({ success: false, message: 'Password too short (min 8 chars)' })

    const existing = await doctorModel.findOne({ email })
    if (existing) return res.json({ success: false, message: 'Email already registered' })

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    let imageUrl = ''
    if (imageFile) {
      const imageUpload = await uploadToCloudinary(imageFile.buffer)
      imageUrl = imageUpload.secure_url
    }

    const doctorData = {
      name, email, image: imageUrl,
      password: hashedPassword, speciality, degree, experience,
      about, fees: Number(fees),
      address: address ? JSON.parse(address) : { line1: '', line2: '' },
      date: Date.now(),
      approvalStatus: 'pending',
      selfRegistered: true,
      licenseNumber: licenseNumber || '',
      hospitalAffiliation: hospitalAffiliation || '',
      phone: phone || '',
      available: false // set to true only on approval
    }

    const newDoctor = new doctorModel(doctorData)
    await newDoctor.save()

    res.json({
      success: true,
      message: 'Registration submitted! Your application is under review. We will notify you within 24-48 hours.'
    })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Doctor login
const loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body
    const doctor = await doctorModel.findOne({ email })
    if (!doctor) return res.json({ success: false, message: 'Invalid credentials' })

    const isMatch = await bcrypt.compare(password, doctor.password)
    if (!isMatch) return res.json({ success: false, message: 'Invalid credentials' })

    if (doctor.approvalStatus === 'pending') {
      return res.json({ success: false, message: 'Your application is pending admin approval. Please check back later.' })
    }
    if (doctor.approvalStatus === 'rejected') {
      return res.json({ success: false, message: `Your application was rejected. Reason: ${doctor.rejectionReason || 'Please contact support.'}` })
    }

    const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET)
    res.json({ success: true, token })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Doctor appointments
const appointmentsDoctor = async (req, res) => {
  try {
    const { docId } = req
    const appointments = await appointmentModel.find({ docId })
    res.json({ success: true, appointments })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Complete appointment
const appointmentComplete = async (req, res) => {
  try {
    const { docId } = req
    const { appointmentId } = req.body
    const appointmentData = await appointmentModel.findById(appointmentId)
    if (appointmentData && appointmentData.docId === docId) {
      await appointmentModel.findByIdAndUpdate(appointmentId, { isCompleted: true })
      return res.json({ success: true, message: 'Appointment completed' })
    }
    res.json({ success: false, message: 'Mark failed' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Cancel appointment
const appointmentCancel = async (req, res) => {
  try {
    const { docId } = req
    const { appointmentId } = req.body
    const appointmentData = await appointmentModel.findById(appointmentId)
    if (appointmentData && appointmentData.docId === docId) {
      await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })
      return res.json({ success: true, message: 'Appointment cancelled' })
    }
    res.json({ success: false, message: 'Cancellation failed' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Doctor profile
const doctorProfile = async (req, res) => {
  try {
    const { docId } = req
    const profileData = await doctorModel.findById(docId).select('-password')
    res.json({ success: true, profileData })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Update doctor profile
const updateDoctorProfile = async (req, res) => {
  try {
    const { docId } = req
    const { fees, address, available, about, languages, customSchedule } = req.body
    const imageFile = req.file

    await doctorModel.findByIdAndUpdate(docId, {
      fees, address: JSON.parse(address), available,
      about, languages: languages ? JSON.parse(languages) : undefined,
      customSchedule: customSchedule ? JSON.parse(customSchedule) : undefined
    })

    if (imageFile) {
      const imageUpload = await uploadToCloudinary(imageFile.buffer)
      await doctorModel.findByIdAndUpdate(docId, { image: imageUpload.secure_url })
    }

    res.json({ success: true, message: 'Profile updated' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Doctor dashboard
const doctorDashboard = async (req, res) => {
  try {
    const { docId } = req
    const appointments = await appointmentModel.find({ docId })
    let earnings = 0
    let patients = []

    appointments.forEach(item => {
      if (item.isCompleted || item.payment) {
        earnings += item.amount
      }
      if (!patients.includes(item.userId)) patients.push(item.userId)
    })

    const dashData = {
      earnings,
      appointments: appointments.length,
      patients: patients.length,
      latestAppointments: appointments.reverse().slice(0, 5)
    }

    res.json({ success: true, dashData })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

export {
  doctorList, registerDoctor, loginDoctor,
  appointmentsDoctor, appointmentComplete, appointmentCancel,
  doctorProfile, updateDoctorProfile, doctorDashboard
}