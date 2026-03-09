"use client"

import { useState, useEffect } from "react"
import {
    fetchGradebookEntries,
    fetchMyAssignments,
    GradebookEntry,
    TeacherAssignment
} from "@/lib/services"
import {
    BookOpen,
    Plus,
    Search,
    Filter,
    MoreVertical,
    FileSpreadsheet,
    GraduationCap
} from "lucide-react"

export default function GradebookPage() {
    const [entries, setEntries] = useState<GradebookEntry[]>([])
    const [assignments, setAssignments] = useState<TeacherAssignment[]>([])
    const [loading, setLoading] = useState(true)
    const [filters, setFilters] = useState({
        classroom: "",
        subject: ""
    })

    useEffect(() => {
        loadData()
    }, [filters])

    async function loadData() {
        setLoading(true)
        try {
            const [entriesData, assignmentsData] = await Promise.all([
                fetchGradebookEntries(filters),
                fetchMyAssignments()
            ])
            setEntries(entriesData.results)
            setAssignments(assignmentsData)
        } catch (error) {
            console.error("Failed to load gradebook", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Smart Gradebook</h1>
                    <p className="text-gray-500 mt-2">Manage continuous assessments and student performance.</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-2xl hover:bg-indigo-700 transition-all shadow-sm">
                        <Plus size={18} />
                        New Entry
                    </button>
                    <a href="/dashboard/teacher/marks/upload" className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-6 py-2.5 rounded-2xl hover:bg-gray-50 transition-all shadow-sm">
                        <FileSpreadsheet size={18} />
                        Bulk Upload
                    </a>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-wrap gap-4 items-center">
                <div className="flex-1 min-w-[200px] relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search student..."
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <select
                    className="px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 min-w-[160px]"
                    value={filters.classroom}
                    onChange={(e) => setFilters({ ...filters, classroom: e.target.value })}
                >
                    <option value="">All Classes</option>
                    {Array.from(new Set(assignments.map(a => a.classroom))).map(id => (
                        <option key={id} value={id}>
                            {assignments.find(a => a.classroom === id)?.classroom_name}
                        </option>
                    ))}
                </select>
                <select
                    className="px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 min-w-[160px]"
                    value={filters.subject}
                    onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
                >
                    <option value="">All Subjects</option>
                    {Array.from(new Set(assignments.map(a => a.subject))).map(id => (
                        <option key={id} value={id}>
                            {assignments.find(a => a.subject === id)?.subject_name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Gradebook Table */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm font-medium">
                        <tr>
                            <th className="px-8 py-4">Student</th>
                            <th className="px-8 py-4">Assessment Title</th>
                            <th className="px-8 py-4">Subject</th>
                            <th className="px-8 py-4">Marks</th>
                            <th className="px-8 py-4">Date</th>
                            <th className="px-8 py-4"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-gray-700">
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="px-8 py-12 text-center text-gray-400">Loading entries...</td>
                            </tr>
                        ) : entries.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-8 py-12 text-center text-gray-400 italic">No gradebook entries found.</td>
                            </tr>
                        ) : (
                            entries.map(entry => (
                                <tr key={entry.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
                                                {entry.student_name.charAt(0)}
                                            </div>
                                            <span className="font-semibold">{entry.student_name}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 font-medium">{entry.title}</td>
                                    <td className="px-8 py-5">
                                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-semibold">
                                            {entry.subject_name}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg font-bold text-gray-900">{entry.marks_obtained}</span>
                                            <span className="text-gray-400 text-sm">/ {entry.max_marks}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-gray-500">{new Date(entry.date).toLocaleDateString()}</td>
                                    <td className="px-8 py-5 text-right">
                                        <button className="p-2 text-gray-400 hover:text-gray-600">
                                            <MoreVertical size={20} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
