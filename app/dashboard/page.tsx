"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { getRolePath } from "@/lib/auth"

export default function DashboardIndex() {
    const router = useRouter()

    useEffect(() => {
        // Read token and stored role from localStorage (set during login)
        const token = localStorage.getItem("access_token")
        const role = localStorage.getItem("userRole")

        if (!token) {
            router.replace("/login")
            return
        }

        if (role) {
            router.replace(getRolePath(role))
        } else {
            router.replace("/login")
        }
    }, [router])

    return (
        <div className="flex items-center justify-center h-full">
            <p className="text-gray-400 text-sm animate-pulse">Redirecting to your dashboard...</p>
        </div>
    )
}
