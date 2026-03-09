export default function Loading() {
    return (
        <div className="max-w-6xl mx-auto p-8 animate-pulse">
            <div className="h-8 bg-gray-200 rounded-lg w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-100 rounded-lg w-1/2 mb-8"></div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-32 bg-gray-50 rounded-2xl border-2 border-gray-100"></div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 h-64 bg-white rounded-2xl border border-gray-100"></div>
                <div className="h-64 bg-white rounded-2xl border border-gray-100"></div>
            </div>
        </div>
    )
}
