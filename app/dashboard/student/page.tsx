import {
    fetchMyProfile,
    fetchMyAttendance,
    fetchMyResults,
    fetchNotifications,
} from "@/lib/services"
import DownloadReportCardButton from "./components/DownloadButton"
import { Metadata } from "next"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
    title: "Student Dashboard | School SMS",
}

export default async function StudentDashboard() {
    const [profileRes, attendanceRes, resultsRes, notificationsRes] = await Promise.allSettled([
        fetchMyProfile(),
        fetchMyAttendance(),
        fetchMyResults(),
        fetchNotifications()
    ])

    const profile = profileRes.status === "fulfilled" ? profileRes.value : null
    const attendance = attendanceRes.status === "fulfilled" ? (attendanceRes.value ?? []) : []
    const results = resultsRes.status === "fulfilled" ? (resultsRes.value ?? []) : []
    const notifications = notificationsRes.status === "fulfilled" ? (notificationsRes.value ?? []) : []

    const presentCount = attendance.filter(a => a.status === "PRESENT").length
    const attPercentage = attendance.length > 0
        ? Math.round((presentCount / attendance.length) * 100)
        : 0

    const cards = [
        { label: "Attendance", value: `${attPercentage}%`, sub: `${presentCount}/${attendance.length} days`, icon: "📈", color: "bg-blue-50 border-blue-200 text-blue-700" },
        { label: "Classroom", value: profile?.classroom_name || "Unassigned", sub: "Section A", icon: "🏫", color: "bg-green-50 border-green-200 text-green-700" },
        { label: "Latest Result", value: results.length > 0 ? `${results[0].marks_obtained}/${results[0].max_marks}` : "N/A", sub: results[0]?.subject_name || "No exams yet", icon: "🏆", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
        { label: "Subjects", value: "6", sub: "Active Curriculum", icon: "📚", color: "bg-purple-50 border-purple-200 text-purple-700" },
    ]

    const latestNotification = notifications.length > 0 ? notifications[0] : null

    return (
        <div className="max-w-6xl mx-auto pb-10">
            <header className="mb-8">
                <h1 className="text-3xl font-black text-gray-900">Welcome, {profile?.first_name || "Student"}!</h1>
                <p className="text-gray-500 mt-1 font-medium italic">Admission No: {profile?.admission_number || "—"}</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {cards.map((card) => (
                    <div key={card.label} className={`border-2 rounded-2xl p-6 shadow-sm transition-transform hover:scale-[1.02] ${card.color}`}>
                        <div className="flex justify-between items-start mb-4">
                            <span className="text-3xl bg-white/50 p-2 rounded-xl shadow-inner">{card.icon}</span>
                        </div>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-70 mb-1">{card.label}</p>
                        <p className="text-3xl font-black mb-1">{card.value}</p>
                        <p className="text-xs font-medium opacity-80">{card.sub}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Attendance */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b flex justify-between items-center">
                        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            📅 Recent Attendance
                        </h2>
                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">Last 10 Entries</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-[10px] tracking-widest">
                                <tr>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {attendance.length === 0 ? (
                                    <tr><td colSpan={3} className="px-6 py-10 text-center text-gray-400 italic">No attendance records found.</td></tr>
                                ) : (
                                    attendance.slice(0, 10).map(a => (
                                        <tr key={a.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-gray-700">{a.date}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${a.status === "PRESENT" ? "bg-green-100 text-green-700" :
                                                    a.status === "ABSENT" ? "bg-red-100 text-red-700" :
                                                        "bg-yellow-100 text-yellow-700"
                                                    }`}>
                                                    {a.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-400 text-xs">{a.remarks || "—"}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="space-y-8 flex flex-col">
                    {/* Announcement Card UI */}
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg shadow-blue-200">
                        <h3 className="font-bold text-xs uppercase tracking-widest opacity-80 mb-4 flex justify-between items-center">
                            <span>Latest Message</span>
                            {latestNotification && !latestNotification.is_read && (
                                <span className="bg-red-500 w-2 h-2 rounded-full inline-block"></span>
                            )}
                        </h3>
                        <p className="text-sm font-medium leading-relaxed">
                            {latestNotification
                                ? `"${latestNotification.message}"`
                                : "No new messages at this time."}
                        </p>
                        {latestNotification && (
                            <div className="mt-6 pt-4 border-t border-white/20 flex flex-col gap-1">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-base">📢</div>
                                    <span className="text-[10px] font-bold uppercase truncate">{latestNotification.title}</span>
                                </div>
                                <span className="text-[10px] text-blue-200 mt-2">
                                    {new Date(latestNotification.created_at).toLocaleString('en-IN', {
                                        dateStyle: 'medium', timeStyle: 'short'
                                    })}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Recent Results */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex-1">
                        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            📊 Academic Progress
                        </h2>
                        {results.length === 0 ? (
                            <p className="text-gray-400 text-xs italic bg-gray-50 p-4 rounded-xl text-center">No exam results published yet.</p>
                        ) : (
                            <div className="space-y-4">
                                {results.slice(0, 5).map(res => (
                                    <div key={res.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
                                        <div>
                                            <p className="font-bold text-gray-900 text-sm">{res.subject_name}</p>
                                            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">{res.exam_name}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-black text-blue-600 text-base">{res.marks_obtained}/{res.max_marks}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {profile && <DownloadReportCardButton studentId={profile.id} />}
                    </div>
                </div>
            </div>
        </div>
    )
}
