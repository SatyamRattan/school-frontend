"use client"

import { StudentRisk } from "@/lib/services"
import { AlertTriangle, TrendingDown, Clock, MessageSquare, ShieldCheck, Info } from "lucide-react"

interface StudentRiskAlertsProps {
    risks: StudentRisk[]
}

export default function StudentRiskAlerts({ risks }: StudentRiskAlertsProps) {
    if (risks.length === 0) {
        return (
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-4 text-2xl">
                    <ShieldCheck />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Zero Critical Risks</h3>
                <p className="text-gray-500 max-w-xs mt-2 text-sm italic">AI diagnostics haven't flagged any students requiring immediate intervention today.</p>
            </div>
        )
    }

    const highRisks = risks.filter(r => r.level === 'HIGH' || r.level === 'CRITICAL')

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                        AI Risk Diagnostics
                        <span className="bg-red-100 text-red-600 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">Live</span>
                    </h2>
                    <p className="text-gray-500 font-medium text-sm">Predictive intervention engine powered by Amazon Bedrock</p>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold text-gray-400">
                    <div className="flex items-center gap-1.5 uppercase tracking-wider">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span> Critical
                    </div>
                    <div className="flex items-center gap-1.5 uppercase tracking-wider">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span> High
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {highRisks.map((risk) => (
                    <div
                        key={risk.id}
                        className={`p-6 rounded-3xl shadow-sm border relative overflow-hidden group transition-all hover:shadow-xl ${risk.level === 'CRITICAL' ? 'bg-red-50/50 border-red-100' : 'bg-white border-gray-100'
                            }`}
                    >
                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div>
                                <h4 className="font-black text-gray-900 text-lg">{risk.student_name}</h4>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Student #{risk.student}</p>
                            </div>
                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 group-hover:rotate-0 transition-transform ${risk.level === 'CRITICAL' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'
                                }`}>
                                <AlertTriangle size={20} />
                            </div>
                        </div>

                        <div className="space-y-4 relative z-10">
                            <div>
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-[10px] font-black text-gray-400 uppercase">Risk Probability</span>
                                    <span className="text-[10px] font-black text-gray-900">{risk.score}%</span>
                                </div>
                                <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-1000 ${risk.level === 'CRITICAL' ? 'bg-red-500' : 'bg-amber-500'
                                            }`}
                                        style={{ width: `${risk.score}%` }}
                                    ></div>
                                </div>
                            </div>

                            <div className="bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white/50 space-y-3">
                                <div className="flex gap-2">
                                    <TrendingDown size={14} className="text-red-400 shrink-0" />
                                    <div className="text-[11px] leading-relaxed text-gray-600">
                                        <p className="font-bold text-gray-900 uppercase tracking-tight text-[10px] mb-1">Primary Triggers</p>
                                        <div className="flex flex-wrap gap-1">
                                            {risk.risk_factors.map((f, i) => (
                                                <span key={i} className="bg-gray-100 px-1.5 py-0.5 rounded text-[9px] font-medium text-gray-500">{f}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <MessageSquare size={14} className="text-blue-400 shrink-0" />
                                    <div className="text-[11px] leading-relaxed text-gray-600">
                                        <p className="font-bold text-gray-900 uppercase tracking-tight text-[10px] mb-1">AI Recommendation</p>
                                        <p className="italic">{risk.ai_recommendations}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Background Decoration */}
                        <div className={`absolute -right-10 -bottom-10 w-32 h-32 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 ${risk.level === 'CRITICAL' ? 'bg-red-500/5' : 'bg-amber-500/5'
                            }`}></div>
                    </div>
                ))}
            </div>
        </div>
    )
}
