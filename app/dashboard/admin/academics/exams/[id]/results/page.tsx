"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import {
    fetchClassrooms, fetchSubjects, fetchStudentsByClassroom,
    fetchExamResults, markBulkResults,
    Classroom, Subject, Student, ExamResult,
} from "@/lib/services"

export default function GradeEntryPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: examId } = use(params)
    const router = useRouter()

    const [classrooms, setClassrooms] = useState<Classroom[]>([])
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [selectedClass, setSelectedClass] = useState<string>("")
    const [selectedSubject, setSelectedSubject] = useState<string>("")

    const [students, setStudents] = useState<Student[]>([])
    const [existingResults, setExistingResults] = useState<ExamResult[]>([])
    const [marks, setMarks] = useState<Record<number, string>>({}) // studentId -> marks

    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    useEffect(() => {
        setLoading(true)
        Promise.all([
            fetchClassrooms(1, 100),
            fetchSubjects(1, 100)
        ]).then(([cls, sub]) => {
            setClassrooms(cls.results)
            setSubjects(sub.results)
        }).catch(() => setError("Failed to load metadata."))
            .finally(() => setLoading(false))
    }, [])

    useEffect(() => {
        if (selectedClass && selectedSubject) {
            loadStudentMarks()
        } else {
            setStudents([])
            setMarks({})
        }
    }, [selectedClass, selectedSubject])

    async function loadStudentMarks() {
        setLoading(true)
        setError("")
        try {
            const [stus, res] = await Promise.all([
                fetchStudentsByClassroom(selectedClass),
                fetchExamResults({ exam: examId, subject: selectedSubject })
            ])
            setStudents(stus)
            setExistingResults(res.results)

            // Map existing results to state
            const marksMap: Record<number, string> = {}
            res.results.forEach(r => {
                marksMap[r.student] = String(r.marks_obtained)
            })
            setMarks(marksMap)
        } catch (err) {
            setError("Failed to load students or results.")
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        if (!selectedClass || !selectedSubject) return

        setSaving(true)
        setError("")
        setSuccess("")

        const payload = Object.entries(marks).map(([studentId, val]) => ({
            student: parseInt(studentId),
            exam: parseInt(examId),
            subject: parseInt(selectedSubject),
            marks_obtained: String(val || "0"),
            max_marks: "100" // Default for now
        }))

        try {
            await markBulkResults(payload)
            setSuccess("Marks saved successfully!")
            loadStudentMarks()
        } catch (err) {
            setError("Failed to save results. Check your inputs.")
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <button
                        onClick={() => router.back()}
                        className="text-gray-500 hover:text-gray-700 text-sm mb-2 flex items-center gap-1"
                    >
                        ← Back to Exams
                    </button>
                    <h1 className="text-2xl font-bold">Grade Entry</h1>
                    <p className="text-sm text-gray-500">Record results for Exam ID #{examId}</p>
                </div>
            </div>

            {/* Selection Bar */}
            <div className="bg-white p-6 rounded-xl shadow-sm border mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-xs font-black uppercase text-gray-500 mb-2">Classroom</label>
                    <select
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="w-full p-3 border rounded-lg bg-gray-50 focus:bg-white transition-colors"
                    >
                        <option value="">Select Class...</option>
                        {classrooms.map(c => (
                            <option key={c.id} value={c.id}>{c.name} ({c.grade}-{c.section})</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-black uppercase text-gray-500 mb-2">Subject</label>
                    <select
                        value={selectedSubject}
                        onChange={(e) => setSelectedSubject(e.target.value)}
                        className="w-full p-3 border rounded-lg bg-gray-50 focus:bg-white transition-colors"
                    >
                        <option value="">Select Subject...</option>
                        {subjects.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 mb-6 text-sm font-medium">
                    {error}
                </div>
            )}
            {success && (
                <div className="bg-green-50 text-green-600 p-4 rounded-xl border border-green-100 mb-6 text-sm font-medium">
                    {success}
                </div>
            )}

            {/* Matrix Table */}
            {selectedClass && selectedSubject ? (
                <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Student Name</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Admin No</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-32">Marks (Max: 100)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr><td colSpan={3} className="px-6 py-10 text-center text-gray-400 animate-pulse">Loading student list...</td></tr>
                                ) : students.length === 0 ? (
                                    <tr><td colSpan={3} className="px-6 py-10 text-center text-gray-400 italic">No students found in this class.</td></tr>
                                ) : (
                                    students.map(s => (
                                        <tr key={s.id} className="hover:bg-gray-50/50">
                                            <td className="px-6 py-4 font-bold text-gray-900">{s.first_name} {s.last_name}</td>
                                            <td className="px-6 py-4 text-gray-500 font-mono text-xs">{s.admission_number}</td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="number"
                                                    max={100}
                                                    min={0}
                                                    step="0.5"
                                                    className="w-full p-2 border rounded font-bold text-center focus:border-blue-500 focus:ring-1 focus:ring-blue-100 outline-none transition-all"
                                                    value={marks[s.id] || ""}
                                                    onChange={(e) => setMarks(prev => ({ ...prev, [s.id]: e.target.value }))}
                                                />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-6 bg-gray-50 border-t flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={saving || loading || students.length === 0}
                            className={`bg-blue-600 text-white px-8 py-3 rounded-lg font-bold shadow hover:bg-blue-700 transition-all active:scale-95 flex items-center gap-2 ${saving ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {saving ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    Saving Marks...
                                </>
                            ) : (
                                "Save Final Results"
                            )}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="bg-gray-50 border-2 border-dashed rounded-xl p-12 text-center">
                    <div className="text-4xl mb-4">📝</div>
                    <p className="text-gray-500 font-medium">Please select a classroom and subject to start entering marks.</p>
                </div>
            )}
        </div>
    )
}
