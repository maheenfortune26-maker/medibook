import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import validator from 'validator'
import { v2 as cloudinary } from 'cloudinary'
import doctorModel from '../models/doctorModel.js'
import appointmentModel from '../models/appointmentModel.js'
import userModel from '../models/userModel.js'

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

// Admin login
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body
    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      const token = jwt.sign(email + password, process.env.JWT_SECRET)
      res.json({ success: true, token })
    } else {
      res.json({ success: false, message: 'Invalid credentials' })
    }
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Add doctor (by admin — auto-approved)
const addDoctor = async (req, res) => {
  try {
    const { name, email, password, speciality, degree, experience, about, fees, address } = req.body
    const imageFile = req.file

    if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees || !address) {
      return res.json({ success: false, message: 'Missing details' })
    }
    if (!validator.isEmail(email)) return res.json({ success: false, message: 'Invalid email' })
    if (password.length < 8) return res.json({ success: false, message: 'Password too short' })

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
      about, fees, address: JSON.parse(address), date: Date.now(),
      approvalStatus: 'approved', // admin-added = auto-approved
      selfRegistered: false
    }

    const newDoctor = new doctorModel(doctorData)
    await newDoctor.save()

    res.json({ success: true, message: 'Doctor added successfully' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Get all doctors (all statuses)
const allDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel.find({}).select('-password')
    res.json({ success: true, doctors })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Get pending approval doctors
const pendingDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel.find({ approvalStatus: 'pending' }).select('-password')
    res.json({ success: true, doctors })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Approve doctor
const approveDoctor = async (req, res) => {
  try {
    const { docId } = req.body
    await doctorModel.findByIdAndUpdate(docId, { approvalStatus: 'approved', available: true })
    res.json({ success: true, message: 'Doctor approved' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Reject doctor
const rejectDoctor = async (req, res) => {
  try {
    const { docId, reason } = req.body
    await doctorModel.findByIdAndUpdate(docId, {
      approvalStatus: 'rejected',
      rejectionReason: reason || 'Application did not meet requirements'
    })
    res.json({ success: true, message: 'Doctor rejected' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Get all appointments
const appointmentsAdmin = async (req, res) => {
  try {
    const appointments = await appointmentModel.find({})
    res.json({ success: true, appointments })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Cancel appointment
const appointmentCancel = async (req, res) => {
  try {
    const { appointmentId } = req.body
    const appointmentData = await appointmentModel.findById(appointmentId)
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

// Admin dashboard
const adminDashboard = async (req, res) => {
  try {
    const doctors = await doctorModel.find({ approvalStatus: 'approved' })
    const pendingCount = await doctorModel.countDocuments({ approvalStatus: 'pending' })
    const users = await userModel.find({})
    const appointments = await appointmentModel.find({})

    const dashData = {
      doctors: doctors.length,
      pendingDoctors: pendingCount,
      appointments: appointments.length,
      patients: users.length,
      latestAppointments: appointments.reverse().slice(0, 5)
    }

    res.json({ success: true, dashData })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Change doctor availability
const changeAvailability = async (req, res) => {
  try {
    const { docId } = req.body
    const docData = await doctorModel.findById(docId)
    await doctorModel.findByIdAndUpdate(docId, { available: !docData.available })
    res.json({ success: true, message: 'Availability changed' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

export {
  loginAdmin, addDoctor, allDoctors, pendingDoctors,
  approveDoctor, rejectDoctor,
  appointmentsAdmin, appointmentCancel, adminDashboard, changeAvailability
}