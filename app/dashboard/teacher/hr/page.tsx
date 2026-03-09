"use client"

import { useState, useEffect } from "react"
import {
    StaffLeave,
    fetchStaffLeaves,
    createStaffLeave,
    Payroll,
    fetchPayrolls,
} from "@/lib/services"
import Modal from "@/app/dashboard/components/Modal"

export default function TeacherHRDashboard() {
    const [activeTab, setActiveTab] = useState<"LEAVES" | "PAYROLL">("LEAVES")

    // Leave State
    const [leaves, setLeaves] = useState<StaffLeave[]>([])
    const [loadingLeaves, setLoadingLeaves] = useState(true)
    const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false)
    const [leaveForm, setLeaveForm] = useState({ start_date: "", end_date: "", reason: "" })

    // Payroll State
    const [payrolls, setPayrolls] = useState<Payroll[]>([])
    const [loadingPayrolls, setLoadingPayrolls] = useState(true)

    useEffect(() => {
        if (activeTab === "LEAVES") loadLeaves()
        else loadPayrolls()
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

    const handleSubmitLeave = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await createStaffLeave(leaveForm)
            setIsLeaveModalOpen(false)
            setLeaveForm({ start_date: "", end_date: "", reason: "" })
            loadLeaves()
        } catch (error) {
            alert("Failed to submit leave application.")
        }
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">My HR & Payroll</h1>

            <div className="flex space-x-4 mb-6 border-b">
                <button
                    onClick={() => setActiveTab("LEAVES")}
                    className={`pb-2 px-4 ${activeTab === "LEAVES" ? "border-b-2 border-blue-600 text-blue-600 font-bold" : "text-gray-500"}`}
                >
                    My Leaves
                </button>
                <button
                    onClick={() => setActiveTab("PAYROLL")}
                    className={`pb-2 px-4 ${activeTab === "PAYROLL" ? "border-b-2 border-blue-600 text-blue-600 font-bold" : "text-gray-500"}`}
                >
                    My Payslips
                </button>
            </div>

            {activeTab === "LEAVES" && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="p-4 border-b flex justify-between items-center">
                        <h2 className="text-lg font-semibold">Leave Applications</h2>
                        <button
                            onClick={() => setIsLeaveModalOpen(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700"
                        >
                            + Apply for Leave
                        </button>
                    </div>
                    {loadingLeaves ? (
                        <p className="p-4 text-gray-500">Loading your leaves...</p>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b">
                                    <th className="p-4 font-medium text-gray-600">Duration</th>
                                    <th className="p-4 font-medium text-gray-600">Reason</th>
                                    <th className="p-4 font-medium text-gray-600">Applied On</th>
                                    <th className="p-4 font-medium text-gray-600">Status</th>
                                    <th className="p-4 font-medium text-gray-600">Remarks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leaves.map(leave => (
                                    <tr key={leave.id} className="border-b hover:bg-gray-50">
                                        <td className="p-4">
                                            {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                                        </td>
                                        <td className="p-4 max-w-xs">{leave.reason}</td>
                                        <td className="p-4 text-gray-500 text-sm">{new Date(leave.applied_on).toLocaleDateString()}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${leave.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                                leave.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                                    'bg-red-100 text-red-800'
                                                }`}>
                                                {leave.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm text-gray-600">{leave.admin_remarks || "-"}</td>
                                    </tr>
                                ))}
                                {leaves.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="p-4 text-center text-gray-500">You haven't applied for any leaves yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {activeTab === "PAYROLL" && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="p-4 border-b">
                        <h2 className="text-lg font-semibold">Salary Slips</h2>
                    </div>
                    {loadingPayrolls ? (
                        <p className="p-4 text-gray-500">Loading your payslips...</p>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b">
                                    <th className="p-4 font-medium text-gray-600">Month</th>
                                    <th className="p-4 font-medium text-gray-600">Base Salary</th>
                                    <th className="p-4 font-medium text-gray-600">Deductions</th>
                                    <th className="p-4 font-medium text-gray-600">Net Payable</th>
                                    <th className="p-4 font-medium text-gray-600">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payrolls.map(pay => (
                                    <tr key={pay.id} className="border-b hover:bg-gray-50">
                                        <td className="p-4">{new Date(pay.month).toLocaleString('default', { month: 'long', year: 'numeric' })}</td>
                                        <td className="p-4 text-gray-600">${pay.base_salary}</td>
                                        <td className="p-4 text-red-500">-${pay.deductions}</td>
                                        <td className="p-4 font-bold text-gray-800">${pay.net_payable}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${pay.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                                                }`}>
                                                {pay.status}
                                            </span>
                                            {pay.paid_on && <div className="text-xs text-gray-400 mt-1">on {new Date(pay.paid_on).toLocaleDateString()}</div>}
                                        </td>
                                    </tr>
                                ))}
                                {payrolls.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="p-4 text-center text-gray-500">No payslips found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {isLeaveModalOpen && (
                <Modal onClose={() => setIsLeaveModalOpen(false)} title="Apply for Leave">
                    <form onSubmit={handleSubmitLeave} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full border p-2 rounded-lg"
                                    value={leaveForm.start_date}
                                    onChange={e => setLeaveForm({ ...leaveForm, start_date: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full border p-2 rounded-lg"
                                    value={leaveForm.end_date}
                                    onChange={e => setLeaveForm({ ...leaveForm, end_date: e.target.value })}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Leave</label>
                            <textarea
                                required
                                rows={4}
                                className="w-full border p-2 rounded-lg"
                                placeholder="Please provide details..."
                                value={leaveForm.reason}
                                onChange={e => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                            />
                        </div>
                        <div className="flex justify-end space-x-3 mt-6">
                            <button type="button" onClick={() => setIsLeaveModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                                Cancel
                            </button>
                            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                Submit Application
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    )
}
