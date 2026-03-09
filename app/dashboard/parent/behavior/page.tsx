"use client"

import { useState, useEffect } from "react"
import { fetchMyChildren, fetchParentBehavior, BehaviorReport, Student } from "@/lib/services"

const TYPE_CONFIG: Record<string, { color: string; label: string; icon: string }> = {
    GOOD: { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Commendation', icon: '🌟' },
    BAD: { color: 'bg-red-50 text-red-700 border-red-200', label: 'Incident', icon: '⚠️' },
    NEUTRAL: { color: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Note', icon: '📋' },
}

export default function BehaviorPage() {
    const [children, setChildren] = useState<Student[]>([])
    const [reports, setReports] = useState<BehaviorReport[]>([])
    const [selectedChild, setSelectedChild] = useState<number | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchMyChildren().then(c => {
            setChildren(c)
            if (c.length > 0) setSelectedChild(c[0].id)
        })
    }, [])

    useEffect(() => {
        if (!selectedChild) return
        setLoading(true)
        fetchParentBehavior(selectedChild)
            .then(setReports)
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [selectedChild])

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Behavior Reports</h1>
                    <p className="text-gray-500 mt-1">A complete record of teacher observations and incidents.</p>
                </div>
                {children.length > 1 && (
                    <div className="flex gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100">
                        {children.map(c => (
                            <button
                                key={c.id}
                                onClick={() => setSelectedChild(c.id)}
                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${selectedChild === c.id
                                    ? "bg-indigo-600 text-white shadow-md"
                                    : "text-gray-400 hover:bg-gray-50"
                                    }`}
                            >
                                {c.first_name}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {loading ? (
                <div className="p-12 text-center text-gray-400 animate-pulse">Loading behavior records...</div>
            ) : reports.length === 0 ? (
                <div className="p-16 text-center bg-white rounded-3xl border-2 border-dashed border-gray-100">
                    <span className="text-5xl block mb-4">📋</span>
                    <p className="text-gray-500 font-medium">No behavior reports on record. Keep it up! 🎉</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {reports.map(r => {
                        const cfg = TYPE_CONFIG[r.incident_type]
                        return (
                            <div key={r.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex gap-4 items-start hover:shadow-md transition-shadow">
                                <div className={`text-2xl w-14 h-14 flex items-center justify-center rounded-2xl border ${cfg.color} flex-shrink-0`}>
                                    {cfg.icon}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className={`text-xs font-black px-3 py-1 rounded-full border ${cfg.color}`}>
                                            {cfg.label}
                                        </span>
                                        <span className="text-xs text-gray-400">
                                            {new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </span>
                                    </div>
                                    <p className="text-gray-800 font-medium leading-relaxed">{r.comment}</p>
                                    <p className="text-xs text-gray-400 mt-2">Logged by <span className="font-bold text-gray-600">{r.teacher_name}</span></p>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
