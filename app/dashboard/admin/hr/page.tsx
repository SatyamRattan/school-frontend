"use client"

import { useState, useEffect } from "react"
import {
    StaffLeave,
    fetchStaffLeaves,
    approveStaffLeave,
    Payroll,
    fetchPayrolls,
    markPayrollPaid
} from "@/lib/services"

export default function AdminHRDashboard() {
    const [activeTab, setActiveTab] = useState<"LEAVES" | "PAYROLL">("LEAVES")

    // Leave State
    const [leaves, setLeaves] = useState<StaffLeave[]>([])
    const [loadingLeaves, setLoadingLeaves] = useState(true)

    // Payroll State
    const [payrolls, setPayrolls] = useState<Payroll[]>([])
    const [loadingPayrolls, setLoadingPayrolls] = useState(true)

    // Load Data
    useEffect(() => {
        if (activeTab === "LEAVES") {
            loadLeaves()
        } else {
            loadPayrolls()
        }
    }, [activeTab])

    const loadLeaves = async () => {
        setLoadingLeaves(true)
        try {
            const res = await fetchStaffLeaves(1, 100)
            setLeaves(res.results)
        } catch (e) {
            console.error(e)
        } finally {
            setLoadingLeaves(false)
        }
    }

    const loadPayrolls = async () => {
        setLoadingPayrolls(true)
        try {
            const res = await fetchPayrolls(1, 100)
            setPayrolls(res.results)
        } catch (e) {
            console.error(e)
        } finally {
            setLoadingPayrolls(false)
        }
    }

    const handleApproveLeave = async (id: number, status: "APPROVED" | "REJECTED") => {
        try {
            await approveStaffLeave(id, status, `Automatically ${status.toLowerCase()} by admin.`)
            loadLeaves()
        } catch (e) {
            alert("Error updating leave status")
        }
    }

    const handleMarkPaid = async (id: number) => {
        try {
            await markPayrollPaid(id, new Date().toISOString().split("T")[0])
            loadPayrolls()
        } catch (e) {
            alert("Error updating payroll")
        }
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 text-black">HR & Payroll Management</h1>

            <div className="flex space-x-4 mb-6 border-b">
                <button
                    onClick={() => setActiveTab("LEAVES")}
                    className={`pb-2 px-4 ${activeTab === "LEAVES" ? "border-b-2 border-blue-600 text-blue-600 font-bold" : "text-gray-500"}`}
                >
                    Staff Leaves
                </button>
                <button
                    onClick={() => setActiveTab("PAYROLL")}
                    className={`pb-2 px-4 ${activeTab === "PAYROLL" ? "border-b-2 border-blue-600 text-blue-600 font-bold" : "text-gray-500"}`}
                >
                    Payroll Processing
                </button>
            </div>

            {activeTab === "LEAVES" && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="p-4 border-b">
                        <h2 className="text-lg font-semibold text-black">Pending Leave Requests</h2>
                    </div>
                    {loadingLeaves ? (
                        <p className="p-4 text-gray-500">Loading leaves...</p>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b">
                                    <th className="p-4 font-medium text-gray-600">Employee</th>
                                    <th className="p-4 font-medium text-gray-600">Duration</th>
                                    <th className="p-4 font-medium text-gray-600">Reason</th>
                                    <th className="p-4 font-medium text-gray-600">Status</th>
                                    <th className="p-4 font-medium text-gray-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leaves.map(leave => (
                                    <tr key={leave.id} className="border-b hover:bg-gray-50">
                                        <td className="p-4">{leave.teacher_name}</td>
                                        <td className="p-4">
                                            {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                                        </td>
                                        <td className="p-4 max-w-xs truncate">{leave.reason}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${leave.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                                leave.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                                    'bg-red-100 text-red-800'
                                                }`}>
                                                {leave.status}
                                            </span>
                                        </td>
                                        <td className="p-4 space-x-2">
                                            {leave.status === 'PENDING' && (
                                                <>
                                                    <button onClick={() => handleApproveLeave(leave.id, 'APPROVED')} className="text-green-600 hover:text-green-800 font-medium">Approve</button>
                                                    <button onClick={() => handleApproveLeave(leave.id, 'REJECTED')} className="text-red-600 hover:text-red-800 font-medium">Reject</button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {leaves.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="p-4 text-center text-gray-500">No leave requests found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {activeTab === "PAYROLL" && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="p-4 border-b flex justify-between items-center">
                        <h2 className="text-lg font-semibold text-black">Monthly Payroll Generator</h2>
                    </div>
                    {loadingPayrolls ? (
                        <p className="p-4 text-gray-500">Loading payrolls...</p>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b">
                                    <th className="p-4 font-medium text-gray-600">Employee</th>
                                    <th className="p-4 font-medium text-gray-600">Month</th>
                                    <th className="p-4 font-medium text-gray-600">Net Payable</th>
                                    <th className="p-4 font-medium text-gray-600">Status</th>
                                    <th className="p-4 font-medium text-gray-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payrolls.map(pay => (
                                    <tr key={pay.id} className="border-b hover:bg-gray-50">
                                        <td className="p-4 font-medium">{pay.teacher_name}</td>
                                        <td className="p-4">{new Date(pay.month).toLocaleString('default', { month: 'long', year: 'numeric' })}</td>
                                        <td className="p-4 font-bold text-gray-800">${pay.net_payable}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${pay.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                                                }`}>
                                                {pay.status}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            {pay.status === 'PENDING' && (
                                                <button onClick={() => handleMarkPaid(pay.id)} className="text-blue-600 hover:underline">Mark Paid</button>
                                            )}
                                            {pay.status === 'PAID' && (
                                                <span className="text-gray-400">Paid on {pay.paid_on}</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {payrolls.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="p-4 text-center text-gray-500">No payroll records found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    )
}
