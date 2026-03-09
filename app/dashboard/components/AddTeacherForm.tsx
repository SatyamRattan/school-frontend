"use client"

import { useState } from "react"
import Modal from "./Modal"
import { createTeacher, CreateTeacherPayload } from "@/lib/services"

interface Props {
    onClose: () => void
    onSuccess: () => void
}

export default function AddTeacherForm({ onClose, onSuccess }: Props) {
    const [form, setForm] = useState<CreateTeacherPayload>({
        first_name: "",
        last_name: "",
        employee_id: "",
        email: "",
        phone_number: "",
        qualification: "",
        date_of_joining: "",
    })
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
            await createTeacher(form)
            onSuccess()
            onClose()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to create teacher.")
        } finally {
            setLoading(false)
        }
    }

    const inputCls = "w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
    const labelCls = "block text-xs font-medium text-gray-600 mb-1"

    return (
        <Modal title="Add New Teacher" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>First Name *</label>
                        <input name="first_name" value={form.first_name} onChange={handleChange} required className={inputCls} placeholder="e.g. Anjali" />
                    </div>
                    <div>
                        <label className={labelCls}>Last Name *</label>
                        <input name="last_name" value={form.last_name} onChange={handleChange} required className={inputCls} placeholder="e.g. Verma" />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Employee ID *</label>
                        <input name="employee_id" value={form.employee_id} onChange={handleChange} required className={inputCls} placeholder="e.g. TCH-001" />
                    </div>
                    <div>
                        <label className={labelCls}>Date of Joining *</label>
                        <input name="date_of_joining" type="date" value={form.date_of_joining} onChange={handleChange} required className={inputCls} />
                    </div>
                </div>

                <div>
                    <label className={labelCls}>Email *</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange} required className={inputCls} placeholder="e.g. anjali@school.com" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Phone Number *</label>
                        <input name="phone_number" value={form.phone_number} onChange={handleChange} required className={inputCls} placeholder="e.g. 9876543210" />
                    </div>
                    <div>
                        <label className={labelCls}>Qualification *</label>
                        <input name="qualification" value={form.qualification} onChange={handleChange} required className={inputCls} placeholder="e.g. B.Ed, M.Sc" />
                    </div>
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <div className="flex gap-3 pt-2">
                    <button type="button" onClick={onClose} className="flex-1 border border-gray-300 text-gray-700 py-2 rounded text-sm hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-60 transition-colors">
                        {loading ? "Saving..." : "Add Teacher"}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
