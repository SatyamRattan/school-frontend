"use client"

import { useEffect, useState } from "react"
import {
    fetchStudents,
    fetchClassrooms,
    Student,
    Classroom,
    PaginatedResponse
} from "@/lib/services"
import AddStudentForm from "@/app/dashboard/components/AddStudentForm"
import Link from "next/link"

export default function StudentsListPage() {
    const [data, setData] = useState<PaginatedResponse<Student> | null>(null)
    const [classrooms, setClassrooms] = useState<Classroom[]>([])
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [showForm, setShowForm] = useState(false)

    // Filters
    const [search, setSearch] = useState("")
    const [selectedClassroom, setSelectedClassroom] = useState("")
    const [selectedStatus, setSelectedStatus] = useState("")

    const PAGE_SIZE = 20

    function loadStudents() {
        setLoading(true)
        const filters = {
            search,
            classroom: selectedClassroom,
            is_active: selectedStatus === "active" ? true : selectedStatus === "inactive" ? false : ""
        }
        fetchStudents(page, PAGE_SIZE, filters)
            .then(setData)
            .catch(() => setError("Failed to load students."))
            .finally(() => setLoading(false))
    }

    // Load classrooms once for the filter
    useEffect(() => {
        fetchClassrooms(1, 100)
            .then(res => setClassrooms(res.results))
            .catch(console.error)
    }, [])

    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1)
            loadStudents()
        }, 500) // Debounce search
        return () => clearTimeout(timer)
    }, [search, selectedClassroom, selectedStatus])

    useEffect(() => {
        loadStudents()
    }, [page])

    const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 1

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Students</h1>
                    {data && (
                        <p className="text-sm text-gray-500 mt-1">{data.count} total students</p>
                    )}
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm">
                    + Add Student
                </button>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-400 text-lg">🔍</span>
                    <input
                        type="text"
                        placeholder="Search name or adm. no..."
                        className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={selectedClassroom}
                    onChange={(e) => setSelectedClassroom(e.target.value)}
                >
                    <option value="">All Classrooms</option>
                    {classrooms.map(c => (
                        <option key={c.id} value={c.id}>{c.name} {c.section}</option>
                    ))}
                </select>
                <select
                    className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>

            {showForm && (
                <AddStudentForm
                    onClose={() => setShowForm(false)}
                    onSuccess={() => { setPage(1); loadStudents() }}
                />
            )}

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 text-sm border border-red-100 italic">
                    {error}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Admission No.</th>
                                <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Classroom</th>
                                <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-gray-400 animate-pulse font-medium">Fetching students...</td>
                                </tr>
                            ) : data?.results.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-gray-400 italic">No matching students found.</td>
                                </tr>
                            ) : (
                                data?.results.map((s) => (
                                    <tr key={s.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <Link
                                                href={`/dashboard/admin/students/${s.id}`}
                                                className="font-bold text-blue-600 hover:text-blue-800 transition-colors"
                                            >
                                                {s.full_name || `${s.first_name} ${s.last_name}`}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-mono text-xs">{s.admission_number}</td>
                                        <td className="px-6 py-4 text-gray-600 font-medium">{s.classroom_name || "Unassigned"}</td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${s.is_active
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-600"
                                                    }`}
                                            >
                                                {s.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 border-t bg-gray-50 flex items-center justify-between text-xs font-bold text-gray-500">
                        <span>Page {page} of {totalPages}</span>
                        <div className="flex gap-2">
                            <button
                                disabled={page === 1}
                                onClick={() => setPage((p) => p - 1)}
                                className="px-4 py-1.5 rounded-lg border bg-white disabled:opacity-40 hover:bg-gray-50 transition-colors shadow-sm"
                            >
                                Previous
                            </button>
                            <button
                                disabled={page === totalPages}
                                onClick={() => setPage((p) => p + 1)}
                                className="px-4 py-1.5 rounded-lg border bg-white disabled:opacity-40 hover:bg-gray-50 transition-colors shadow-sm"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
