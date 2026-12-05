import { createContext, useContext, useEffect, useState } from 'react'
import axios from 'axios'

export const AppContext = createContext()

const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'

const AppContextProvider = ({ children }) => {
  const [doctors, setDoctors] = useState([])
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [doctorToken, setDoctorToken] = useState(localStorage.getItem('dtoken') || '')
  const [userData, setUserData] = useState(null)
  const [notifications, setNotifications] = useState([])

  const getDoctors = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/doctor/list`)
      if (data.success) {
        setDoctors(data.doctors)
      }
    } catch (error) {
      console.error('Failed to fetch doctors:', error)
    }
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