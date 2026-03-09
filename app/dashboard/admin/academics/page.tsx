"use client"

import { useEffect, useState } from "react"
import {
    fetchClassrooms, fetchSubjects, fetchExams,
    Classroom, Subject, Exam, PaginatedResponse,
} from "@/lib/services"
import AddClassroomForm from "@/app/dashboard/components/AddClassroomForm"
import AddExamForm from "@/app/dashboard/components/AddExamForm"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

type Tab = "classrooms" | "subjects" | "exams"

export default function AcademicsPage() {
    const searchParams = useSearchParams()
    const initialTab = (searchParams.get("tab") as Tab) || "classrooms"

    const [tab, setTab] = useState<Tab>(initialTab)
    const [showForm, setShowForm] = useState(false)

    const [classData, setClassData] = useState<PaginatedResponse<Classroom> | null>(null)
    const [subjectData, setSubjectData] = useState<PaginatedResponse<Subject> | null>(null)
    const [examData, setExamData] = useState<PaginatedResponse<Exam> | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    // Filters
    const [search, setSearch] = useState("")

    function loadData() {
        setLoading(true)
        setError("")
        const filters = { search }

        if (tab === "classrooms") {
            fetchClassrooms(1, 100, filters)
                .then(setClassData)
                .catch(() => setError("Failed to load classrooms."))
                .finally(() => setLoading(false))
        } else if (tab === "subjects") {
            fetchSubjects(1, 100, filters)
                .then(setSubjectData)
                .catch(() => setError("Failed to load subjects."))
                .finally(() => setLoading(false))
        } else {
            fetchExams(1, 100, filters)
                .then(setExamData)
                .catch(() => setError("Failed to load exams."))
                .finally(() => setLoading(false))
        }
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            loadData()
        }, 500)
        return () => clearTimeout(timer)
    }, [search, tab])

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Academics</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage classrooms, sections, and curriculum</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm">
                    {tab === "classrooms" ? "+ Add Class" : tab === "subjects" ? "+ Add Subject" : "+ Add Exam"}
                </button>
            </div>

            {/* Tab & Search Bar */}
            <div className="bg-white rounded-xl shadow-sm border p-2 mb-6 flex flex-col md:flex-row gap-4 items-center">
                <div className="flex bg-gray-100 p-1 rounded-lg w-full md:w-auto">
                    {(["classrooms", "subjects", "exams"] as Tab[]).map((t) => (
                        <button
                            key={t}
                            onClick={() => { setTab(t); setSearch("") }}
                            className={`px-6 py-2 text-xs font-black uppercase tracking-widest rounded-md transition-all ${tab === t
                                ? "bg-white text-blue-600 shadow-sm"
                                : "text-gray-500 hover:text-gray-700"
                                }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                <div className="relative flex-1 w-full">
                    <span className="absolute left-3 top-2 text-gray-400">🔍</span>
                    <input
                        type="text"
                        placeholder={`Search ${tab}...`}
                        className="w-full pl-10 pr-4 py-2 border-transparent focus:ring-0 text-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {showForm && tab === "classrooms" && (
                <AddClassroomForm
                    onClose={() => setShowForm(false)}
                    onSuccess={() => { setShowForm(false); loadData() }}
                />
            )}

            {showForm && tab === "exams" && (
                <AddExamForm
                    onClose={() => setShowForm(false)}
                    onSuccess={() => { setShowForm(false); loadData() }}
                />
            )}

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 text-sm border border-red-100 italic">
                    {error}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                {/* Classrooms Table */}
                {tab === "classrooms" && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Class Name</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Grade</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Section</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">ID</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr><td colSpan={4} className="text-center py-10 text-gray-400 animate-pulse font-medium">Loading classrooms...</td></tr>
                                ) : classData?.results.length === 0 ? (
                                    <tr><td colSpan={4} className="text-center py-10 text-gray-400 italic">No classrooms found matching search.</td></tr>
                                ) : (
                                    classData?.results.map((c) => (
                                        <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-900">{c.name}</td>
                                            <td className="px-6 py-4 text-gray-600">{c.grade || "Primary"}</td>
                                            <td className="px-6 py-4 font-medium"><span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded uppercase">{c.section || "A"}</span></td>
                                            <td className="px-6 py-4 text-right text-gray-300 font-mono text-xs">#{c.id}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Subjects Table */}
                {tab === "subjects" && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Subject Name</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Subject Code</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">ID</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr><td colSpan={3} className="text-center py-10 text-gray-400 animate-pulse font-medium">Loading subjects...</td></tr>
                                ) : subjectData?.results.length === 0 ? (
                                    <tr><td colSpan={3} className="text-center py-10 text-gray-400 italic">No subjects found matching search.</td></tr>
                                ) : (
                                    subjectData?.results.map((s) => (
                                        <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-900">{s.name}</td>
                                            <td className="px-6 py-4"><span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded text-gray-600 font-bold">{s.code || "SUB-00"}</span></td>
                                            <td className="px-6 py-4 text-right text-gray-300 font-mono text-xs">#{s.id}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Exams Table */}
                {tab === "exams" && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Exam Name</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Start Date</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">End Date</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr><td colSpan={4} className="text-center py-10 text-gray-400 animate-pulse font-medium">Loading exams...</td></tr>
                                ) : examData?.results.length === 0 ? (
                                    <tr><td colSpan={4} className="text-center py-10 text-gray-400 italic">No exams found matching search.</td></tr>
                                ) : (
                                    examData?.results.map((e) => (
                                        <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-900">{e.name}</td>
                                            <td className="px-6 py-4 text-gray-600">{e.start_date}</td>
                                            <td className="px-6 py-4 text-gray-600">{e.end_date}</td>
                                            <td className="px-6 py-4 text-right">
                                                <Link
                                                    href={`/dashboard/admin/academics/exams/${e.id}/results`}
                                                    className="text-blue-600 hover:text-blue-800 font-bold text-xs uppercase tracking-tight"
                                                >
                                                    Enter Marks →
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}
