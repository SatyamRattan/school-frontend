"use client"

import { useState, useEffect } from "react"
import {
    fetchExams,
    fetchSubjects,
    fetchClassrooms,
    bulkUploadMarks,
    downloadMarksTemplate,
    Exam,
    Subject,
    Classroom
} from "@/lib/services"
import {
    Upload,
    Download,
    FileText,
    CheckCircle2,
    AlertCircle,
    Loader2
} from "lucide-react"

export default function BulkUploadPage() {
    const [exams, setExams] = useState<Exam[]>([])
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [classrooms, setClassrooms] = useState<Classroom[]>([])
    const [selectedExam, setSelectedExam] = useState("")
    const [selectedSubject, setSelectedSubject] = useState("")
    const [selectedClassroom, setSelectedClassroom] = useState("")
    const [file, setFile] = useState<File | null>(null)
    const [uploading, setUploading] = useState(false)
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)

    useEffect(() => {
        loadOptions()
    }, [])

    async function loadOptions() {
        try {
            const [ex, sub, cls] = await Promise.all([
                fetchExams(),
                fetchSubjects(),
                fetchClassrooms()
            ])
            setExams(ex.results)
            setSubjects(sub.results)
            setClassrooms(cls.results)
        } catch (error) {
            console.error("Failed to load options", error)
        }
    }

    async function handleUpload() {
        if (!file || !selectedExam || !selectedSubject) return

        setUploading(true)
        setStatus(null)
        try {
            await bulkUploadMarks(file, Number(selectedExam), Number(selectedSubject))
            setStatus({ type: 'success', message: "Upload successful! Data is being processed in the background." })
            setFile(null)
        } catch (error: any) {
            setStatus({ type: 'error', message: error.message || "Upload failed." })
        } finally {
            setUploading(false)
        }
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold text-gray-900">Bulk Marks Upload</h1>
                <p className="text-gray-500">Upload multiple student marks at once using an Excel or CSV file.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Step 1: Download Template */}
                <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
                    <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                        <Download size={24} />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-xl font-bold text-gray-900">1. Download Template</h3>
                        <p className="text-sm text-gray-500">Select a classroom to get a pre-filled template with student list.</p>
                    </div>
                    <div className="space-y-4">
                        <select
                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500"
                            value={selectedClassroom}
                            onChange={(e) => setSelectedClassroom(e.target.value)}
                        >
                            <option value="">Select Classroom (Optional)</option>
                            {classrooms.map(c => (
                                <option key={c.id} value={c.id}>{c.name} - {c.section}</option>
                            ))}
                        </select>
                        <button
                            onClick={() => downloadMarksTemplate(selectedClassroom ? Number(selectedClassroom) : undefined)}
                            className="w-full flex items-center justify-center gap-2 bg-white border-2 border-indigo-600 text-indigo-600 font-bold py-3 rounded-2xl hover:bg-indigo-50 transition-all"
                        >
                            <Download size={20} />
                            Download CSV Template
                        </button>
                    </div>
                </div>

                {/* Step 2: Upload Data */}
                <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                        <Upload size={24} />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-xl font-bold text-gray-900">2. Upload Filled File</h3>
                        <p className="text-sm text-gray-500">Fill the template and upload it here to process marks.</p>
                    </div>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <select
                                className="px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-emerald-500 text-sm"
                                value={selectedExam}
                                onChange={(e) => setSelectedExam(e.target.value)}
                            >
                                <option value="">Select Exam</option>
                                {exams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                            </select>
                            <select
                                className="px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-emerald-500 text-sm"
                                value={selectedSubject}
                                onChange={(e) => setSelectedSubject(e.target.value)}
                            >
                                <option value="">Select Subject</option>
                                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>

                        <label className="block">
                            <div className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-[2rem] transition-all ${file ? 'border-emerald-300 bg-emerald-50' : 'border-gray-200 hover:border-emerald-400'}`}>
                                <div className="space-y-1 text-center">
                                    <FileText className={`mx-auto h-12 w-12 ${file ? 'text-emerald-500' : 'text-gray-400'}`} />
                                    <div className="flex text-sm text-gray-600">
                                        <span className="relative cursor-pointer font-bold text-emerald-600 hover:text-emerald-500">
                                            {file ? file.name : "Choose a file"}
                                            <input
                                                type="file"
                                                className="sr-only"
                                                accept=".csv,.xls,.xlsx"
                                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                            />
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500">CSV, XLS up to 10MB</p>
                                </div>
                            </div>
                        </label>

                        <button
                            disabled={!file || !selectedExam || !selectedSubject || uploading}
                            onClick={handleUpload}
                            className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white font-bold py-4 rounded-2xl hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-200"
                        >
                            {uploading ? <Loader2 className="animate-spin" /> : <Upload size={20} />}
                            {uploading ? "Processing..." : "Start Upload"}
                        </button>
                    </div>
                </div>
            </div>

            {status && (
                <div className={`p-6 rounded-[2rem] flex items-start gap-4 animate-in fade-in slide-in-from-bottom-4 transition-all ${status.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
                    {status.type === 'success' ? <CheckCircle2 className="mt-1" /> : <AlertCircle className="mt-1" />}
                    <div>
                        <p className="font-bold">{status.type === 'success' ? 'Task Triggered' : 'Error'}</p>
                        <p className="text-sm opacity-90">{status.message}</p>
                    </div>
                </div>
            )}
        </div>
    )
}
