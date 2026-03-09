"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { getStudent, Student, getClassroom, Classroom } from "@/lib/services"
import Link from "next/link"

export default function StudentDetailPage() {
    const { id } = useParams()
    const router = useRouter()
    const [student, setStudent] = useState<Student | null>(null)
    const [classroom, setClassroomData] = useState<Classroom | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        if (!id) return
        async function loadData() {
            try {
                const s = await getStudent(id as string)
                setStudent(s)
                if (s.classroom) {
                    const c = await getClassroom(s.classroom)
                    setClassroomData(c)
                }
            } catch (err) {
                setError("Failed to load student profile.")
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [id])

    if (loading) return <div className="p-10 text-center text-gray-400">Loading profile...</div>
    if (error || !student) return <div className="p-10 text-center text-red-500">{error || "Student not found."}</div>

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
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 h-32" />
                <div className="px-8 pb-8 flex flex-col md:flex-row gap-6 -mt-12 relative">
                    <div className="w-24 h-24 bg-white rounded-2xl shadow-lg border-4 border-white flex items-center justify-center text-4xl overflow-hidden shrink-0">
                        {student.gender === "F" ? "👧" : "👦"}
                    </div>
                    <div className="mt-14 md:mt-12 flex-1">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">{student.full_name || `${student.first_name} ${student.last_name}`}</h1>
                                <p className="text-gray-500 font-mono text-sm">{student.admission_number}</p>
                            </div>
                            <div className="flex gap-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${student.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                    {student.is_active ? "Active" : "Inactive"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Personal Info */}
                <div className="lg:col-span-2 space-y-6">
                    <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            👤 Personal Details
                        </h2>
                        <div className="space-y-1">
                            {infoRow("First Name", student.first_name)}
                            {infoRow("Last Name", student.last_name)}
                            {infoRow("Gender", student.gender === "M" ? "Male" : student.gender === "F" ? "Female" : "Other")}
                            {infoRow("Date of Birth", student.date_of_birth)}
                            {infoRow("Joining Date", student.joining_date)}
                        </div>
                    </section>

                    <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            👨‍👩‍👧 Parent / Guardian
                        </h2>
                        {student.parent_details ? (
                            <div className="space-y-1">
                                {infoRow("Name", `${student.parent_details.first_name} ${student.parent_details.last_name}`)}
                                {infoRow("Phone", student.parent_details.phone_number)}
                                {infoRow("Email", student.parent_details.email)}
                                {infoRow("Occupation", student.parent_details.occupation)}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400">No parent details linked.</p>
                        )}
                    </section>
                </div>

                {/* Right Column: Academic Summary */}
                <div className="space-y-6">
                    <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            🏫 Academic Info
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-medium text-gray-400 uppercase">Classroom</label>
                                <p className="text-sm text-gray-900 font-semibold">{classroom ? `${classroom.name} - ${classroom.section}` : "Not Assigned"}</p>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-400 uppercase">Grade</label>
                                <p className="text-sm text-gray-900 font-semibold">{classroom?.grade || "—"}</p>
                            </div>
                        </div>
                    </section>

                    {/* Quick Actions / Status */}
                    <section className="bg-blue-50 rounded-xl p-6 border border-blue-100">
                        <h3 className="text-blue-800 font-bold mb-3">Quick Actions</h3>
                        <div className="space-y-2">
                            <button
                                onClick={() => alert("Student editing is currently handled via the main list modal. Direct editing from profile coming soon!")}
                                className="w-full text-left px-3 py-2 bg-white rounded border border-blue-200 text-sm text-blue-700 hover:bg-blue-50 transition-colors"
                            >
                                📝 Edit Profile
                            </button>
                            <Link
                                href={`/dashboard/admin/finance?search=${student.admission_number}`}
                                className="block w-full text-left px-3 py-2 bg-white rounded border border-blue-200 text-sm text-blue-700 hover:bg-blue-50 transition-colors"
                            >
                                💸 View Financials
                            </Link>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}
