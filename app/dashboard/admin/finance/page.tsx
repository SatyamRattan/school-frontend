"use client"

import { useEffect, useState } from "react"
import { fetchFeePayments, FeePayment, PaginatedResponse, fetchStudents, fetchFeeStructures, FeeStructure, createPayment } from "@/lib/services"
import { useSearchParams } from "next/navigation"

export default function FinancePage() {
    const searchParams = useSearchParams()
    const initialSearch = searchParams.get("search") || ""

    const [data, setData] = useState<PaginatedResponse<FeePayment> | null>(null)
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    // Filters
    const [search, setSearch] = useState(initialSearch)
    const [selectedStatus, setSelectedStatus] = useState("")

    // Modal State
    const [showModal, setShowModal] = useState(false)
    const [students, setStudents] = useState<{ id: number; name: string; classroom?: number }[]>([])
    const [structures, setStructures] = useState<FeeStructure[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Form State
    const [formData, setFormData] = useState({
        student: "",
        fee_structure: "",
        amount_paid: "",
        payment_method: "CASH",
        transaction_id: "",
        remarks: ""
    })

    const PAGE_SIZE = 20

    function loadPayments() {
        setLoading(true)
        const filters = {
            search,
            status: selectedStatus
        }
        fetchFeePayments(page, PAGE_SIZE, filters)
            .then(setData)
            .catch(() => setError("Failed to load payments."))
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1)
            loadPayments()
        }, 500)
        return () => clearTimeout(timer)
    }, [search, selectedStatus])

    useEffect(() => {
        loadPayments()
    }, [page])

    useEffect(() => {
        if (showModal) {
            fetchStudents(1, 100).then(res => {
                setStudents(res.results.map((s: any) => ({
                    id: s.id,
                    name: `${s.first_name} ${s.last_name}`,
                    classroom: s.classroom ?? undefined
                })))
            })
        }
    }, [showModal])

    useEffect(() => {
        const studentId = parseInt(formData.student)
        if (studentId) {
            const student = students.find(s => s.id === studentId)
            if (student?.classroom) {
                fetchFeeStructures({ classroom: student.classroom }).then(res => {
                    setStructures(res.results)
                })
            } else {
                setStructures([])
            }
        }
    }, [formData.student])

    async function handleRecordPayment(e: React.FormEvent) {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            await createPayment({
                student: parseInt(formData.student),
                fee_structure: parseInt(formData.fee_structure),
                amount_paid: formData.amount_paid,
                payment_method: formData.payment_method as any,
                transaction_id: formData.transaction_id,
                remarks: formData.remarks
            })
            setShowModal(false)
            setFormData({ student: "", fee_structure: "", amount_paid: "", payment_method: "CASH", transaction_id: "", remarks: "" })
            loadPayments()
        } catch (err: any) {
            alert(err.message || "Failed to record payment")
        } finally {
            setIsSubmitting(false)
        }
    }

    const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 1
    const totalAmount = data?.results.reduce(
        (sum, p) => sum + parseFloat(p.amount_paid || "0"),
        0
    ) ?? 0

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Finance Dashboard</h1>
                    {data && (
                        <p className="text-sm text-gray-500 mt-1">
                            {data.count} records · Page total:{" "}
                            <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                                ₹{totalAmount.toLocaleString("en-IN")}
                            </span>
                        </p>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    <a
                        href="/dashboard/admin/finance/analytics"
                        className="border border-emerald-200 text-emerald-700 bg-emerald-50 px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-emerald-100 transition-all"
                    >
                        📊 Revenue Analytics
                    </a>
                    <button
                        onClick={() => setShowModal(true)}
                        className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-600 transition-all shadow-lg shadow-gray-200 active:scale-95"
                    >
                        + Record Manual Payment
                    </button>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <span className="absolute left-4 top-2.5 text-gray-400">🔍</span>
                    <input
                        type="text"
                        placeholder="Search student or admission #..."
                        className="w-full pl-11 pr-4 py-2 bg-gray-50/50 border-transparent border focus:border-blue-500 rounded-xl text-sm focus:outline-none transition-all"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="border-transparent border focus:border-blue-500 bg-gray-50/50 rounded-xl px-4 py-2 text-sm focus:outline-none min-w-[180px] font-medium"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                >
                    <option value="">All Statuses</option>
                    <option value="PAID">Completed</option>
                    <option value="PENDING">Pending Approval</option>
                    <option value="FAILED">Declined</option>
                </select>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm border border-red-100 font-medium">
                    ⚠️ {error}
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50/50 border-b border-gray-100">
                            <tr>
                                <th className="text-left px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Student Details</th>
                                <th className="text-left px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Fee Category</th>
                                <th className="text-left px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount</th>
                                <th className="text-left px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Method</th>
                                <th className="text-left px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-20 text-gray-400 animate-pulse font-black text-xs uppercase tracking-widest">Gathering Financial Data...</td>
                                </tr>
                            ) : data?.results.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-20 text-gray-400 font-medium italic">No transactions found for this period.</td>
                                </tr>
                            ) : (
                                data?.results.map((p) => (
                                    <tr key={p.id} className="hover:bg-blue-50/30 transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{p.student_name}</span>
                                                <span className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">{p.payment_date}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 font-bold text-gray-600">{p.fee_type_name || "General Tuition"}</td>
                                        <td className="px-8 py-6">
                                            <span className="text-green-600 font-black text-base">
                                                ₹{parseFloat(p.amount_paid).toLocaleString("en-IN")}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-100 px-2 py-1 rounded">
                                                {p.payment_method}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span
                                                className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${p.status === "PAID"
                                                    ? "bg-green-50 text-green-600"
                                                    : p.status === "PENDING"
                                                        ? "bg-yellow-50 text-yellow-600"
                                                        : "bg-red-50 text-red-600"
                                                    }`}
                                            >
                                                {p.status || "COMPLETE"}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="px-8 py-4 border-t border-gray-50 bg-gray-50/30 flex items-center justify-between">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Showing page {page} of {totalPages}</span>
                        <div className="flex gap-2">
                            <button
                                disabled={page === 1}
                                onClick={() => setPage((p) => p - 1)}
                                className="px-4 py-2 rounded-xl border border-gray-100 bg-white disabled:opacity-30 hover:bg-gray-50 transition-all font-bold text-xs"
                            >
                                Previous
                            </button>
                            <button
                                disabled={page === totalPages}
                                onClick={() => setPage((p) => p + 1)}
                                className="px-4 py-2 rounded-xl border border-gray-100 bg-white disabled:opacity-30 hover:bg-gray-50 transition-all font-bold text-xs"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Record Payment Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-8 border-b border-gray-50 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">Record Manual Payment</h3>
                                <p className="text-xs text-gray-400 font-medium">Log cash, cheque or bank transfer records</p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">✕</button>
                        </div>

                        <form onSubmit={handleRecordPayment} className="p-8 space-y-5">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Student Name</label>
                                <select
                                    required
                                    className="w-full bg-gray-50 border-transparent border focus:border-blue-500 focus:bg-white p-3 rounded-xl text-sm transition-all"
                                    value={formData.student}
                                    onChange={(e) => setFormData({ ...formData, student: e.target.value })}
                                >
                                    <option value="">Select Student...</option>
                                    {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Fee Type</label>
                                    <select
                                        required
                                        disabled={!formData.student}
                                        className="w-full bg-gray-50 border-transparent border focus:border-blue-500 focus:bg-white p-3 rounded-xl text-sm transition-all disabled:opacity-50"
                                        value={formData.fee_structure}
                                        onChange={(e) => setFormData({ ...formData, fee_structure: e.target.value })}
                                    >
                                        <option value="">Select Category...</option>
                                        {structures.map(s => <option key={s.id} value={s.id}>{s.fee_type_name} (₹{s.amount})</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Amount Paid (₹)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full bg-gray-50 border-transparent border focus:border-blue-500 focus:bg-white p-3 rounded-xl text-sm transition-all"
                                        placeholder="0.00"
                                        value={formData.amount_paid}
                                        onChange={(e) => setFormData({ ...formData, amount_paid: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Method</label>
                                    <select
                                        className="w-full bg-gray-50 border-transparent border focus:border-blue-500 focus:bg-white p-3 rounded-xl text-sm transition-all"
                                        value={formData.payment_method}
                                        onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                                    >
                                        <option value="CASH">Cash</option>
                                        <option value="CHEQUE">Cheque</option>
                                        <option value="BANK_TRANSFER">Bank Transfer</option>
                                        <option value="ONLINE">Online (Misc)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Ref ID / Chq #</label>
                                    <input
                                        type="text"
                                        className="w-full bg-gray-50 border-transparent border focus:border-blue-500 focus:bg-white p-3 rounded-xl text-sm transition-all"
                                        placeholder="Optional"
                                        value={formData.transaction_id}
                                        onChange={(e) => setFormData({ ...formData, transaction_id: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl shadow-gray-200 active:scale-95 disabled:opacity-50"
                                >
                                    {isSubmitting ? "Securing Record..." : "Confirm & Save Entry"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
