import express from 'express'
import {
  doctorList, registerDoctor, loginDoctor,
  appointmentsDoctor, appointmentComplete, appointmentCancel,
  doctorProfile, updateDoctorProfile, doctorDashboard
} from '../controllers/doctorController.js'
import { authDoctor } from '../middleware/authMiddleware.js'
import upload from '../middleware/multer.js'

const doctorRouter = express.Router()

doctorRouter.get('/list', doctorList)
doctorRouter.post('/register', upload.single('image'), registerDoctor)
doctorRouter.post('/login', loginDoctor)
doctorRouter.get('/appointments', authDoctor, appointmentsDoctor)
doctorRouter.post('/complete-appointment', authDoctor, appointmentComplete)
doctorRouter.post('/cancel-appointment', authDoctor, appointmentCancel)
doctorRouter.get('/profile', authDoctor, doctorProfile)
doctorRouter.post('/update-profile', authDoctor, upload.single('image'), updateDoctorProfile)
doctorRouter.get('/dashboard', authDoctor, doctorDashboard)

export default doctorRouter