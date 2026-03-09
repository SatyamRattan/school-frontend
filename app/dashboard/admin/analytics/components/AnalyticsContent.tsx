"use client"

import { AnalyticsData, StudentRisk } from "@/lib/services"
import {
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart
} from "recharts"
import StudentRiskAlerts from "./StudentRiskAlerts"

interface AnalyticsContentProps {
    data: AnalyticsData
    risks: StudentRisk[]
}

export default function AnalyticsContent({ data, risks }: AnalyticsContentProps) {
    // Transform chart data for Recharts
    const chartData = data.charts.attendance.labels.map((label, index) => ({
        date: label,
        attendance: data.charts.attendance.data[index]
    }))

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-10">
            {/* AI Risk Prediction Layer */}
            <StudentRiskAlerts risks={risks} />

            {/* Core Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group">
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-50 rounded-full group-hover:scale-150 transition-transform duration-500 z-0"></div>
                    <div className="relative z-10">
                        <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Total Students</p>
                        <p className="text-4xl font-black text-blue-600">{data.counts.students}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group">
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-indigo-50 rounded-full group-hover:scale-150 transition-transform duration-500 z-0"></div>
                    <div className="relative z-10">
                        <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Total Faculty</p>
                        <p className="text-4xl font-black text-indigo-600">{data.counts.teachers}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group">
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-green-50 rounded-full group-hover:scale-150 transition-transform duration-500 z-0"></div>
                    <div className="relative z-10">
                        <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Monthly Revenue</p>
                        <p className="text-3xl font-black text-green-600">₹{data.finance.monthly_revenue.toLocaleString('en-IN')}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group bg-gradient-to-tr from-gray-900 to-gray-800">
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/5 rounded-full group-hover:scale-150 transition-transform duration-500 z-0"></div>
                    <div className="relative z-10">
                        <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Total Collections</p>
                        <p className="text-3xl font-black text-white">₹{data.finance.total_revenue.toLocaleString('en-IN')}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Main Trend Chart */}
                <div className="xl:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-gray-900">7-Day Attendance Trend</h2>
                        <p className="text-xs text-gray-500 font-medium">Combined student and staff presence recorded physically.</p>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorAtt" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="date"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                                    dx={-10}
                                    domain={[0, 100]}
                                    tickFormatter={(val) => `${val}%`}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    itemStyle={{ color: '#2563eb', fontWeight: 'bold' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="attendance"
                                    stroke="#2563eb"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorAtt)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Activity Feed */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Recent Transactions</h2>
                            <p className="text-xs text-gray-500 font-medium">Latest fee payments</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {data.activity.recent_payments.length === 0 ? (
                            <div className="text-center py-10 text-gray-400 italic text-sm">No recent transactions.</div>
                        ) : (
                            data.activity.recent_payments.map((payment, i) => (
                                <div key={i} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 font-bold">
                                            ₹
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 text-sm">{payment.student}</p>
                                            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">{payment.type}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-black text-gray-900">₹{parseFloat(payment.amount).toLocaleString('en-IN')}</p>
                                        <p className="text-[10px] text-gray-400 font-mono mt-0.5">{payment.date}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
