"use client"

import { useState } from "react"
import Modal from "./Modal"
import { createTransportRoute } from "@/lib/services"

export default function AddRouteForm({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
    const [routeName, setRouteName] = useState("")
    const [vehicleNumber, setVehicleNumber] = useState("")
    const [driverName, setDriverName] = useState("")
    const [driverPhone, setDriverPhone] = useState("")

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError("")

        try {
            await createTransportRoute({
                route_name: routeName,
                vehicle_number: vehicleNumber,
                driver_name: driverName,
                driver_phone: driverPhone
            })
            onSuccess()
        } catch (err: any) {
            setError(err.message || "Failed to add route.")
            setLoading(false)
        }
    }

    return (
        <Modal title="Register New Transport Route" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="text-red-500 text-sm bg-red-50 p-3 rounded">{error}</div>}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Route Name / Area *</label>
                    <input
                        required
                        type="text"
                        value={routeName}
                        onChange={(e) => setRouteName(e.target.value)}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g. Downtown Loop 1"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle License Plate *</label>
                    <input
                        required
                        type="text"
                        value={vehicleNumber}
                        onChange={(e) => setVehicleNumber(e.target.value)}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 uppercase"
                        placeholder="e.g. DL-1C-AA-1111"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Driver Name *</label>
                        <input
                            required
                            type="text"
                            value={driverName}
                            onChange={(e) => setDriverName(e.target.value)}
                            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g. John Doe"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Driver Phone *</label>
                        <input
                            required
                            type="tel"
                            value={driverPhone}
                            onChange={(e) => setDriverPhone(e.target.value)}
                            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                            placeholder="+91-9876543210"
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                    >
                        {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
                        {loading ? "Saving..." : "Add Route"}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
