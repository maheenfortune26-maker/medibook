import express from 'express'
import {
  loginAdmin, addDoctor, allDoctors, pendingDoctors,
  approveDoctor, rejectDoctor,
  appointmentsAdmin, appointmentCancel, adminDashboard, changeAvailability
} from '../controllers/adminController.js'
import { authAdmin } from '../middleware/authMiddleware.js'
import upload from '../middleware/multer.js'

const adminRouter = express.Router()

adminRouter.post('/login', loginAdmin)
adminRouter.post('/add-doctor', authAdmin, upload.single('image'), addDoctor)
adminRouter.get('/all-doctors', authAdmin, allDoctors)
adminRouter.get('/pending-doctors', authAdmin, pendingDoctors)
adminRouter.post('/approve-doctor', authAdmin, approveDoctor)
adminRouter.post('/reject-doctor', authAdmin, rejectDoctor)
adminRouter.post('/change-availability', authAdmin, changeAvailability)
adminRouter.get('/appointments', authAdmin, appointmentsAdmin)
adminRouter.post('/cancel-appointment', authAdmin, appointmentCancel)
adminRouter.get('/dashboard', authAdmin, adminDashboard)

export default adminRouter