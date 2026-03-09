"use client"

import { useEffect, useState } from "react"
import { fetchMyDues, createPayment, FeeDue, fetchMyProfile, Student } from "@/lib/services"

export default function StudentFeesPage() {
    const [dues, setDues] = useState<FeeDue[]>([])
    const [profile, setProfile] = useState<Student | null>(null)
    const [loading, setLoading] = useState(true)
    const [processingId, setProcessingId] = useState<number | null>(null)
    const [message, setMessage] = useState({ type: "", text: "" })

    useEffect(() => {
        Promise.all([fetchMyDues(), fetchMyProfile()])
            .then(([duesData, profileData]) => {
                setDues(duesData)
                setProfile(profileData)
            })
            .catch(err => {
                setMessage({ type: "error", text: "Failed to load fee information." })
            })
            .finally(() => setLoading(false))
    }, [])

    async function handlePay(fee: FeeDue) {
        if (!profile) return

        setProcessingId(fee.id)
        setMessage({ type: "", text: "" })

        try {
            // Mock Payment Logic
            // In future, this is where Razorpay initialization happens
            await new Promise(resolve => setTimeout(resolve, 1500)) // Artificial delay

            await createPayment({
                student: profile.id,
                fee_structure: fee.id,
                amount_paid: fee.due_amount,
                payment_method: "ONLINE",
                transaction_id: `MOCK_TXN_${Math.random().toString(36).substring(7).toUpperCase()}`,
                remarks: "Online payment through dashboard"
            })

            setMessage({ type: "success", text: `Payment for ${fee.fee_type_name} successful!` })
            // Refresh dues
            const updatedDues = await fetchMyDues()
            setDues(updatedDues)
        } catch (err: any) {
            setMessage({ type: "error", text: err.message || "Payment failed. Please try again." })
        } finally {
            setProcessingId(null)
        }
    }

    if (loading) return <div className="p-8 text-center text-gray-500">Loading your fee details...</div>

    return (
        <div className="max-w-5xl mx-auto p-4">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Financial Overview</h1>
                <p className="text-gray-500">Manage your school fees and payment history</p>
            </header>

            {message.text && (
                <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 border ${message.type === "success"
                        ? "bg-green-50 border-green-100 text-green-700"
                        : "bg-red-50 border-red-100 text-red-700"
                    }`}>
                    <span>{message.type === "success" ? "✅" : "⚠️"}</span>
                    <p className="font-medium text-sm">{message.text}</p>
                </div>
            )}

            <section className="mb-12">
                <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-red-500" /> Outstanding Dues
                </h2>

                {dues.length === 0 ? (
                    <div className="bg-white border-2 border-dashed border-gray-100 rounded-2xl p-12 text-center text-gray-400 font-medium">
                        No outstanding payments found. Your account is clear!
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {dues.map(fee => (
                            <div key={fee.id} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-bold text-gray-900">{fee.fee_type_name}</h3>
                                            <p className="text-xs text-gray-400 font-mono uppercase tracking-tighter">Year: {fee.academic_year}</p>
                                        </div>
                                        <span className="bg-red-50 text-red-600 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">Pending</span>
                                    </div>

                                    <div className="space-y-3 mb-6">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Total Amount</span>
                                            <span className="font-bold text-gray-900">₹{fee.total_amount}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Already Paid</span>
                                            <span className="font-bold text-green-600">₹{fee.paid_amount}</span>
                                        </div>
                                        <div className="pt-3 border-t border-gray-50 flex justify-between">
                                            <span className="font-black text-xs uppercase tracking-widest text-gray-400">Balance Due</span>
                                            <span className="font-black text-xl text-red-600">₹{fee.due_amount}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handlePay(fee)}
                                        disabled={!!processingId}
                                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-sm hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg shadow-blue-100"
                                    >
                                        {processingId === fee.id ? (
                                            <>
                                                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Processing Security...
                                            </>
                                        ) : (
                                            <>
                                                <span className="text-lg">💳</span>
                                                Pay Now Securely
                                            </>
                                        )}
                                    </button>
                                </div>
                                <div className="bg-gray-50 px-6 py-3 border-t border-gray-50">
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Due by {new Date(fee.due_date).toLocaleDateString()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}
