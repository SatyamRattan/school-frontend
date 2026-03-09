"use client"

import { useEffect, useState } from "react"
import {
    getStudentCount,
    fetchExams,
    fetchMyAssignments,
    Exam,
    TeacherAssignment
} from "@/lib/services"
import Link from "next/link"

export default function TeacherDashboard() {
    const [counts, setCounts] = useState({ assignments: "...", students: "..." })
    const [exams, setExams] = useState<Exam[]>([])
    const [assignments, setAssignments] = useState<TeacherAssignment[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function load() {
            const [myAssigns, studentTotal, examList] = await Promise.allSettled([
                fetchMyAssignments(),
                getStudentCount(),
                fetchExams(1, 100),
            ])

            if (myAssigns.status === "fulfilled") {
                setAssignments(myAssigns.value)
                setCounts(prev => ({ ...prev, assignments: String(myAssigns.value.length) }))
            }
            if (studentTotal.status === "fulfilled") {
                setCounts(prev => ({ ...prev, students: String(studentTotal.value) }))
            }
            if (examList.status === "fulfilled") setExams(examList.value.results)

            setLoading(false)
        }
        load()
    }, [])

    const cards = [
        { label: "My Assignments", value: counts.assignments, icon: "📚", color: "bg-blue-50 border-blue-200" },
        { label: "Total Students", value: counts.students, icon: "🎓", color: "bg-yellow-50 border-yellow-200" },
        { label: "Today's Schedule", value: "4 Classes", icon: "🕒", color: "bg-purple-50 border-purple-200" },
        { label: "Upcoming Exams", value: String(exams.length), icon: "📝", color: "bg-red-50 border-red-200" },
    ]

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Teacher Dashboard</h1>
                <Link
                    href="/dashboard/teacher/attendance"
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
                >
                    ✅ Mark Attendance
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {cards.map((card) => (
                    <div
                        key={card.label}
                        className={`border-2 rounded-xl p-6 flex flex-col gap-2 ${card.color}`}
                    >
                        <span className="text-3xl">{card.icon}</span>
                        <div>
                            <p className="text-sm text-gray-600 font-semibold uppercase tracking-wider">{card.label}</p>
                            <p className="text-3xl font-black text-gray-900">{card.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Assignments List */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                        📖 My Assigned Classes
                    </h2>
                    {loading ? (
                        <p className="p-4 text-gray-400 animate-pulse">Loading assignments...</p>
                    ) : assignments.length === 0 ? (
                        <p className="text-gray-400 text-sm italic py-4 bg-gray-50 rounded text-center">No subjects assigned yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="text-xs text-gray-400 uppercase border-b">
                                    <tr>
                                        <th className="pb-3">Classroom</th>
                                        <th className="pb-3">Subject</th>
                                        <th className="pb-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {assignments.map(a => (
                                        <tr key={a.id} className="group">
                                            <td className="py-4 font-bold text-gray-700">{a.classroom_name}</td>
                                            <td className="py-4 text-gray-600 font-mono text-sm">{a.subject_name}</td>
                                            <td className="py-4 text-right">
                                                <Link
                                                    href="/dashboard/teacher/attendance"
                                                    className="text-blue-600 hover:text-blue-800 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    Mark Attendance →
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="space-y-8">
                    {/* Exams */}
                    <div className="bg-white rounded-xl shadow-sm border p-6">
                        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            📝 Upcoming Exams
                        </h2>
                        {exams.length === 0 ? (
                            <p className="text-gray-400 text-sm italic bg-gray-50 p-4 rounded text-center">No exams scheduled.</p>
                        ) : (
                            <ul className="space-y-4">
                                {exams.map((exam) => (
                                    <li key={exam.id} className="flex flex-col border-l-4 border-red-500 pl-4 py-1">
                                        <span className="font-bold text-gray-800 text-sm">{exam.name}</span>
                                        <span className="text-xs text-gray-500">{exam.start_date}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="bg-gradient-to-br from-gray-900 to-indigo-900 rounded-xl p-6 text-white text-center">
                        <h3 className="font-bold mb-4">Teacher Toolkit</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <Link href="/dashboard/teacher/gradebook" className="bg-white/10 hover:bg-white/20 p-3 rounded-lg flex flex-col items-center gap-1 transition-colors">
                                <span className="text-xl">📖</span>
                                <span className="text-[10px] font-bold uppercase tracking-widest">Gradebook</span>
                            </Link>
                            <Link href="/dashboard/teacher/analytics" className="bg-white/10 hover:bg-white/20 p-3 rounded-lg flex flex-col items-center gap-1 transition-colors">
                                <span className="text-xl">📊</span>
                                <span className="text-[10px] font-bold uppercase tracking-widest">Analytics</span>
                            </Link>
                            <Link href="/dashboard/teacher/marks/upload" className="bg-white/10 hover:bg-white/20 p-3 rounded-lg flex flex-col items-center gap-1 transition-colors">
                                <span className="text-xl">📥</span>
                                <span className="text-[10px] font-bold uppercase tracking-widest">Bulk Upload</span>
                            </Link>
                            <Link href="/dashboard/teacher/hr" className="bg-white/10 hover:bg-white/20 p-3 rounded-lg flex flex-col items-center gap-1 transition-colors">
                                <span className="text-xl">📅</span>
                                <span className="text-[10px] font-bold uppercase tracking-widest">HR & Leave</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
