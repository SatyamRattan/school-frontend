"use client"

import { useEffect, useState } from "react"
import { fetchLibraryBooks, LibraryBook } from "@/lib/services"
import AddBookForm from "../../components/AddBookForm"

export default function LibraryDashboardPage() {
    const [books, setBooks] = useState<LibraryBook[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [showForm, setShowForm] = useState(false)
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [searchQuery, setSearchQuery] = useState("")

    useEffect(() => {
        loadBooks()
    }, [page, searchQuery])

    async function loadBooks() {
        setLoading(true)
        try {
            const data = await fetchLibraryBooks(page, 20, { search: searchQuery })
            setBooks(data.results)
            setTotalPages(Math.ceil(data.count / 20))
            setError("")
        } catch (err) {
            setError("Failed to fetch library inventory.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-7xl mx-auto pb-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Library Catalog</h1>
                    <p className="text-gray-500 font-medium italic mt-1 text-sm">Manage physical book inventory and allocations</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-600 transition-all shadow-lg shadow-gray-200 active:scale-95"
                >
                    + Add New Book
                </button>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <span className="absolute left-4 top-2.5 text-gray-400">🔍</span>
                    <input
                        type="text"
                        placeholder="Search by book title or author..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value)
                            setPage(1)
                        }}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 outline-none transition-all font-medium text-sm"
                    />
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm border border-red-100 font-medium tracking-tight">
                    ⚠️ {error}
                </div>
            )}

            {showForm && (
                <AddBookForm
                    onClose={() => setShowForm(false)}
                    onSuccess={() => { setShowForm(false); setPage(1); loadBooks(); }}
                />
            )}

            {/* Inventory Grid */}
            {loading ? (
                <div className="text-center py-20 text-gray-400 animate-pulse font-black uppercase tracking-widest text-xs">Scanning Shelves...</div>
            ) : books.length === 0 ? (
                <div className="bg-white rounded-3xl p-20 text-center border-2 border-dashed border-gray-100">
                    <span className="text-6xl mb-6 block">📚</span>
                    <h3 className="text-xl font-bold text-gray-800">No books found</h3>
                    <p className="text-gray-500 mt-2 text-sm">Update your search or register a new book to the library.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {books.map(book => (
                        <div key={book.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -mr-4 -mt-4 opacity-50 group-hover:scale-110 transition-transform"></div>

                            <div className="relative z-10">
                                <span className="inline-block bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded mb-4">Book ID: #{book.id}</span>
                                <h3 className="font-black text-gray-900 text-lg leading-tight mb-1 group-hover:text-blue-600 transition-colors">{book.title}</h3>
                                <p className="text-sm font-medium text-gray-500 mb-6">{book.author}</p>

                                <div className="flex items-center justify-between border-t pt-4">
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Available Copies</span>
                                    <span className="font-black text-lg text-gray-900">{book.quantity}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center mt-10 gap-2">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(p => p - 1)}
                        className="px-4 py-2 border rounded-xl text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                        Previous
                    </button>
                    <span className="px-4 py-2 text-sm font-medium text-gray-500">
                        Page {page} of {totalPages}
                    </span>
                    <button
                        disabled={page === totalPages}
                        onClick={() => setPage(p => p + 1)}
                        className="px-4 py-2 border rounded-xl text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    )
}
