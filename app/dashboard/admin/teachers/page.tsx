"use client"

import { useEffect, useState } from "react"
import { fetchTeachers, Teacher, PaginatedResponse } from "@/lib/services"
import AddTeacherForm from "@/app/dashboard/components/AddTeacherForm"
import Link from "next/link"

export default function TeachersListPage() {
    const [data, setData] = useState<PaginatedResponse<Teacher> | null>(null)
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [showForm, setShowForm] = useState(false)

    // Filters
    const [search, setSearch] = useState("")
    const [selectedStatus, setSelectedStatus] = useState("")

    const PAGE_SIZE = 20

    function loadTeachers() {
        setLoading(true)
        const filters = {
            search,
            is_active: selectedStatus === "active" ? true : selectedStatus === "inactive" ? false : ""
        }
        fetchTeachers(page, PAGE_SIZE, filters)
            .then(setData)
            .catch(() => setError("Failed to load teachers."))
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1)
            loadTeachers()
        }, 500)
        return () => clearTimeout(timer)
    }, [search, selectedStatus])

    useEffect(() => {
        loadTeachers()
    }, [page])

    const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 1

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Teachers</h1>
                    {data && (
                        <p className="text-sm text-gray-500 mt-1">{data.count} total staff members</p>
                    )}
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm">
                    + Add Teacher
                </button>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border mb-6 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <span className="absolute left-3 top-2.5 text-gray-400 text-lg">🔍</span>
                    <input
                        type="text"
                        placeholder="Search name, email or employee ID..."
                        className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white min-w-[150px]"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>

            {showForm && (
                <AddTeacherForm
                    onClose={() => setShowForm(false)}
                    onSuccess={() => { setPage(1); loadTeachers() }}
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
                                <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Staff Name</th>
                                <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Specialization</th>
                                <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Email/Phone</th>
                                <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-gray-400 animate-pulse font-medium">Fetching records...</td>
                                </tr>
                            ) : data?.results.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-gray-400 italic">No matching results.</td>
                                </tr>
                            ) : (
                                data?.results.map((t) => (
                                    <tr key={t.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <Link
                                                href={`/dashboard/admin/teachers/${t.id}`}
                                                className="font-bold text-blue-600 hover:text-blue-800 transition-colors"
                                            >
                                                {t.full_name || `${t.first_name} ${t.last_name}`}
                                            </Link>
                                            <p className="text-[10px] text-gray-400 font-mono mt-0.5 uppercase tracking-tighter">ID: {t.employee_id}</p>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-medium">{t.subject_specialization || "General"}</td>
                                        <td className="px-6 py-4">
                                            <p className="text-gray-700 font-medium">{t.email}</p>
                                            <p className="text-xs text-gray-400">{t.phone_number}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${t.is_active
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-600"
                                                    }`}
                                            >
                                                {t.is_active ? "Active" : "Inactive"}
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
