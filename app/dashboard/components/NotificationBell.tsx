"use client"

import { useEffect, useRef, useState } from "react"
import {
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    Notification,
} from "@/lib/services"
import { useRouter } from "next/navigation"

const typeIcon: Record<string, string> = {
    FEE_DUE: "💳",
    EXAM_RESULT: "📝",
    GENERAL: "📢",
}

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return "just now"
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    return `${Math.floor(hrs / 24)}d ago`
}

export default function NotificationBell() {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [loading, setLoading] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const unread = notifications.filter((n) => !n.is_read).length

    // Load on mount
    useEffect(() => {
        loadNotifications()
        // Poll every 60 seconds
        const interval = setInterval(loadNotifications, 60000)
        return () => clearInterval(interval)
    }, [])

    // Close on outside click
    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClick)
        return () => document.removeEventListener("mousedown", handleClick)
    }, [])

    async function loadNotifications() {
        try {
            const data = await fetchNotifications()
            setNotifications(data)
        } catch {
            // silently fail — bell should not crash the layout
        }
    }

    async function handleMarkRead(id: number) {
        await markNotificationRead(id)
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
        )
    }

    async function handleMarkAll() {
        setLoading(true)
        await markAllNotificationsRead()
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
        setLoading(false)
    }

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Bell Button */}
            <button
                onClick={() => setOpen((o) => !o)}
                className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Notifications"
            >
                <span className="text-xl">🔔</span>
                {unread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                        {unread > 9 ? "9+" : unread}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            {open && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-100 z-50">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b">
                        <span className="font-semibold text-gray-800 text-sm">Notifications</span>
                        <div className="flex gap-3">
                            {unread > 0 && (
                                <button
                                    onClick={handleMarkAll}
                                    disabled={loading}
                                    className="text-xs text-blue-600 hover:underline disabled:opacity-50"
                                >
                                    Mark all read
                                </button>
                            )}
                            <button
                                onClick={() => { setOpen(false); router.push("/dashboard/notifications") }}
                                className="text-xs text-gray-400 hover:text-gray-600"
                            >
                                View all →
                            </button>
                        </div>
                    </div>

                    {/* List */}
                    <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                        {notifications.length === 0 ? (
                            <div className="px-4 py-8 text-center text-gray-400 text-sm">
                                No notifications yet.
                            </div>
                        ) : (
                            notifications.slice(0, 8).map((n) => (
                                <div
                                    key={n.id}
                                    className={`px-4 py-3 flex gap-3 cursor-pointer hover:bg-gray-50 transition-colors ${!n.is_read ? "bg-blue-50" : ""
                                        }`}
                                    onClick={() => !n.is_read && handleMarkRead(n.id)}
                                >
                                    <span className="text-lg shrink-0">{typeIcon[n.notification_type] ?? "📢"}</span>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm truncate ${!n.is_read ? "font-semibold text-gray-900" : "text-gray-700"}`}>
                                            {n.title}
                                        </p>
                                        <p className="text-xs text-gray-400 truncate mt-0.5">{n.message}</p>
                                        <p className="text-xs text-gray-300 mt-1">{timeAgo(n.created_at)}</p>
                                    </div>
                                    {!n.is_read && (
                                        <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-1.5" />
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
