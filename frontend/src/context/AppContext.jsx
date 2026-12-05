import { createContext, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

export const AppContext = createContext()

const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'

const staticDoctors = [
  { _id: 'doc1', name: 'Dr. Richard James', speciality: 'General physician', degree: 'MBBS', experience: '4 Years', fees: 50, available: true, rating: 4.8, totalReviews: 124, image: 'https://randomuser.me/api/portraits/men/32.jpg', address: { line1: '17th Cross, Richmond', line2: 'Ring Road, London' }, about: 'Dr. James has a strong commitment to delivering comprehensive medical care.' },
  { _id: 'doc2', name: 'Dr. Emily Larson', speciality: 'Gynecologist', degree: 'MBBS', experience: '3 Years', fees: 60, available: true, rating: 4.9, totalReviews: 89, image: 'https://randomuser.me/api/portraits/women/44.jpg', address: { line1: '27th Cross, Richmond', line2: 'Ring Road, London' }, about: 'Dr. Larson specializes in women\'s health and reproductive medicine.' },
  { _id: 'doc3', name: 'Dr. Sarah Patel', speciality: 'Dermatologist', degree: 'MBBS', experience: '1 Years', fees: 30, available: true, rating: 4.7, totalReviews: 56, image: 'https://randomuser.me/api/portraits/women/68.jpg', address: { line1: '37th Cross, Richmond', line2: 'Ring Road, London' }, about: 'Dr. Patel is dedicated to skin health and dermatological treatment.' },
  { _id: 'doc4', name: 'Dr. Christopher Lee', speciality: 'Pediatricians', degree: 'MBBS', experience: '2 Years', fees: 40, available: true, rating: 4.8, totalReviews: 73, image: 'https://randomuser.me/api/portraits/men/55.jpg', address: { line1: '47th Cross, Richmond', line2: 'Ring Road, London' }, about: 'Dr. Lee specializes in children\'s health from newborns to teenagers.' },
  { _id: 'doc5', name: 'Dr. Jennifer Garcia', speciality: 'Neurologist', degree: 'MBBS', experience: '4 Years', fees: 50, available: true, rating: 4.6, totalReviews: 91, image: 'https://randomuser.me/api/portraits/women/22.jpg', address: { line1: '57th Cross, Richmond', line2: 'Ring Road, London' }, about: 'Dr. Garcia is an experienced neurologist.' },
  { _id: 'doc6', name: 'Dr. Andrew Williams', speciality: 'Neurologist', degree: 'MBBS', experience: '4 Years', fees: 50, available: true, rating: 4.7, totalReviews: 65, image: 'https://randomuser.me/api/portraits/men/41.jpg', address: { line1: '57th Cross, Richmond', line2: 'Ring Road, London' }, about: 'Dr. Williams treats neurological conditions with cutting-edge approaches.' },
  { _id: 'doc7', name: 'Dr. Patrick Harris', speciality: 'Gastroenterologist', degree: 'MBBS', experience: '4 Years', fees: 50, available: true, rating: 4.8, totalReviews: 95, image: 'https://randomuser.me/api/portraits/men/48.jpg', address: { line1: '57th Cross, Richmond', line2: 'Ring Road, London' }, about: 'Dr. Harris specializes in digestive health.' },
  { _id: 'doc8', name: 'Dr. Amelia Hill', speciality: 'Dermatologist', degree: 'MBBS', experience: '1 Years', fees: 30, available: true, rating: 4.8, totalReviews: 39, image: 'https://randomuser.me/api/portraits/women/59.jpg', address: { line1: '37th Cross, Richmond', line2: 'Ring Road, London' }, about: 'Dr. Hill is an emerging dermatologist.' },
]

const AppContextProvider = ({ children }) => {
  const [doctors, setDoctors] = useState(staticDoctors)
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [doctorToken, setDoctorToken] = useState(localStorage.getItem('dtoken') || '')
  const [userData, setUserData] = useState(null)
  const [notifications, setNotifications] = useState([])

  const getDoctors = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/doctor/list`)
      if (data.success && data.doctors.length > 0) setDoctors(data.doctors)
    } catch { /* use static data */ }
  }

  const loadUserProfile = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/user/get-profile`, {
        headers: { token }
      })
      if (data.success) setUserData(data.userData)
    } catch (error) {
      console.log(error)
    }
  }

  const loadNotifications = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/user/notifications`, {
        headers: { token }
      })
      if (data.success) setNotifications(data.notifications)
    } catch { /* silent */ }
  }

  const logout = () => {
    setToken('')
    setUserData(null)
    localStorage.removeItem('token')
  }

  const doctorLogout = () => {
    setDoctorToken('')
    localStorage.removeItem('dtoken')
  }

  useEffect(() => { getDoctors() }, [])

  useEffect(() => {
    if (token) {
      loadUserProfile()
      loadNotifications()
    } else {
      setUserData(null)
    }
  }, [token])

  const value = {
    doctors, getDoctors, backendUrl,
    token, setToken, logout,
    doctorToken, setDoctorToken, doctorLogout,
    userData, setUserData, loadUserProfile,
    notifications, setNotifications, loadNotifications
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useAppContext = () => useContext(AppContext)
export default AppContextProvider