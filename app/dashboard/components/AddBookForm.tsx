"use client"

import { useState } from "react"
import Modal from "./Modal"
import { createLibraryBook } from "@/lib/services"

export default function AddBookForm({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
    const [title, setTitle] = useState("")
    const [author, setAuthor] = useState("")
    const [quantity, setQuantity] = useState(1)

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError("")

        try {
            await createLibraryBook({ title, author, quantity })
            onSuccess()
        } catch (err: any) {
            setError(err.message || "Failed to add book.")
            setLoading(false)
        }
    }

    return (
        <Modal title="Add New Library Book" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="text-red-500 text-sm bg-red-50 p-3 rounded">{error}</div>}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Book Title *</label>
                    <input
                        required
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g. Introduction to Physics"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Author *</label>
                    <input
                        required
                        type="text"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g. Isaac Newton"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity/Copies *</label>
                    <input
                        required
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                    />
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
                        {loading ? "Saving..." : "Add Book"}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
