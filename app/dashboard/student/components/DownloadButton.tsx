"use client"

import { downloadReportCard } from "@/lib/services"
import { useState } from "react"

interface DownloadButtonProps {
    studentId: number
}

export default function DownloadReportCardButton({ studentId }: DownloadButtonProps) {
    const [loading, setLoading] = useState(false)

    async function handleDownload() {
        setLoading(true)
        try {
            await downloadReportCard(studentId)
        } catch (err: any) {
            alert(err.message || "Failed to download report card")
        } finally {
            setLoading(false)
        }
    }

    return (
        <button
            onClick={handleDownload}
            disabled={loading}
            className="w-full mt-6 py-2 rounded-xl text-blue-600 font-bold text-xs bg-blue-50 hover:bg-blue-100 transition-colors disabled:opacity-50"
        >
            {loading ? "Downloading..." : "View Report Card →"}
        </button>
    )
}
