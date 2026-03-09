"use client"

import { useEffect, useState } from "react"
import {
    fetchMyAssignments,
    fetchStudentsByClassroom,
    markBulkAttendance,
    TeacherAssignment,
    Student,
    BulkAttendancePayload
} from "@/lib/services"

type AttendanceStatus = "PRESENT" | "ABSENT" | "LEAVE"

interface StudentWithStatus extends Student {
    status: AttendanceStatus
    remarks: string
}

export default function AttendanceMarkingPage() {
    const [assignments, setAssignments] = useState<TeacherAssignment[]>([])
    const [selectedAssignment, setSelectedAssignment] = useState<number | "">("")
    const [students, setStudents] = useState<StudentWithStatus[]>([])
    const [loading, setLoading] = useState(true)
    const [submitLoading, setSubmitLoading] = useState(false)
    const [success, setSuccess] = useState("")
    const [error, setError] = useState("")

    useEffect(() => {
        fetchMyAssignments()
            .then(setAssignments)
            .catch(() => setError("Failed to load your assignments."))
            .finally(() => setLoading(false))
    }, [])

    useEffect(() => {
        if (!selectedAssignment) {
            setStudents([])
            return
        }

        const assignment = assignments.find(a => a.id === selectedAssignment)
        if (!assignment) return

        setLoading(true)
        fetchStudentsByClassroom(assignment.classroom)
            .then(data => {
                setStudents(data.map(s => ({ ...s, status: "PRESENT" as AttendanceStatus, remarks: "" })))
            })
            .catch(() => setError("Failed to load students for this class."))
            .finally(() => setLoading(false))
    }, [selectedAssignment, assignments])

    const handleStatusChange = (studentId: number, status: AttendanceStatus) => {
        setStudents(prev => prev.map(s => s.id === studentId ? { ...s, status } : s))
    }

    const handleRemarksChange = (studentId: number, remarks: string) => {
        setStudents(prev => prev.map(s => s.id === studentId ? { ...s, remarks } : s))
    }

    const handleSubmit = async () => {
        setSubmitLoading(true)
        setError("")
        setSuccess("")

        const date = new Date().toISOString().split("T")[0] // Today
        const payload: BulkAttendancePayload[] = students.map(s => ({
            student: s.id,
            date,
            status: s.status,
            remarks: s.remarks
        }))

        try {
            await markBulkAttendance(payload)
            setSuccess("Attendance marked successfully!")
        } catch (err: any) {
            setError(err.message || "Failed to submit attendance.")
        } finally {
            setSubmitLoading(false)
        }
    }

    if (loading && assignments.length === 0) return <div className="p-10 text-center text-gray-400">Loading assignments...</div>

    return (
        <div className="max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Mark Student Attendance</h1>

            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Class & Subject</label>
                <select
                    value={selectedAssignment}
                    onChange={(e) => setSelectedAssignment(Number(e.target.value))}
                    className="w-full md:w-1/2 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="">-- Choose one of your assignments --</option>
                    {assignments.map(a => (
                        <option key={a.id} value={a.id}>
                            {a.classroom_name} - {a.subject_name}
                        </option>
                    ))}
                </select>
            </div>

            {error && <p className="text-red-500 mb-4 bg-red-50 p-3 rounded">{error}</p>}
            {success && <p className="text-green-600 mb-4 bg-green-50 p-3 rounded">{success}</p>}

            {selectedAssignment && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="text-left px-6 py-3 font-semibold text-gray-600 uppercase tracking-wider">Student</th>
                                <th className="text-center px-6 py-3 font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                                <th className="text-left px-6 py-3 font-semibold text-gray-600 uppercase tracking-wider">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={3} className="text-center py-10 text-gray-400">Loading students...</td></tr>
                            ) : students.length === 0 ? (
                                <tr><td colSpan={3} className="text-center py-10 text-gray-400">No students found in this class.</td></tr>
                            ) : (
                                students.map(s => (
                                    <tr key={s.id}>
                                        <td className="px-6 py-4">
                                            <p className="font-medium text-gray-900">{s.full_name || `${s.first_name} ${s.last_name}`}</p>
                                            <p className="text-xs text-gray-500">{s.admission_number}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                {(["PRESENT", "ABSENT", "LEAVE"] as AttendanceStatus[]).map(status => (
                                                    <button
                                                        key={status}
                                                        onClick={() => handleStatusChange(s.id, status)}
                                                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${s.status === status
                                                                ? status === "PRESENT" ? "bg-green-600 text-white" :
                                                                    status === "ABSENT" ? "bg-red-600 text-white" :
                                                                        "bg-yellow-500 text-white"
                                                                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                                                            }`}
                                                    >
                                                        {status.charAt(0) + status.slice(1).toLowerCase()}
                                                    </button>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <input
                                                type="text"
                                                value={s.remarks}
                                                onChange={(e) => handleRemarksChange(s.id, e.target.value)}
                                                placeholder="Optional note..."
                                                className="w-full p-1 border-b border-gray-200 focus:border-blue-500 outline-none text-xs"
                                            />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    <div className="p-6 bg-gray-50 border-t flex justify-end">
                        <button
                            disabled={submitLoading || students.length === 0}
                            onClick={handleSubmit}
                            className="bg-blue-600 text-white px-8 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
                        >
                            {submitLoading ? "Submitting..." : "Submit Attendance"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
