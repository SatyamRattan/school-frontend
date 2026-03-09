"use client"

import { useState, useEffect } from "react"
import { SchoolEvent, fetchEvents } from "@/lib/services"

const EVENT_TYPE_COLORS: Record<string, string> = {
    HOLIDAY: "border-l-blue-500 bg-blue-50",
    EXAM: "border-l-red-500 bg-red-50",
    EXTRA: "border-l-green-500 bg-green-50",
    OTHER: "border-l-gray-400 bg-gray-50",
}

const EVENT_BADGE_COLORS: Record<string, string> = {
    HOLIDAY: "bg-blue-100 text-blue-700",
    EXAM: "bg-red-100 text-red-700",
    EXTRA: "bg-green-100 text-green-700",
    OTHER: "bg-gray-100 text-gray-600",
}

export function UpcomingEvents() {
    const [events, setEvents] = useState<SchoolEvent[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchEvents()
            .then(res => {
                // Only show events from today onwards
                const today = new Date().toISOString()
                const upcoming = res.results.filter(e => e.start_time >= today).slice(0, 5)
                setEvents(upcoming)
            })
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    return (
        <div className="bg-white rounded-lg shadow p-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">📅 Upcoming Events</h2>
            {loading && <p className="text-sm text-gray-400">Loading events...</p>}
            {!loading && events.length === 0 && (
                <p className="text-sm text-gray-400">No upcoming events.</p>
            )}
            <div className="space-y-3">
                {events.map(event => (
                    <div
                        key={event.id}
                        className={`border-l-4 rounded px-3 py-2 ${EVENT_TYPE_COLORS[event.event_type] || EVENT_TYPE_COLORS.OTHER}`}
                    >
                        <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-medium text-gray-800 text-sm">{event.title}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${EVENT_BADGE_COLORS[event.event_type] || EVENT_BADGE_COLORS.OTHER}`}>
                                {event.event_type_display}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {new Date(event.start_time).toLocaleDateString("en-IN", {
                                weekday: "short", day: "numeric", month: "short", year: "numeric"
                            })}
                        </p>
                        {event.description && (
                            <p className="text-xs text-gray-500 mt-0.5 truncate">{event.description}</p>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
