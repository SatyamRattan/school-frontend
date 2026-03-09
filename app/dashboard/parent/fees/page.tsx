"use client"

import { useEffect, useState, useCallback } from "react"
import { apiFetch } from "@/lib/api"

interface Due {
    id: number
    fee_type_name: string
    total_amount: string
    paid_amount: number
    due_amount: number
    late_fine: string
    total_payable: number
    due_date: string
    academic_year: string
}

declare global {
    interface Window { Razorpay: any }
}

export default function ParentPaymentPage() {
    const [children, setChildren] = useState<any[]>([])
    const [selectedChild, setSelectedChild] = useState<number | null>(null)
    const [dues, setDues] = useState<Due[]>([])
    const [loading, setLoading] = useState(true)
    const [payingId, setPayingId] = useState<number | null>(null)
    const [successMsg, setSuccessMsg] = useState("")

    useEffect(() => {
        // Load Razorpay JS
        const script = document.createElement('script')
        script.src = 'https://checkout.razorpay.com/v1/checkout.js'
        script.async = true
        document.body.appendChild(script)
        return () => { document.body.removeChild(script) }
    }, [])

    useEffect(() => {
        apiFetch<any[]>('/api/students/records/')
            .then((res: any) => {
                const list = res.results ?? res
                setChildren(list)
                if (list.length > 0) setSelectedChild(list[0].id)
            })
            .catch(console.error)
    }, [])

    const loadDues = useCallback(async () => {
        if (!selectedChild) return
        setLoading(true)
        setDues([])
        try {
            const data = await apiFetch<Due[]>(`/api/finance/payments/my_dues/?student_id=${selectedChild}`)
            setDues(Array.isArray(data) ? data : [])
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }, [selectedChild])

    useEffect(() => { loadDues() }, [loadDues])

    async function handlePayOnline(due: Due) {
        setPayingId(due.id)
        setSuccessMsg("")
        try {
            const order = await apiFetch<any>('/api/finance/payments/initiate/', {
                method: 'POST',
                body: JSON.stringify({
                    fee_structure_id: due.id,
                    student_id: selectedChild,
                    idempotency_key: `${selectedChild}-${due.id}-${Date.now()}`
                })
            })

            const options = {
                key: order.key_id,
                amount: order.amount,
                currency: order.currency,
                name: "School Fee Payment",
                description: due.fee_type_name,
                order_id: order.razorpay_order_id,
                handler: async (response: any) => {
                    try {
                        await apiFetch('/api/finance/payments/verify/', {
                            method: 'POST',
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            })
                        })
                        setSuccessMsg(`✅ Payment successful for ${due.fee_type_name}! Receipt will be emailed shortly.`)
                        loadDues()
                    } catch {
                        alert("Payment verification failed. Contact admin.")
                    }
                },
                theme: { color: '#4F46E5' }
            }

            const rzp = new window.Razorpay(options)
            rzp.open()
        } catch (e: any) {
            alert(e.message || "Payment initiation failed.")
        } finally {
            setPayingId(null)
        }
    }

    return (
        <div className="max-w-2xl mx-auto p-8 space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Pay Fees Online</h1>
                <p className="text-gray-400 mt-1">Secure payment via Razorpay · Receipts emailed instantly</p>
            </div>

            {/* Child Switcher */}
            {children.length > 1 && (
                <div className="flex gap-2 flex-wrap">
                    {children.map(c => (
                        <button key={c.id} onClick={() => setSelectedChild(c.id)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${selectedChild === c.id ? 'bg-indigo-600 text-white shadow-md' : 'bg-white border border-gray-100 text-gray-500 hover:bg-gray-50'}`}>
                            {c.first_name} {c.last_name}
                        </button>
                    ))}
                </div>
            )}

            {successMsg && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-2xl font-medium">
                    {successMsg}
                </div>
            )}

            {loading ? (
                <div className="p-12 text-center text-gray-400 animate-pulse">Loading your dues...</div>
            ) : dues.length === 0 ? (
                <div className="p-16 text-center bg-white rounded-3xl border-2 border-dashed border-gray-100">
                    <span className="text-5xl block mb-4">🎉</span>
                    <p className="font-bold text-gray-700 text-lg">All fees are cleared!</p>
                    <p className="text-gray-400 text-sm mt-1">No outstanding dues found.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {dues.map(due => (
                        <div key={due.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex items-center justify-between gap-6">
                            <div className="flex-1">
                                <p className="font-bold text-gray-900 text-lg">{due.fee_type_name}</p>
                                <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">{due.academic_year}</p>
                                <div className="flex gap-4 mt-3 text-sm">
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Due Amount</p>
                                        <p className="font-black text-red-600">₹{Number(due.due_amount).toLocaleString('en-IN')}</p>
                                    </div>
                                    {Number(due.late_fine) > 0 && (
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Late Fine</p>
                                            <p className="font-black text-orange-500">+ ₹{Number(due.late_fine).toLocaleString('en-IN')}</p>
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Total Payable</p>
                                        <p className="font-black text-indigo-700 text-base">₹{Number(due.total_payable).toLocaleString('en-IN')}</p>
                                    </div>
                                </div>
                                <p className="text-[10px] text-gray-300 mt-2">Due by {new Date(due.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                            </div>
                            <button
                                onClick={() => handlePayOnline(due)}
                                disabled={payingId === due.id}
                                className="flex-shrink-0 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-200 active:scale-95"
                            >
                                {payingId === due.id ? 'Opening...' : 'Pay Now →'}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
