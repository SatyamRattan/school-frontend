"use client"

import { useState } from "react"
import Modal from "./Modal"
import { createClassroom, CreateClassroomPayload } from "@/lib/services"

interface Props {
    onClose: () => void
    onSuccess: () => void
}

export default function AddClassroomForm({ onClose, onSuccess }: Props) {
    const [form, setForm] = useState<CreateClassroomPayload>({
        name: "",
        section: "",
        class_teacher: null,
    })
    const [teacherInput, setTeacherInput] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            await createClassroom({
                ...form,
                class_teacher: teacherInput ? parseInt(teacherInput) : null,
            })
            onSuccess()
            onClose()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to create classroom.")
        } finally {
            setLoading(false)
        }
    }

    const inputCls = "w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
    const labelCls = "block text-xs font-medium text-gray-600 mb-1"

    return (
        <Modal title="Add New Classroom" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Class Name *</label>
                        <input name="name" value={form.name} onChange={handleChange} required className={inputCls} placeholder="e.g. 10th, 12th" />
                    </div>
                    <div>
                        <label className={labelCls}>Section *</label>
                        <input name="section" value={form.section} onChange={handleChange} required className={inputCls} placeholder="e.g. A, B" />
                    </div>
                </div>

                <div>
                    <label className={labelCls}>Class Teacher ID <span className="text-gray-400 font-normal">(optional — numeric ID)</span></label>
                    <input
                        type="number"
                        value={teacherInput}
                        onChange={(e) => setTeacherInput(e.target.value)}
                        className={inputCls}
                        placeholder="e.g. 3"
                    />
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <div className="flex gap-3 pt-2">
                    <button type="button" onClick={onClose} className="flex-1 border border-gray-300 text-gray-700 py-2 rounded text-sm hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-60 transition-colors">
                        {loading ? "Saving..." : "Add Classroom"}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
