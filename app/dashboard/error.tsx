"use client"

import { useEffect } from "react"

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="bg-red-50 p-6 rounded-2xl border-2 border-red-100 max-w-md">
                <span className="text-4xl mb-4 block">⚠️</span>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Something went wrong!</h2>
                <p className="text-sm text-gray-500 mb-6">
                    {error.message || "An unexpected error occurred while loading your dashboard."}
                </p>
                <div className="flex gap-4 justify-center">
                    <button
                        onClick={() => reset()}
                        className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-colors"
                    >
                        Try again
                    </button>
                    <button
                        onClick={() => window.location.href = "/dashboard"}
                        className="px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors"
                    >
                        Go Home
                    </button>
                </div>
            </div>
        </div>
    )
}
