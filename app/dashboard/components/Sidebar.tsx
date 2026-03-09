"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { logout, UserMe } from "@/lib/auth"

interface SidebarProps {
    user: UserMe | null
    navLinks: { label: string; href: string }[]
}

export default function Sidebar({ user, navLinks }: SidebarProps) {
    const pathname = usePathname()
    const router = useRouter()

    function handleLogout() {
        logout()
        router.push("/login")
    }

    return (
        <aside className="w-64 bg-blue-900 text-white flex flex-col">
            <div className="p-6 border-b border-blue-800">
                <h1 className="text-xl font-bold tracking-tight">🏫 School SMS</h1>
                {user && (
                    <div className="mt-3">
                        <p className="text-sm font-medium truncate">
                            {user.first_name || user.username}
                        </p>
                        <span className="inline-block mt-1 text-xs bg-blue-600 px-2 py-0.5 rounded uppercase tracking-wide">
                            {user.role.replace("_", " ")}
                        </span>
                    </div>
                )}
            </div>

            <nav className="flex-1 p-4 space-y-1">
                {navLinks.map((link) => {
                    const isActive = pathname === link.href || pathname.startsWith(link.href + "/")
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`flex items-center gap-2 px-3 py-2 rounded text-sm font-medium transition-colors ${isActive
                                ? "bg-blue-700 text-white"
                                : "text-blue-200 hover:bg-blue-800 hover:text-white"
                                }`}
                        >
                            {link.label}
                        </Link>
                    )
                })}
            </nav>

            <div className="p-4 border-t border-blue-800">
                <button
                    onClick={handleLogout}
                    className="w-full text-sm text-blue-200 hover:text-white hover:bg-blue-800 px-3 py-2 rounded transition-colors text-left"
                >
                    ← Logout
                </button>
            </div>
        </aside>
    )
}
