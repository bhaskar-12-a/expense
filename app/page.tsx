"use client"

import { useState, useEffect } from "react"
import LoginPage from "@/components/login-page"
import ExpenseTracker from "@/components/expense-tracker"

export default function Home() {
  // Check if user is logged in (stored in localStorage)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userPhone, setUserPhone] = useState("")

  useEffect(() => {
    // Check localStorage for login status on component mount
    const loginStatus = localStorage.getItem("isLoggedIn")
    const phone = localStorage.getItem("userPhone")

    if (loginStatus === "true" && phone) {
      setIsLoggedIn(true)
      setUserPhone(phone)
    }
  }, [])

  const handleLogin = (phone: string) => {
    // Store login status and phone number in localStorage
    localStorage.setItem("isLoggedIn", "true")
    localStorage.setItem("userPhone", phone)
    setIsLoggedIn(true)
    setUserPhone(phone)
  }

  const handleLogout = () => {
    // Clear login status from localStorage
    localStorage.removeItem("isLoggedIn")
    localStorage.removeItem("userPhone")
    setIsLoggedIn(false)
    setUserPhone("")
  }

  return (
    <main className="min-h-screen bg-background">
      {!isLoggedIn ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <ExpenseTracker userPhone={userPhone} onLogout={handleLogout} />
      )}
    </main>
  )
}
