"use client"

import { useEffect, useState } from "react"
import { sendBulkNotification, fetchClassroomsAll, Classroom } from "@/lib/services"

export default function NotificationsDashboardPage() {
    const [title, setTitle] = useState("")
    const [message, setMessage] = useState("")
    const [targetRole, setTargetRole] = useState("ALL")
    const [targetClassroom, setTargetClassroom] = useState<number | "">("")
    const [sendEmail, setSendEmail] = useState(false)
    const [sendInApp, setSendInApp] = useState(true)

    const [classrooms, setClassrooms] = useState<Classroom[]>([])
    const [loading, setLoading] = useState(false)
    const [statusText, setStatusText] = useState({ type: "", text: "" })

    useEffect(() => {
        fetchClassroomsAll()
            .then(setClassrooms)
            .catch(() => console.error("Failed to fetch classrooms for filter"))
    }, [])

    async function handleSend(e: React.FormEvent) {
        e.preventDefault()
        if (!sendEmail && !sendInApp) {
            setStatusText({ type: "error", text: "Please select at least one delivery channel (In-App or Email)." })
            return
        }

        setLoading(true)
        setStatusText({ type: "", text: "" })

        const channels = []
        if (sendInApp) channels.push("in_app")
        if (sendEmail) channels.push("email")

        try {
            const res = await sendBulkNotification({
                title,
                message,
                target_role: targetRole,
                target_classroom: targetClassroom ? Number(targetClassroom) : undefined,
                channels
            })

            setStatusText({ type: "success", text: `${res.message} Dispatched to ${res.dispatched_count} users.` })
            // Reset form
            setTitle("")
            setMessage("")
            setTargetRole("ALL")
            setTargetClassroom("")
        } catch (err: any) {
            setStatusText({ type: "error", text: err.message || "Failed to dispatch notifications." })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto pb-10">
            <div className="mb-8">
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">Broadcast Center</h1>
                <p className="text-gray-500 font-medium italic mt-1 text-sm">Draft and dispatch mass announcements to the school community</p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-50 rounded-bl-full -mr-10 -mt-10 opacity-50 z-0 pointer-events-none"></div>

                <form onSubmit={handleSend} className="relative z-10 space-y-6">
                    {/* Status Message */}
                    {statusText.text && (
                        <div className={`p-4 rounded-xl border font-medium text-sm ${statusText.type === 'error' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-green-50 text-green-700 border-green-100'}`}>
                            {statusText.type === 'error' ? '⚠️ ' : '✅ '} {statusText.text}
                        </div>
                    )}

                    {/* Announcement Content */}
                    <div className="space-y-4">
                        <h2 className="text-lg font-bold text-gray-900 border-b pb-2">1. Compose Message</h2>

                        <div>
                            <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-1.5 opacity-70">Subject line *</label>
                            <input
                                required
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-purple-200 outline-none transition-all font-medium text-gray-900"
                                placeholder="e.g., Important: Semester Exam Schedule Released"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-1.5 opacity-70">Message Body *</label>
                            <textarea
                                required
                                rows={5}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-purple-200 outline-none transition-all font-medium text-gray-900 resize-y"
                                placeholder="Detailed announcement..."
                            ></textarea>
                        </div>
                    </div>

                    {/* Target Audience */}
                    <div className="space-y-4 pt-4">
                        <h2 className="text-lg font-bold text-gray-900 border-b pb-2">2. Select Audience</h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-1.5 opacity-70">Role Group</label>
                                <select
                                    value={targetRole}
                                    onChange={(e) => setTargetRole(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-purple-200 outline-none transition-all font-medium text-gray-900"
                                >
                                    <option value="ALL">Entire School (Everyone)</option>
                                    <option value="TEACHER">All Faculty & Staff</option>
                                    <option value="STUDENT">All Students</option>
                                    <option value="PARENT">All Parents</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-black text-gray-700 uppercase tracking-widest mb-1.5 opacity-70">Filter by Classroom</label>
                                <select
                                    value={targetClassroom}
                                    onChange={(e) => setTargetClassroom(e.target.value === "" ? "" : Number(e.target.value))}
                                    disabled={targetRole === "TEACHER"}
                                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-purple-200 outline-none transition-all font-medium text-gray-900 disabled:opacity-50"
                                >
                                    <option value="">Any Classroom</option>
                                    {classrooms.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                                {targetRole === "TEACHER" && <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest">Classroom filter disabled for Teachers</p>}
                            </div>
                        </div>
                    </div>

                    {/* Delivery Options */}
                    <div className="space-y-4 pt-4">
                        <h2 className="text-lg font-bold text-gray-900 border-b pb-2">3. Delivery Channels</h2>

                        <div className="flex gap-6">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${sendInApp ? 'bg-purple-600 text-white' : 'bg-gray-100'}`}>
                                    {sendInApp && <span className="text-sm">✓</span>}
                                </div>
                                <input type="checkbox" checked={sendInApp} onChange={(e) => setSendInApp(e.target.checked)} className="hidden" />
                                <span className="font-bold text-gray-700 group-hover:text-purple-600 transition-colors">In-App Notification</span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${sendEmail ? 'bg-purple-600 text-white' : 'bg-gray-100'}`}>
                                    {sendEmail && <span className="text-sm">✓</span>}
                                </div>
                                <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} className="hidden" />
                                <span className="font-bold text-gray-700 group-hover:text-purple-600 transition-colors">Email Blast</span>
                            </label>
                        </div>
                    </div>

                    {/* Submission */}
                    <div className="pt-6 mt-6 border-t">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full md:w-auto px-8 py-3.5 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-purple-200 transition-all active:scale-95 text-lg"
                        >
                            {loading && <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
                            {loading ? "Dispatching..." : "Send Announcement 🚀"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
