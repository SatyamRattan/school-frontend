"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { fetchSchools, School, PaginatedResponse, deleteSchool } from "@/lib/services"
import { setActiveSchoolId } from "@/lib/auth"

export default function PlatformDashboard() {
    const [schools, setSchools] = useState<School[]>([])
    const [loading, setLoading] = useState(true)
    const [deletingId, setDeletingId] = useState<number | null>(null)
    const [error, setError] = useState("")
    const router = useRouter()

    useEffect(() => {
        loadSchools()
    }, [])

    function loadSchools() {
        setLoading(true)
        fetchSchools()
            .then((data) => setSchools(data.results))
            .catch(() => setError("Failed to load schools. Make sure you are a Platform Admin."))
            .finally(() => setLoading(false))
    }

    function handleManage(schoolId: number) {
        setActiveSchoolId(schoolId)
        router.push("/dashboard/admin")
    }

    async function handleDelete(school: School) {
        if (!confirm(`Are you sure you want to remove "${school.name}"? This will delete all associated data.`)) {
            return
        }

        setDeletingId(school.id)
        try {
            await deleteSchool(school.id)
            setSchools(prev => prev.filter(s => s.id !== school.id))
        } catch (err: any) {
            alert(err.message || "Failed to delete school")
        } finally {
            setDeletingId(null)
        }
    }

    if (loading && schools.length === 0) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">System Oversight</h1>
                    <p className="text-gray-500 mt-2 font-medium">Select a school to manage its operations</p>
                </div>
                <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest">
                    Platform Admin
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 mb-8 flex items-center gap-3">
                    <span className="text-lg">⚠️</span>
                    <p className="font-medium text-sm">{error}</p>
                </div>
            )}

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400">School Details</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400">System Code</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400">Security</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {schools.map((school) => (
                                <tr key={school.id} className="hover:bg-blue-50/30 transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl font-black shadow-lg shadow-blue-100 group-hover:scale-110 transition-transform">
                                                {school.name.charAt(0)}
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-bold text-gray-900 leading-none mb-1">{school.name}</h3>
                                                <p className="text-xs text-gray-400 font-medium">Established: {new Date(school.created_at).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                                            {school.code}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2">
                                            <div className={`h-1.5 w-1.5 rounded-full ${school.is_active ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
                                            <span className={`text-[10px] font-black uppercase tracking-widest ${school.is_active ? "text-green-600" : "text-gray-400"
                                                }`}>
                                                {school.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex -space-x-2">
                                            {[1, 2, 3].map(i => (
                                                <div key={i} className="h-5 w-5 rounded-full border-2 border-white bg-gray-200" />
                                            ))}
                                            <div className="h-5 w-5 rounded-full border-2 border-white bg-blue-600 flex items-center justify-center text-[8px] text-white font-bold">+</div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => handleManage(school.id)}
                                                className="inline-flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-xl font-bold text-[10px] hover:bg-blue-600 transition-all active:scale-95"
                                            >
                                                Manage
                                                <span className="text-xs">→</span>
                                            </button>
                                            <button
                                                onClick={() => handleDelete(school)}
                                                disabled={deletingId === school.id}
                                                className="inline-flex items-center gap-2 bg-white text-red-600 border border-red-100 px-4 py-2 rounded-xl font-bold text-[10px] hover:bg-red-50 transition-all active:scale-95 disabled:opacity-50"
                                            >
                                                {deletingId === school.id ? "..." : "Remove"}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {schools.length === 0 && !loading && !error && (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    <p className="text-gray-400 font-medium">No schools found in the system.</p>
                </div>
            )}
        </div>
    )
}
