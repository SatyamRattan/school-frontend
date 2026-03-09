"use client"

import { useState, useEffect } from "react"
import { fetchTeacherPerformance, TeacherPerformance } from "@/lib/services"
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line
} from "recharts"
import {
    TrendingUp,
    Users,
    CheckCircle,
    Zap,
    ArrowUpRight,
    ArrowDownRight
} from "lucide-react"

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444']

export default function TeacherAnalyticsPage() {
    const [data, setData] = useState<TeacherPerformance | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadPerformance()
    }, [])

    async function loadPerformance() {
        try {
            const perf = await fetchTeacherPerformance()
            setData(perf)
        } catch (error) {
            console.error("Failed to load performance analytics", error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <div className="p-12 text-center text-gray-500 animate-pulse">Analyzing performance data...</div>
    if (!data) return <div className="p-12 text-center text-red-500">Failed to load analytics.</div>

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-center bg-indigo-900 text-white p-8 rounded-[2rem] relative overflow-hidden shadow-xl">
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold">Academic Performance Insight</h1>
                    <p className="text-indigo-100 mt-2">Real-time tracking of your educational impact across classes.</p>
                </div>
                <div className="relative z-10 flex gap-8 pr-8">
                    <div className="text-center">
                        <div className="text-4xl font-black">{data.overview.average_score}%</div>
                        <div className="text-xs font-bold uppercase tracking-widest text-indigo-300 mt-1">Class Avg</div>
                    </div>
                    <div className="text-center border-l border-indigo-700 pl-8">
                        <div className="text-4xl font-black">{data.overview.pass_percentage}%</div>
                        <div className="text-xs font-bold uppercase tracking-widest text-indigo-300 mt-1">Pass Rate</div>
                    </div>
                </div>
                {/* Decorative blobs */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-800 rounded-full blur-3xl opacity-50 -mr-32 -mt-32"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-800 rounded-full blur-3xl opacity-50 -ml-32 -mb-32"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Grade Distribution */}
                <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <Zap className="text-indigo-600" size={20} />
                            Grade Distribution
                        </h2>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Global Snapshot</span>
                    </div>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.distribution.labels.map((label, i) => ({ label, value: data.distribution.data[i] }))}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                <Tooltip cursor={{ fill: '#f9fafb' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                                    {data.distribution.labels.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Class Performance Benchmarking */}
                <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <TrendingUp className="text-indigo-600" size={20} />
                            Class Benchmarking
                        </h2>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Section Comparison</span>
                    </div>
                    <div className="space-y-4">
                        {data.trends.map((trend, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl group hover:bg-indigo-50 transition-colors">
                                <div className="space-y-1">
                                    <div className="font-bold text-gray-900">{trend.classroom}</div>
                                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-widest">{trend.subject}</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-right">
                                        <div className="text-xl font-black text-gray-900">{trend.average}%</div>
                                        <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                                            <ArrowUpRight size={10} /> +2.4% vs last exam
                                        </div>
                                    </div>
                                    <div className="w-1.5 h-10 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                            className="bg-indigo-600 rounded-full transition-all duration-1000"
                                            style={{ height: `${trend.average}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
