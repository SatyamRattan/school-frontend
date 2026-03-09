"use client"

import { useEffect, useState } from "react"
import {
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    Notification,
} from "@/lib/services"

const typeIcon: Record<string, string> = {
    FEE_DUE: "💳",
    EXAM_RESULT: "📝",
    GENERAL: "📢",
}

const typeBadge: Record<string, string> = {
    FEE_DUE: "bg-yellow-100 text-yellow-700",
    EXAM_RESULT: "bg-purple-100 text-purple-700",
    GENERAL: "bg-blue-100 text-blue-700",
}

function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    })
}

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState<"all" | "unread">("all")
    const [markingAll, setMarkingAll] = useState(false)

    useEffect(() => {
        fetchNotifications()
            .then(setNotifications)
            .finally(() => setLoading(false))
    }, [])

    async function handleMarkRead(id: number) {
        await markNotificationRead(id)
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
        )
    }

    async function handleMarkAll() {
        setMarkingAll(true)
        await markAllNotificationsRead()
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
        setMarkingAll(false)
    }

    const filtered =
        filter === "unread" ? notifications.filter((n) => !n.is_read) : notifications

    const unreadCount = notifications.filter((n) => !n.is_read).length

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        {unreadCount} unread · {notifications.length} total
                    </p>
                </div>
                {unreadCount > 0 && (
                    <button
                        onClick={handleMarkAll}
                        disabled={markingAll}
                        className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-60 transition-colors"
                    >
                        {markingAll ? "Marking..." : "Mark all as read"}
                    </button>
                )}
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-5 border-b">
                {(["all", "unread"] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setFilter(tab)}
                        className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${filter === tab
                                ? "border-blue-600 text-blue-600"
                                : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        {tab === "unread" ? `Unread (${unreadCount})` : "All"}
                    </button>
                ))}
            </div>

            {/* Notification List */}
            {loading ? (
                <div className="bg-white rounded-lg shadow p-10 text-center text-gray-400">
                    Loading notifications...
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-10 text-center">
                    <p className="text-4xl mb-3">🔔</p>
                    <p className="text-gray-500 text-sm">
                        {filter === "unread" ? "No unread notifications." : "No notifications yet."}
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map((n) => (
                        <div
                            key={n.id}
                            className={`bg-white rounded-lg shadow-sm border p-5 flex gap-4 transition-all ${!n.is_read ? "border-blue-200 bg-blue-50" : "border-gray-100"
                                }`}
                        >
                            <span className="text-2xl shrink-0">{typeIcon[n.notification_type] ?? "📢"}</span>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    <span
                                        className={`inline-block text-xs px-2 py-0.5 rounded font-semibold uppercase tracking-wide ${typeBadge[n.notification_type] ?? "bg-gray-100 text-gray-600"
                                            }`}
                                    >
                                        {n.notification_type.replace("_", " ")}
                                    </span>
                                    {!n.is_read && (
                                        <span className="inline-block text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded font-semibold">
                                            NEW
                                        </span>
                                    )}
                                    <span className="text-xs text-gray-400 ml-auto">{formatDate(n.created_at)}</span>
                                </div>

                                <p className={`text-sm font-semibold ${!n.is_read ? "text-gray-900" : "text-gray-700"}`}>
                                    {n.title}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">{n.message}</p>
                            </div>

                            {!n.is_read && (
                                <button
                                    onClick={() => handleMarkRead(n.id)}
                                    className="text-xs text-blue-600 hover:underline shrink-0 self-start mt-1"
                                >
                                    Mark read
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
