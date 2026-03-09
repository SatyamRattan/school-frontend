"use client"

import { useState, useEffect } from "react"
import Modal from "./Modal"
import { createStudent, CreateStudentPayload, fetchClassroomsAll, Classroom } from "@/lib/services"

interface Props {
    onClose: () => void
    onSuccess: () => void
}

export default function AddStudentForm({ onClose, onSuccess }: Props) {
    const [form, setForm] = useState<Omit<CreateStudentPayload, "parent"> & { parent: string }>({
        first_name: "",
        last_name: "",
        admission_number: "",
        date_of_birth: "",
        gender: "M",
        parent: "",
        classroom: null,
    })
    const [classrooms, setClassrooms] = useState<Classroom[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    useEffect(() => {
        fetchClassroomsAll()
            .then(setClassrooms)
            .catch(err => {
                console.error(err)
                setError("Failed to load classrooms. Please refresh.")
            })
    }, [])

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        if (e.target.name === "classroom") {
            setForm((prev) => ({ ...prev, classroom: e.target.value ? parseInt(e.target.value) : null }))
        } else {
            setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError("")
        if (!form.parent) { setError("Parent ID is required."); return }
        setLoading(true)
        try {
            await createStudent({
                ...form,
                gender: form.gender as "M" | "F" | "O",
                parent: parseInt(form.parent),
                classroom: form.classroom ?? null,
            })
            onSuccess()
            onClose()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to create student.")
        } finally {
            setLoading(false)
        }
    }

    const inputCls = "w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
    const labelCls = "block text-xs font-medium text-gray-600 mb-1"

    return (
        <Modal title="Add New Student" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>First Name *</label>
                        <input name="first_name" value={form.first_name} onChange={handleChange} required className={inputCls} placeholder="e.g. Riya" />
                    </div>
                    <div>
                        <label className={labelCls}>Last Name *</label>
                        <input name="last_name" value={form.last_name} onChange={handleChange} required className={inputCls} placeholder="e.g. Sharma" />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Admission Number *</label>
                        <input name="admission_number" value={form.admission_number} onChange={handleChange} required className={inputCls} placeholder="e.g. STU-2024-001" />
                    </div>
                    <div>
                        <label className={labelCls}>Classroom</label>
                        <select name="classroom" value={form.classroom || ""} onChange={handleChange} className={inputCls}>
                            <option value="">Unassigned</option>
                            {classrooms.map(cls => (
                                <option key={cls.id} value={cls.id}>{cls.name} ({cls.grade}-{cls.section})</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Date of Birth *</label>
                        <input name="date_of_birth" type="date" value={form.date_of_birth} onChange={handleChange} required className={inputCls} />
                    </div>
                    <div>
                        <label className={labelCls}>Gender *</label>
                        <select name="gender" value={form.gender} onChange={handleChange} className={inputCls}>
                            <option value="M">Male</option>
                            <option value="F">Female</option>
                            <option value="O">Other</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className={labelCls}>Parent ID * <span className="text-gray-400 font-normal">(numeric ID from Parents list)</span></label>
                    <input name="parent" type="number" value={form.parent} onChange={handleChange} required className={inputCls} placeholder="e.g. 1" />
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <div className="flex gap-3 pt-2">
                    <button type="button" onClick={onClose} className="flex-1 border border-gray-300 text-gray-700 py-2 rounded text-sm hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-60 transition-colors">
                        {loading ? "Saving..." : "Add Student"}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
