import express from 'express'
import {
  registerUser, loginUser,
  getProfile, updateProfile,
  saveOnboarding, matchDoctors, aiHealthChat,
  bookAppointment, cancelAppointment, listAppointment,
  paymentRazorpay, verifyRazorpay,
  symptomCheck, getNotifications, markNotificationsRead
} from '../controllers/userController.js'
import { authUser } from '../middleware/authMiddleware.js'
import upload from '../middleware/multer.js'

const userRouter = express.Router()

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.get('/get-profile', authUser, getProfile)
userRouter.post('/update-profile', authUser, upload.single('image'), updateProfile)
userRouter.post('/complete-onboarding', authUser, saveOnboarding)
userRouter.post('/match-doctors', authUser, matchDoctors)
userRouter.post('/ai-chat', authUser, aiHealthChat)
userRouter.post('/book-appointment', authUser, bookAppointment)
userRouter.post('/cancel-appointment', authUser, cancelAppointment)
userRouter.get('/appointments', authUser, listAppointment)
userRouter.post('/payment-razorpay', authUser, paymentRazorpay)
userRouter.post('/verify-razorpay', authUser, verifyRazorpay)
userRouter.post('/symptom-check', symptomCheck)
userRouter.get('/notifications', authUser, getNotifications)
userRouter.post('/notifications/read', authUser, markNotificationsRead)

export default userRouter