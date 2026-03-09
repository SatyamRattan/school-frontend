"use client"

import { useEffect, useState } from "react"
import { fetchTransportRoutes, TransportRoute } from "@/lib/services"
import AddRouteForm from "../../components/AddRouteForm"

export default function TransportDashboardPage() {
    const [routes, setRoutes] = useState<TransportRoute[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [showForm, setShowForm] = useState(false)
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [searchQuery, setSearchQuery] = useState("")

    useEffect(() => {
        loadRoutes()
    }, [page, searchQuery])

    async function loadRoutes() {
        setLoading(true)
        try {
            const data = await fetchTransportRoutes(page, 20, { search: searchQuery })
            setRoutes(data.results)
            setTotalPages(Math.ceil(data.count / 20))
            setError("")
        } catch (err) {
            setError("Failed to fetch transport routes.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-7xl mx-auto pb-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Transport Management</h1>
                    <p className="text-gray-500 font-medium italic mt-1 text-sm">Manage bus routes, drivers, and fleet allocations</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-yellow-500 hover:text-gray-900 transition-all shadow-lg shadow-gray-200 active:scale-95 flex items-center gap-2"
                >
                    <span>🚌</span> Add New Route
                </button>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <span className="absolute left-4 top-2.5 text-gray-400">🔍</span>
                    <input
                        type="text"
                        placeholder="Search by route area, driver name, or vehicle number..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value)
                            setPage(1)
                        }}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 outline-none transition-all font-medium text-sm"
                    />
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm border border-red-100 font-medium tracking-tight">
                    ⚠️ {error}
                </div>
            )}

            {showForm && (
                <AddRouteForm
                    onClose={() => setShowForm(false)}
                    onSuccess={() => { setShowForm(false); setPage(1); loadRoutes(); }}
                />
            )}

            {/* Routes Grid */}
            {loading ? (
                <div className="text-center py-20 text-gray-400 animate-pulse font-black uppercase tracking-widest text-xs">Locating Fleet...</div>
            ) : routes.length === 0 ? (
                <div className="bg-white rounded-3xl p-20 text-center border-2 border-dashed border-gray-100">
                    <span className="text-6xl mb-6 block opacity-50 text-yellow-500">🚌</span>
                    <h3 className="text-xl font-bold text-gray-800">No active routes</h3>
                    <p className="text-gray-500 mt-2 text-sm">Create a new transport route to start managing the school fleet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {routes.map(item => (
                        <div key={item.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow group flex flex-col sm:flex-row gap-6 items-start sm:items-center relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-50 rounded-bl-full -mr-4 -mt-4 opacity-50 group-hover:scale-110 transition-transform"></div>

                            <div className="w-16 h-16 shrink-0 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center text-3xl z-10">
                                🚌
                            </div>

                            <div className="flex-1 min-w-0 z-10 w-full">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="font-black text-gray-900 text-lg sm:text-xl truncate group-hover:text-yellow-600 transition-colors">{item.route_name}</h3>
                                    <span className="bg-gray-100 text-gray-600 font-mono text-[10px] font-bold px-2 py-1 rounded">Route #{item.id}</span>
                                </div>
                                <p className="text-sm font-bold text-gray-500 mb-4 bg-gray-50 inline-block px-3 py-1 rounded-full uppercase tracking-widest">{item.vehicle_number}</p>

                                <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 pt-4 border-t border-gray-50">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Assigned Driver</p>
                                        <p className="font-bold text-gray-800">{item.driver_name}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Contact</p>
                                        <p className="font-bold text-blue-600">{item.driver_phone}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center mt-10 gap-2">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(p => p - 1)}
                        className="px-4 py-2 border rounded-xl text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                        Previous
                    </button>
                    <span className="px-4 py-2 text-sm font-medium text-gray-500">
                        Page {page} of {totalPages}
                    </span>
                    <button
                        disabled={page === totalPages}
                        onClick={() => setPage(p => p + 1)}
                        className="px-4 py-2 border rounded-xl text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    )
}
