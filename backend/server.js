// In backend/server.js — make sure these imports & middleware are present:

import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import 'dotenv/config'
import { v2 as cloudinary } from 'cloudinary'
import connectDB from './config/mongodb.js'
import connectCloudinary from './config/cloudinary.js'
import adminRouter from './routes/adminRoute.js'
import doctorRouter from './routes/doctorRoute.js'
import userRouter from './routes/userRoute.js'

const app = express()
const PORT = process.env.PORT || 4000

// Connect DB & Cloudinary
connectDB()
connectCloudinary()

// Middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(cors())

// Routes
app.use('/api/admin', adminRouter)
app.use('/api/doctor', doctorRouter)
app.use('/api/user', userRouter)

app.get('/', (req, res) => res.send('MediBook API Running'))

app.listen(PORT, () => console.log(`Server started on port ${PORT}`))