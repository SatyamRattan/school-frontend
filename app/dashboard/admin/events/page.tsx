"use client"

import { useState, useEffect, useMemo } from "react"
import { SchoolEvent, fetchEvents, createEvent, deleteEvent } from "@/lib/services"
import Modal from "@/app/dashboard/components/Modal"

const TYPE_STYLE: Record<string, { dot: string; pill: string }> = {
    HOLIDAY: { dot: "bg-sky-500", pill: "bg-sky-50 text-sky-700 border border-sky-200" },
    EXAM: { dot: "bg-orange-500", pill: "bg-orange-50 text-orange-700 border border-orange-200" },
    EXTRA: { dot: "bg-emerald-500", pill: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
    OTHER: { dot: "bg-gray-400", pill: "bg-gray-50 text-gray-600 border border-gray-200" },
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

function buildGrid(year: number, month: number) {
    const firstDow = new Date(year, month, 1).getDay()
    const offset = firstDow === 0 ? 6 : firstDow - 1   // Mon = 0
    const total = new Date(year, month + 1, 0).getDate()
    const cells: (number | null)[] = Array(offset).fill(null)
    for (let d = 1; d <= total; d++) cells.push(d)
    while (cells.length % 7 !== 0) cells.push(null)
    return cells
}

export default function CalendarPage() {
    const today = useMemo(() => new Date(), [])

    const [events, setEvents] = useState<SchoolEvent[]>([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [selectedDate, setSelectedDate] = useState<string | null>(null)
    const [year, setYear] = useState(today.getFullYear())
    const [month, setMonth] = useState(today.getMonth())

    const [form, setForm] = useState<{
        title: string; description: string
        start_time: string; end_time: string
        event_type: "HOLIDAY" | "EXAM" | "EXTRA" | "OTHER"
        target_audience: "ALL" | "STAFF" | "STUDENT" | "PARENT"
    }>({ title: "", description: "", start_time: "", end_time: "", event_type: "OTHER", target_audience: "ALL" })

    const load = async () => {
        setLoading(true)
        try { const r = await fetchEvents(); setEvents(r.results) }
        catch (e) { console.error(e) }
        finally { setLoading(false) }
    }
    useEffect(() => { load() }, [])

    const byDate = useMemo(() => {
        const m: Record<string, SchoolEvent[]> = {}
        events.forEach(ev => { const d = ev.start_time.split("T")[0]; (m[d] = m[d] ?? []).push(ev) })
        return m
    }, [events])

    const panelEvents = useMemo(() => {
        if (selectedDate) return byDate[selectedDate] ?? []
        const t = today.toISOString().split("T")[0]
        return [...events].filter(e => e.start_time.split("T")[0] >= t).sort((a, b) => a.start_time.localeCompare(b.start_time))
    }, [selectedDate, byDate, events, today])

    const dateKey = (d: number) =>
        `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
    const isToday = (d: number) => year === today.getFullYear() && month === today.getMonth() && d === today.getDate()
    const isSel = (d: number) => selectedDate === dateKey(d)

    const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11) } else setMonth(m => m - 1) }
    const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0) } else setMonth(m => m + 1) }
    const goToday = () => { setYear(today.getFullYear()); setMonth(today.getMonth()); setSelectedDate(null) }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await createEvent(form)
            setModalOpen(false)
            setForm({ title: "", description: "", start_time: "", end_time: "", event_type: "OTHER", target_audience: "ALL" })
            load()
        } catch { alert("Failed to create event.") }
    }
    const handleDelete = async (id: number) => {
        if (!confirm("Delete this event?")) return
        try { await deleteEvent(id); load() } catch { alert("Delete failed.") }
    }

    const fmtTime = (s: string) => new Date(s).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })
    const fmtDay = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })

    const grid = buildGrid(year, month)

    return (
        <div className="p-6 space-y-5">

            {/* ── Header ── */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">School Calendar</h1>
                    <p className="text-sm text-gray-400 mt-0.5">{MONTHS[month]} {year}</p>
                </div>
                <button
                    onClick={() => setModalOpen(true)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm transition active:scale-95"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    New Event
                </button>
            </div>

            {/* ── Two-column main ── */}
            <div className="grid grid-cols-[1fr_360px] gap-5 items-start">

                {/* ════════ CALENDAR ════════ */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">

                    {/* Month nav */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                            <button onClick={prevMonth}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 text-base transition">
                                ‹
                            </button>
                            <h2 className="text-base font-semibold text-gray-800 w-40 text-center">
                                {MONTHS[month]} {year}
                            </h2>
                            <button onClick={nextMonth}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 text-base transition">
                                ›
                            </button>
                        </div>
                        <button onClick={goToday}
                            className="text-sm text-blue-600 font-medium hover:underline">
                            Today
                        </button>
                    </div>

                    {/* Weekday labels */}
                    <div className="grid grid-cols-7 border-b border-gray-100">
                        {WEEKDAYS.map((d, i) => (
                            <div key={d}
                                className={`py-2 text-center text-xs font-semibold uppercase tracking-wider
                                    ${i >= 5 ? "text-rose-400" : "text-gray-400"}`}>
                                {d}
                            </div>
                        ))}
                    </div>

                    {/* Square date grid */}
                    <div className="grid grid-cols-7 border-collapse">
                        {grid.map((day, i) => {
                            /* Empty cell */
                            if (!day) return (
                                <div key={`e-${i}`}
                                    className="aspect-square border-b border-r border-gray-100 bg-gray-50/50" />
                            )

                            const k = dateKey(day)
                            const dayEvs = byDate[k] ?? []
                            const tod = isToday(day)
                            const sel = isSel(day)
                            const weekend = i % 7 >= 5

                            return (
                                <div
                                    key={k}
                                    onClick={() => setSelectedDate(sel ? null : k)}
                                    className={`aspect-square border-b border-r border-gray-100 cursor-pointer flex flex-col p-2 transition-colors select-none
                                        ${sel ? "bg-blue-50 ring-inset ring-2 ring-blue-400" : ""}
                                        ${!sel && weekend ? "bg-red-50/20" : ""}
                                        ${!sel ? "hover:bg-gray-50" : ""}
                                    `}
                                >
                                    {/* Date number */}
                                    <span className={`
                                        self-start flex items-center justify-center w-7 h-7 rounded-full text-sm font-medium
                                        ${tod ? "bg-blue-600 text-white font-bold" : sel ? "text-blue-700" : weekend ? "text-rose-500" : "text-gray-700"}
                                    `}>
                                        {day}
                                    </span>

                                    {/* Event pills — up to 2 */}
                                    <div className="mt-1 flex flex-col gap-0.5 overflow-hidden min-h-0">
                                        {dayEvs.slice(0, 2).map((ev, idx) => {
                                            const s = TYPE_STYLE[ev.event_type] ?? TYPE_STYLE.OTHER
                                            return (
                                                <div key={idx}
                                                    className={`text-xs px-1.5 py-px rounded font-medium truncate leading-snug ${s.pill}`}>
                                                    {ev.title}
                                                </div>
                                            )
                                        })}
                                        {dayEvs.length > 2 && (
                                            <p className="text-xs text-gray-400 pl-1">+{dayEvs.length - 2}</p>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    {/* Legend */}
                    <div className="flex items-center gap-5 px-5 py-3 border-t border-gray-100">
                        {Object.entries(TYPE_STYLE).map(([type, s]) => (
                            <div key={type} className="flex items-center gap-1.5">
                                <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                                <span className="text-xs text-gray-500">{type.charAt(0) + type.slice(1).toLowerCase()}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ════════ EVENTS PANEL ════════ */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">

                    {/* Panel header */}
                    <div className="px-5 py-4 border-b border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-base font-semibold text-gray-800">
                                    {selectedDate
                                        ? new Date(selectedDate + "T00:00:00").toLocaleDateString("en-IN",
                                            { weekday: "long", day: "numeric", month: "long" })
                                        : "Upcoming Events"}
                                </p>
                                <p className="text-xs text-gray-400 mt-0.5">
                                    {loading ? "Loading…" : `${panelEvents.length} event${panelEvents.length !== 1 ? "s" : ""}`}
                                </p>
                            </div>
                            {selectedDate && (
                                <button onClick={() => setSelectedDate(null)}
                                    className="text-xs text-gray-400 hover:text-gray-600 transition font-medium">
                                    ← Back
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Event list */}
                    <div className="overflow-y-auto max-h-[600px]">
                        {loading ? (
                            <div className="flex items-center justify-center h-40 text-gray-300 text-sm">Loading...</div>
                        ) : panelEvents.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-48 gap-3 text-gray-300">
                                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <p className="text-sm text-center px-6">
                                    {selectedDate ? "No events on this day" : "No upcoming events. Click New Event to schedule one."}
                                </p>
                            </div>
                        ) : (
                            <div>
                                {panelEvents.map((ev, i) => {
                                    const s = TYPE_STYLE[ev.event_type] ?? TYPE_STYLE.OTHER
                                    const thisDate = ev.start_time.split("T")[0]
                                    const prevDate = i > 0 ? panelEvents[i - 1].start_time.split("T")[0] : null
                                    const showHeader = !selectedDate && thisDate !== prevDate
                                    return (
                                        <div key={ev.id}>
                                            {showHeader && (
                                                <div className="px-5 pt-4 pb-1.5">
                                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                                                        {fmtDay(thisDate)}
                                                    </p>
                                                </div>
                                            )}
                                            <div className="group flex items-start gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                                                <div className={`mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${s.dot}`} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-gray-800 truncate">{ev.title}</p>
                                                    <p className="text-xs text-gray-400 mt-0.5">
                                                        {fmtTime(ev.start_time)} – {fmtTime(ev.end_time)}
                                                    </p>
                                                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.pill}`}>
                                                            {ev.event_type_display}
                                                        </span>
                                                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                                                            {ev.target_audience_display}
                                                        </span>
                                                    </div>
                                                    {ev.description && (
                                                        <p className="text-xs text-gray-400 mt-1 line-clamp-2">{ev.description}</p>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => handleDelete(ev.id)}
                                                    className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-sm mt-0.5 flex-shrink-0 transition"
                                                    title="Delete event"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Modal ── */}
            {modalOpen && (
                <Modal onClose={() => setModalOpen(false)} title="New Event">
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
                            <input type="text" required placeholder="Event name"
                                value={form.title}
                                onChange={e => setForm({ ...form, title: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Start <span className="text-red-500">*</span></label>
                                <input type="datetime-local" required
                                    value={form.start_time}
                                    onChange={e => setForm({ ...form, start_time: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">End <span className="text-red-500">*</span></label>
                                <input type="datetime-local" required
                                    value={form.end_time}
                                    onChange={e => setForm({ ...form, end_time: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={form.event_type}
                                    onChange={e => setForm({ ...form, event_type: e.target.value as "HOLIDAY" | "EXAM" | "EXTRA" | "OTHER" })}>
                                    <option value="HOLIDAY">Holiday</option>
                                    <option value="EXAM">Exam</option>
                                    <option value="EXTRA">Extracurricular</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Audience</label>
                                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={form.target_audience}
                                    onChange={e => setForm({ ...form, target_audience: e.target.value as "ALL" | "STAFF" | "STUDENT" | "PARENT" })}>
                                    <option value="ALL">All</option>
                                    <option value="STAFF">Staff</option>
                                    <option value="STUDENT">Students</option>
                                    <option value="PARENT">Parents</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea rows={3} placeholder="Optional details…"
                                value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div className="flex justify-end gap-2 pt-1 border-t border-gray-100">
                            <button type="button" onClick={() => setModalOpen(false)}
                                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition font-medium">
                                Cancel
                            </button>
                            <button type="submit"
                                className="px-5 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold shadow-sm">
                                Save Event
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    )
}
