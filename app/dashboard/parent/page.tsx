"use client"

import { useEffect, useState } from "react"
import {
    fetchMyChildren,
    fetchMyAttendance,
    fetchMyResults,
    downloadReportCard,
    Student,
    AttendanceRecord,
    ExamResult
} from "@/lib/services"

export default function ParentDashboard() {
    const [children, setChildren] = useState<Student[]>([])
    const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
    const [results, setResults] = useState<ExamResult[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedChildId, setSelectedChildId] = useState<number | null>(null)

    useEffect(() => {
        async function load() {
            setLoading(true)
            const [c, a, r] = await Promise.allSettled([
                fetchMyChildren(),
                fetchMyAttendance(),
                fetchMyResults()
            ])

            if (c.status === "fulfilled") {
                setChildren(c.value)
                if (c.value.length > 0) setSelectedChildId(c.value[0].id)
            }
            if (a.status === "fulfilled") setAttendance(a.value)
            if (r.status === "fulfilled") setResults(r.value)

            setLoading(false)
        }
        load()
    }, [])

    const selectedChild = children.find(c => c.id === selectedChildId)
    const childAttendance = attendance.filter(a => a.student === selectedChildId)
    const childResults = results.filter(r => r.student === selectedChildId)

    const presentCount = childAttendance.filter(a => a.status === "PRESENT").length
    const attPercentage = childAttendance.length > 0
        ? Math.round((presentCount / childAttendance.length) * 100)
        : 0

    if (loading) return <div className="p-10 text-center text-gray-400 animate-pulse">Loading parent portal...</div>

    if (children.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-100">
                <span className="text-6xl mb-6">🏜️</span>
                <h2 className="text-2xl font-bold text-gray-800">No children linked</h2>
                <p className="text-gray-500 max-w-md mt-2">We couldn't find any student records linked to your account. Please contact the school office.</p>
            </div>
        )
    }

    return (
        <div className="max-w-6xl mx-auto pb-10">
            <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Parental Dashboard</h1>
                    <p className="text-gray-500 font-medium italic mt-1 text-sm">Monitoring academic progress for your children</p>
                </div>

                {children.length > 1 && (
                    <div className="flex gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100">
                        {children.map(child => (
                            <button
                                key={child.id}
                                onClick={() => setSelectedChildId(child.id)}
                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${selectedChildId === child.id
                                    ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                                    }`}
                            >
                                {child.first_name}
                            </button>
                        ))}
                    </div>
                )}
            </header>

            {/* Child Profile Highlight */}
            <div className="bg-white rounded-3xl p-8 mb-10 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/50 rounded-full blur-3xl -mr-32 -mt-32"></div>

                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-3xl text-white font-black shadow-lg">
                    {selectedChild?.first_name[0]}{selectedChild?.last_name[0]}
                </div>

                <div className="flex-1 text-center md:text-left z-10">
                    <h2 className="text-2xl font-black text-gray-900">{selectedChild?.first_name} {selectedChild?.last_name}</h2>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-2">
                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-tighter">Class: {selectedChild?.classroom_name || "N/A"}</span>
                        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-tighter">Adm No: {selectedChild?.admission_number}</span>
                    </div>
                </div>

                <div className="flex gap-10 md:border-l md:pl-10 text-center">
                    <div>
                        <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">Attendance</p>
                        <p className={`text-2xl font-black ${attPercentage > 75 ? "text-green-600" : "text-red-600"}`}>{attPercentage}%</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">Fee Status</p>
                        <p className="text-2xl font-black text-blue-600">Pending</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Academic Results Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b flex justify-between items-center">
                        <h3 className="text-xl font-black text-gray-800 tracking-tight">Performance Chart</h3>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Latest Exams</span>
                    </div>
                    <div className="p-6">
                        {childResults.length === 0 ? (
                            <div className="p-10 text-center text-gray-400 bg-gray-50 rounded-2xl italic text-sm">No results published yet for this student.</div>
                        ) : (
                            <div className="space-y-6">
                                {childResults.map(res => (
                                    <div key={res.id} className="group">
                                        <div className="flex justify-between items-end mb-2">
                                            <div>
                                                <p className="font-bold text-gray-800 text-sm leading-none">{res.subject_name}</p>
                                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter mt-1">{res.exam_name}</p>
                                            </div>
                                            <p className="font-black text-sm text-blue-600">{res.marks_obtained}/{res.max_marks}</p>
                                        </div>
                                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-blue-500 rounded-full transition-all duration-1000 group-hover:bg-blue-600"
                                                style={{ width: `${(parseFloat(res.marks_obtained) / parseFloat(res.max_marks)) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <button
                            onClick={async () => {
                                if (!selectedChildId) return
                                try {
                                    await downloadReportCard(selectedChildId)
                                } catch (err: any) {
                                    alert(err.message || "Failed to download report card")
                                }
                            }}
                            className="w-full mt-10 py-3 rounded-2xl bg-gray-900 text-white font-bold text-xs uppercase tracking-widest shadow-lg shadow-gray-200 hover:bg-black transition-all"
                        >
                            Download Detailed Progress Report
                        </button>
                    </div>
                </div>

                {/* Attendance Summary Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b">
                        <h3 className="text-xl font-black text-gray-800 tracking-tight">Attendance Log</h3>
                    </div>
                    <div className="p-0">
                        <div className="max-h-[400px] overflow-y-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-400 font-bold uppercase text-[9px] tracking-widest sticky top-0">
                                    <tr>
                                        <th className="px-6 py-4">Date</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Remarks</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {childAttendance.length === 0 ? (
                                        <tr><td colSpan={3} className="px-6 py-10 text-center text-gray-400 italic">No attendance records yet.</td></tr>
                                    ) : (
                                        childAttendance.slice(0, 10).map(a => (
                                            <tr key={a.id} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="px-6 py-4 font-bold text-gray-700">{a.date}</td>
                                                <td className="px-6 py-4">
                                                    <div className={`w-fit px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter ${a.status === "PRESENT" ? "bg-green-100 text-green-700" :
                                                        a.status === "ABSENT" ? "bg-red-100 text-red-700" :
                                                            "bg-yellow-100 text-yellow-700"
                                                        }`}>
                                                        {a.status}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-gray-400 text-xs italic">{a.remarks || "—"}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Links to New Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                <a href="/dashboard/parent/fees" className="flex items-center gap-5 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 group hover:shadow-md hover:border-emerald-200 transition-all">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">💳</div>
                    <div>
                        <p className="font-bold text-gray-900 text-lg">Pay Fees</p>
                        <p className="text-sm text-gray-400 mt-1">Online payment via Razorpay. Receipt emailed instantly.</p>
                    </div>
                    <span className="ml-auto text-gray-300 group-hover:text-emerald-500 text-xl">→</span>
                </a>
                <a href="/dashboard/parent/behavior" className="flex items-center gap-5 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 group hover:shadow-md hover:border-amber-200 transition-all">
                    <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">⚠️</div>
                    <div>
                        <p className="font-bold text-gray-900 text-lg">Behavior Reports</p>
                        <p className="text-sm text-gray-400 mt-1">View teacher observations, commendations & incidents.</p>
                    </div>
                    <span className="ml-auto text-gray-300 group-hover:text-amber-500 text-xl">→</span>
                </a>
                <a href="/dashboard/parent/messaging" className="flex items-center gap-5 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 group hover:shadow-md hover:border-indigo-200 transition-all">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">💬</div>
                    <div>
                        <p className="font-bold text-gray-900 text-lg">Message Teachers</p>
                        <p className="text-sm text-gray-400 mt-1">Direct secure messaging with your child's teachers.</p>
                    </div>
                    <span className="ml-auto text-gray-300 group-hover:text-indigo-500 text-xl">→</span>
                </a>
            </div>
        </div>
    )
}
