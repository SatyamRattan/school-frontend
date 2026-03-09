"use client"

import { useEffect, useState } from "react"
import { apiFetch } from "@/lib/api"
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts"

interface AnalyticsData {
    summary: {
        total_collected: number
        total_due: number
        collection_rate: number
    }
    monthly_revenue: { month: string; total: number }[]
    by_fee_type: { fee_structure__fee_type__name: string; total: number; count: number }[]
    active_fines: { total: number | null; count: number }
    top_defaulters: { student: string; admission_number: string; outstanding: number }[]
}

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

export default function FinanceAnalyticsPage() {
    const [data, setData] = useState<AnalyticsData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        apiFetch<AnalyticsData>('/api/finance/revenue/analytics/')
            .then(setData)
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <div className="p-12 text-center text-gray-400 animate-pulse">Loading financial data...</div>
    if (!data) return <div className="p-12 text-center text-red-500">Failed to load analytics.</div>

    const pieData = data.by_fee_type.map(t => ({
        name: t.fee_structure__fee_type__name,
        value: Number(t.total)
    }))

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            {/* Header Banner */}
            <div className="bg-gradient-to-br from-emerald-900 to-teal-800 text-white p-8 rounded-[2rem] relative overflow-hidden shadow-xl">
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold">Revenue Analytics</h1>
                    <p className="text-emerald-200 mt-1">Real-time financial intelligence for school administration.</p>
                </div>
                <div className="absolute top-0 right-0 w-72 h-72 bg-teal-800 rounded-full blur-3xl opacity-40 -mr-24 -mt-24" />
            </div>

            {/* Summary KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Collected', value: `₹${Number(data.summary.total_collected).toLocaleString('en-IN')}`, sub: 'All time', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
                    { label: 'Total Due', value: `₹${Number(data.summary.total_due).toLocaleString('en-IN')}`, sub: 'Across all fee structures', color: 'bg-blue-50 border-blue-200 text-blue-700' },
                    { label: 'Collection Rate', value: `${data.summary.collection_rate}%`, sub: 'vs total due', color: data.summary.collection_rate >= 80 ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-amber-50 border-amber-200 text-amber-700' },
                    { label: 'Active Late Fines', value: `₹${Number(data.active_fines.total || 0).toLocaleString('en-IN')}`, sub: `${data.active_fines.count || 0} pending fines`, color: 'bg-red-50 border-red-200 text-red-600' },
                ].map((card, i) => (
                    <div key={i} className={`border-2 rounded-[1.5rem] p-6 ${card.color}`}>
                        <p className="text-xs font-black uppercase tracking-widest opacity-60">{card.label}</p>
                        <p className="text-3xl font-black mt-2">{card.value}</p>
                        <p className="text-xs opacity-70 mt-1">{card.sub}</p>
                    </div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Monthly Revenue Bar Chart */}
                <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Monthly Revenue</h2>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.monthly_revenue}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} />
                                <Tooltip
                                    formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']}
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="total" radius={[8, 8, 0, 0]} fill="#10B981" barSize={36} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Fee Type Pie Chart */}
                <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Revenue by Fee Type</h2>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => percent !== undefined ? `${name} ${(percent * 100).toFixed(0)}%` : name} labelLine={false} dataKey="value">
                                    {pieData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Amount']} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Top Defaulters Table */}
            {data.top_defaulters.length > 0 && (
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900">Top Fee Defaulters</h2>
                        <span className="text-xs font-bold text-red-500 bg-red-50 px-3 py-1 rounded-full uppercase tracking-wider">Action Required</span>
                    </div>
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-400 text-xs font-bold uppercase tracking-widest">
                            <tr>
                                <th className="px-8 py-4">Student</th>
                                <th className="px-8 py-4">Admission No</th>
                                <th className="px-8 py-4 text-right">Outstanding</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {data.top_defaulters.map((d, i) => (
                                <tr key={i} className="hover:bg-red-50/30 transition-colors">
                                    <td className="px-8 py-5 font-semibold text-gray-900">{d.student}</td>
                                    <td className="px-8 py-5 text-gray-500">{d.admission_number}</td>
                                    <td className="px-8 py-5 text-right font-black text-red-600 text-lg">
                                        ₹{d.outstanding.toLocaleString('en-IN')}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}
