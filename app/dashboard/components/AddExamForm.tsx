"use client"

import { useState } from "react"
import { createExam } from "@/lib/services"
import Modal from "./Modal"

interface AddExamFormProps {
    onClose: () => void
    onSuccess: () => void
}

export default function AddExamForm({ onClose, onSuccess }: AddExamFormProps) {
    const [name, setName] = useState("")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError("")

        try {
            await createExam({
                name,
                start_date: startDate,
                end_date: endDate
            })
            onSuccess()
        } catch (err) {
            setError("Failed to create exam. Please check your data.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Modal title="Schedule New Exam" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded text-sm italic border border-red-100">
                        {error}
                    </div>
                )}

                <div>
                    <label className="block text-xs font-black uppercase text-gray-500 mb-2">Exam Name</label>
                    <input
                        type="text"
                        required
                        placeholder="e.g. Midterm Examination 2025"
                        className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-black uppercase text-gray-500 mb-2">Start Date</label>
                        <input
                            type="date"
                            required
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-black uppercase text-gray-500 mb-2">End Date</label>
                        <input
                            type="date"
                            required
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2 text-gray-500 hover:text-gray-700 font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 text-white px-8 py-2 rounded-lg font-bold shadow-sm hover:bg-blue-700 transition-all disabled:opacity-50"
                    >
                        {loading ? "Scheduling..." : "Create Exam"}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
