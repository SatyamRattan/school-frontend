"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getMe, logout, getRolePath, UserMe } from "@/lib/auth"
import NotificationBell from "./components/NotificationBell"
import Sidebar from "./components/Sidebar"
import { Suspense } from "react"

const roleNav: Record<string, { label: string; href: string }[]> = {
    PLATFORM_ADMIN: [
        { label: "Overview", href: "/dashboard/admin" },
        { label: "Analytics", href: "/dashboard/admin/analytics" },
        { label: "Library", href: "/dashboard/admin/library" },
        { label: "Transport", href: "/dashboard/admin/transport" },
        { label: "Broadcasts", href: "/dashboard/admin/notifications" },
        { label: "Students", href: "/dashboard/admin/students" },
        { label: "Teachers", href: "/dashboard/admin/teachers" },
        { label: "Academics", href: "/dashboard/admin/academics" },
        { label: "Finance", href: "/dashboard/admin/finance" },
        { label: "HR & Payroll", href: "/dashboard/admin/hr" },
        { label: "Events", href: "/dashboard/admin/events" },
    ],
    SCHOOL_ADMIN: [
        { label: "Overview", href: "/dashboard/admin" },
        { label: "Analytics", href: "/dashboard/admin/analytics" },
        { label: "Library", href: "/dashboard/admin/library" },
        { label: "Transport", href: "/dashboard/admin/transport" },
        { label: "Broadcasts", href: "/dashboard/admin/notifications" },
        { label: "Students", href: "/dashboard/admin/students" },
        { label: "Teachers", href: "/dashboard/admin/teachers" },
        { label: "Academics", href: "/dashboard/admin/academics" },
        { label: "Finance", href: "/dashboard/admin/finance" },
        { label: "HR & Payroll", href: "/dashboard/admin/hr" },
        { label: "Events", href: "/dashboard/admin/events" },
    ],
    ACCOUNTANT: [
        { label: "Overview", href: "/dashboard/admin" },
        { label: "Finance", href: "/dashboard/admin/finance" },
        { label: "Notifications", href: "/dashboard/notifications" },
    ],
    TEACHER: [
        { label: "Overview", href: "/dashboard/teacher" },
        { label: "Mark Attendance", href: "/dashboard/teacher/attendance" },
        { label: "HR & Payroll", href: "/dashboard/teacher/hr" },
        { label: "Notifications", href: "/dashboard/notifications" },
    ],
    STUDENT: [
        { label: "Overview", href: "/dashboard/student" },
        { label: "Fees", href: "/dashboard/student/fees" },
        { label: "Notifications", href: "/dashboard/notifications" },
    ],
    PARENT: [
        { label: "Overview", href: "/dashboard/parent" },
        { label: "Fees", href: "/dashboard/student/fees" },
        { label: "Notifications", href: "/dashboard/notifications" },
    ],
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const [user, setUser] = useState<UserMe | null>(null)
    const [navLinks, setNavLinks] = useState<{ label: string; href: string }[]>([])

    useEffect(() => {
        // Guard: redirect if no token in localStorage
        const token = localStorage.getItem("access_token")
        if (!token) {
            router.replace("/login")
            return
        }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
        // Fetch current user client-side (uses localStorage token via apiFetch)
        getMe()
            .then((u) => {
                setUser(u)
                setNavLinks(roleNav[u.role] ?? [])
                // Keep userRole up to date
                localStorage.setItem("userRole", u.role)
            })
            .catch(() => {
                // Token expired or invalid — clear and redirect
                logout()
                router.replace("/login")
            })
    }, [router])

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar user={user} navLinks={navLinks} />

            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-white shadow-sm px-8 py-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-800">
                        School Management System
                    </h2>
                    <div className="flex items-center gap-4">
                        <NotificationBell />
                        {user && (
                            <span className="text-sm text-gray-500">
                                {user.email || user.username}
                            </span>
                        )}
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-8">
                    <Suspense fallback={<div className="p-8 animate-pulse text-gray-400">Loading content...</div>}>
                        {children}
                    </Suspense>
                </main>
            </div>
        </div>
    )
}
