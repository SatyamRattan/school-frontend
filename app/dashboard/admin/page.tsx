"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { getStudentCount, getTeacherCount, getTotalRevenue, getClassroomCount } from "@/lib/services"

interface Stat {
    label: string
    value: string
    icon: string
    color: string
}

export default function AdminDashboard() {
    const router = useRouter()
    const [stats, setStats] = useState<Stat[]>([
        { label: "Total Students", value: "—", icon: "🎓", color: "bg-blue-50 border-blue-200" },
        { label: "Total Teachers", value: "—", icon: "👨‍🏫", color: "bg-green-50 border-green-200" },
        { label: "Total Revenue", value: "—", icon: "💰", color: "bg-yellow-50 border-yellow-200" },
        { label: "Active Classes", value: "—", icon: "🏫", color: "bg-purple-50 border-purple-200" },
    ])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Guard: redirect if not authenticated
        const token = localStorage.getItem("access_token")
        if (!token) {
            router.replace("/login")
            return
        }

        async function loadStats() {
            try {
                const [studentsRes, teachersRes, revenueRes, classesRes] = await Promise.allSettled([
                    getStudentCount(),
                    getTeacherCount(),
                    getTotalRevenue(),
                    getClassroomCount(),
                ])

                setStats([
                    {
                        label: "Total Students",
                        value: studentsRes.status === "fulfilled" ? String(studentsRes.value) : "—",
                        icon: "🎓",
                        color: "bg-blue-50 border-blue-200",
                    },
                    {
                        label: "Total Teachers",
                        value: teachersRes.status === "fulfilled" ? String(teachersRes.value) : "—",
                        icon: "👨‍🏫",
                        color: "bg-green-50 border-green-200",
                    },
                    {
                        label: "Total Revenue",
                        value: revenueRes.status === "fulfilled"
                            ? `₹${(revenueRes.value as number).toLocaleString("en-IN")}`
                            : "—",
                        icon: "💰",
                        color: "bg-yellow-50 border-yellow-200",
                    },
                    {
                        label: "Active Classes",
                        value: classesRes.status === "fulfilled" ? String(classesRes.value) : "—",
                        icon: "🏫",
                        color: "bg-purple-50 border-purple-200",
                    },
                ])
            } catch {
                // Stats failed to load — don't redirect, just show dashes
            } finally {
                setLoading(false)
            }
        }

        loadStats()
    }, [router])

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Overview</h1>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className={`border rounded-lg p-5 flex items-center gap-4 ${stat.color}`}
                    >
                        <span className="text-3xl">{stat.icon}</span>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {loading ? <span className="animate-pulse">...</span> : stat.value}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                        { label: "Add Student", href: "/dashboard/admin/students" },
                        { label: "Add Teacher", href: "/dashboard/admin/teachers" },
                        { label: "Create Class", href: "/dashboard/admin/academics" },
                        { label: "Record Payment", href: "/dashboard/admin/finance" },
                        { label: "Send Notification", href: "/dashboard/admin/notifications" },
                        { label: "View Reports", href: "/dashboard/admin/analytics" },
                    ].map((action) => (
                        <Link
                            key={action.label}
                            href={action.href}
                            className="border border-gray-200 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-50 transition-colors text-left font-medium flex items-center justify-between group"
                        >
                            {action.label}
                            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-600">→</span>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}
