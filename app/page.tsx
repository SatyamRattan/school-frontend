"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { getRolePath } from "@/lib/auth"

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("access_token")
    const role = localStorage.getItem("userRole")

    if (token && role) {
      router.replace(getRolePath(role))
    } else {
      router.replace("/login")
    }
  }, [router])

  return null
}
