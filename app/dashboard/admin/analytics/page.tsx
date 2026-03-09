export const dynamic = "force-dynamic"
import { fetchAnalytics, fetchStudentRisks } from "@/lib/services"
import AnalyticsContent from "./components/AnalyticsContent"
import { Metadata } from "next"

export const metadata: Metadata = {
    title: "Analytics | School SMS",
}

export default async function AnalyticsDashboardPage() {
    const [statsRes, riskRes] = await Promise.allSettled([
        fetchAnalytics(),
        fetchStudentRisks()
    ])

    const stats = statsRes.status === "fulfilled" ? statsRes.value : null
    const risks = riskRes.status === "fulfilled" ? riskRes.value.results : []

    if (!stats) {
        return (
            <div className="flex items-center justify-center h-64">
                <p className="text-gray-500 italic">Analytics data is currently unavailable. Please try again later.</p>
            </div>
        )
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-10">
            <header>
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">Reporting & Analytics</h1>
                <p className="text-gray-500 font-medium italic mt-1 text-sm">Real-time insights across your institution</p>
            </header>

            <AnalyticsContent data={stats} risks={risks} />
        </div>
    )
}
