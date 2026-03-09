"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { getTeacher, Teacher } from "@/lib/services"

export default function TeacherDetailPage() {
    const { id } = useParams()
    const router = useRouter()
    const [teacher, setTeacher] = useState<Teacher | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        if (!id) return
        async function loadData() {
            try {
                const t = await getTeacher(id as string)
                setTeacher(t)
            } catch (err) {
                setError("Failed to load teacher profile.")
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [id])

    if (loading) return <div className="p-10 text-center text-gray-400">Loading profile...</div>
    if (error || !teacher) return <div className="p-10 text-center text-red-500">{error || "Teacher not found."}</div>

    const infoRow = (label: string, value: string | React.ReactNode) => (
        <div className="flex border-b border-gray-50 py-3 last:border-0">
            <span className="w-1/3 text-sm font-medium text-gray-500">{label}</span>
            <span className="w-2/3 text-sm text-gray-900">{value || "—"}</span>
        </div>
    )

    return (
        <div className="max-w-5xl mx-auto">
            {/* Breadcrumbs / Back */}
            <div className="mb-6">
                <button
                    onClick={() => router.back()}
                    className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                >
                    ← Back to List
                </button>
            </div>

            {/* Header / Profile Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                <div className="bg-gradient-to-r from-teal-600 to-emerald-700 h-32" />
                <div className="px-8 pb-8 flex flex-col md:flex-row gap-6 -mt-12 relative">
                    <div className="w-24 h-24 bg-white rounded-2xl shadow-lg border-4 border-white flex items-center justify-center text-4xl overflow-hidden shrink-0">
                        👨‍🏫
                    </div>
                    <div className="mt-14 md:mt-12 flex-1">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">{teacher.full_name || `${teacher.first_name} ${teacher.last_name}`}</h1>
                                <p className="text-gray-500 font-mono text-sm">{teacher.employee_id || "No Employee ID"}</p>
                            </div>
                            <div className="flex gap-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${teacher.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                    {teacher.is_active ? "Active" : "Inactive"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Personal & Professional Details */}
                <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        📋 Staff Details
                    </h2>
                    <div className="space-y-1">
                        {infoRow("First Name", teacher.first_name)}
                        {infoRow("Last Name", teacher.last_name)}
                        {infoRow("Email", teacher.email)}
                        {infoRow("Phone Number", teacher.phone_number)}
                        {infoRow("Qualification", teacher.qualification)}
                        {infoRow("Specialization", teacher.subject_specialization)}
                        {infoRow("Date of Joining", teacher.date_of_joining)}
                    </div>
                </section>

                {/* Status & Actions */}
                <div className="space-y-6">
                    <section className="bg-emerald-50 rounded-xl p-6 border border-emerald-100">
                        <h3 className="text-emerald-800 font-bold mb-3">Service Summary</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-medium text-emerald-600 uppercase">Employment Type</label>
                                <p className="text-sm text-gray-900 font-semibold">Full Time Permanent</p>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-emerald-600 uppercase">Current Status</label>
                                <p className="text-sm text-gray-900 font-semibold">{teacher.is_active ? "Active Duty" : "On Leave / Inactive"}</p>
                            </div>
                        </div>
                    </section>

                    <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="font-bold text-gray-900 mb-3">Quick Actions</h3>
                        <div className="space-y-2">
                            <button disabled className="w-full text-left px-3 py-2 bg-gray-50 rounded border text-sm text-gray-500 opacity-50 cursor-not-allowed">
                                ✏️ Edit Teacher Info
                            </button>
                            <button disabled className="w-full text-left px-3 py-2 bg-gray-50 rounded border text-sm text-gray-500 opacity-50 cursor-not-allowed">
                                📅 View Attendance log
                            </button>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}
