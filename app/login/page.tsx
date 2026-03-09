"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { login, getMe, getRolePath } from "@/lib/auth"

export default function LoginPage() {
    const router = useRouter()

    // Form state
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)

    // UI state
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [fieldErrors, setFieldErrors] = useState({ username: "", password: "" })

    // If already authenticated, skip to dashboard immediately
    useEffect(() => {
        const token = localStorage.getItem("access_token")
        const role = localStorage.getItem("userRole")
        if (token && role) {
            router.replace(getRolePath(role))
        }
    }, [router])

    // ---------------------------------------------------------------------------
    // Client-side validation
    // ---------------------------------------------------------------------------
    function validate(): boolean {
        const errs = { username: "", password: "" }
        if (!username.trim()) errs.username = "Username is required"
        if (!password) errs.password = "Password is required"
        setFieldErrors(errs)
        return !errs.username && !errs.password
    }

    // ---------------------------------------------------------------------------
    // Submit handler
    // ---------------------------------------------------------------------------
    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError("")
        if (!validate()) return

        setLoading(true)
        try {
            await login(username.trim(), password)
            const user = await getMe()
            localStorage.setItem("userRole", user.role)
            // Use full page reload so the access cookie is sent with the
            // server request when rendering the dashboard (avoids RSC timing issue)
            window.location.href = getRolePath(user.role)
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Login failed. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    // ---------------------------------------------------------------------------
    // Render
    // ---------------------------------------------------------------------------
    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f2744 100%)" }}>

            {/* Decorative blobs */}
            <div style={{
                position: "absolute", top: -120, left: -120, width: 400, height: 400,
                borderRadius: "50%", background: "rgba(59,130,246,0.15)", filter: "blur(80px)", pointerEvents: "none"
            }} />
            <div style={{
                position: "absolute", bottom: -100, right: -80, width: 350, height: 350,
                borderRadius: "50%", background: "rgba(99,102,241,0.15)", filter: "blur(80px)", pointerEvents: "none"
            }} />

            {/* Card */}
            <div style={{
                width: "100%", maxWidth: 420, margin: "0 16px",
                background: "rgba(255,255,255,0.07)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 20,
                padding: "40px 36px",
                boxShadow: "0 32px 64px rgba(0,0,0,0.4)",
            }}>

                {/* Logo / Brand */}
                <div style={{ textAlign: "center", marginBottom: 32 }}>
                    <div style={{
                        display: "inline-flex", alignItems: "center", justifyContent: "center",
                        width: 60, height: 60, borderRadius: 16,
                        background: "linear-gradient(135deg, #3b82f6, #6366f1)",
                        marginBottom: 16, fontSize: 28,
                        boxShadow: "0 8px 24px rgba(99,102,241,0.4)"
                    }}>🏫</div>
                    <h1 style={{ color: "#fff", fontSize: 26, fontWeight: 700, margin: 0, letterSpacing: -0.5 }}>
                        SchoolPad
                    </h1>
                    <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginTop: 6 }}>
                        Sign in to your school dashboard
                    </p>
                </div>

                {/* Global error banner */}
                {error && (
                    <div style={{
                        background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.35)",
                        borderRadius: 10, padding: "10px 14px", marginBottom: 20,
                        display: "flex", alignItems: "flex-start", gap: 10
                    }}>
                        <span style={{ fontSize: 16, marginTop: 1 }}>⚠️</span>
                        <p style={{ color: "#fca5a5", fontSize: 13, margin: 0, lineHeight: 1.5 }}>{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                    {/* Username */}
                    <div style={{ marginBottom: 18 }}>
                        <label style={{ display: "block", color: "rgba(255,255,255,0.7)", fontSize: 13, fontWeight: 600, marginBottom: 6, letterSpacing: 0.3 }}>
                            USERNAME
                        </label>
                        <div style={{ position: "relative" }}>
                            <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 16, opacity: 0.5 }}>👤</span>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                autoComplete="username"
                                value={username}
                                onChange={(e) => { setUsername(e.target.value); setFieldErrors(f => ({ ...f, username: "" })); setError("") }}
                                placeholder="e.g. school_admin"
                                style={{
                                    width: "100%", paddingLeft: 40, paddingRight: 14, paddingTop: 12, paddingBottom: 12,
                                    background: "rgba(255,255,255,0.08)", border: fieldErrors.username ? "1px solid #f87171" : "1px solid rgba(255,255,255,0.15)",
                                    borderRadius: 10, color: "#fff", fontSize: 15, outline: "none", boxSizing: "border-box",
                                    transition: "border-color 0.2s",
                                }}
                                onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                                onBlur={e => (e.currentTarget.style.borderColor = fieldErrors.username ? "#f87171" : "rgba(255,255,255,0.15)")}
                            />
                        </div>
                        {fieldErrors.username && (
                            <p style={{ color: "#f87171", fontSize: 12, marginTop: 5 }}>{fieldErrors.username}</p>
                        )}
                    </div>

                    {/* Password */}
                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: "block", color: "rgba(255,255,255,0.7)", fontSize: 13, fontWeight: 600, marginBottom: 6, letterSpacing: 0.3 }}>
                            PASSWORD
                        </label>
                        <div style={{ position: "relative" }}>
                            <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 16, opacity: 0.5 }}>🔒</span>
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); setFieldErrors(f => ({ ...f, password: "" })); setError("") }}
                                placeholder="Enter your password"
                                style={{
                                    width: "100%", paddingLeft: 40, paddingRight: 46, paddingTop: 12, paddingBottom: 12,
                                    background: "rgba(255,255,255,0.08)", border: fieldErrors.password ? "1px solid #f87171" : "1px solid rgba(255,255,255,0.15)",
                                    borderRadius: 10, color: "#fff", fontSize: 15, outline: "none", boxSizing: "border-box",
                                    transition: "border-color 0.2s",
                                }}
                                onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                                onBlur={e => (e.currentTarget.style.borderColor = fieldErrors.password ? "#f87171" : "rgba(255,255,255,0.15)")}
                            />
                            {/* Toggle visibility */}
                            <button
                                type="button"
                                onClick={() => setShowPassword(v => !v)}
                                style={{
                                    position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                                    background: "none", border: "none", cursor: "pointer", padding: 4,
                                    color: "rgba(255,255,255,0.5)", fontSize: 16, lineHeight: 1,
                                }}
                                tabIndex={-1}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? "🙈" : "👁️"}
                            </button>
                        </div>
                        {fieldErrors.password && (
                            <p style={{ color: "#f87171", fontSize: 12, marginTop: 5 }}>{fieldErrors.password}</p>
                        )}
                    </div>

                    {/* Submit */}
                    <button
                        id="login-btn"
                        type="submit"
                        disabled={loading}
                        style={{
                            width: "100%", padding: "13px 0", borderRadius: 10, border: "none",
                            background: loading
                                ? "rgba(99,102,241,0.5)"
                                : "linear-gradient(135deg, #3b82f6, #6366f1)",
                            color: "#fff", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                            boxShadow: loading ? "none" : "0 6px 20px rgba(99,102,241,0.45)",
                            transition: "all 0.2s", letterSpacing: 0.3,
                            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                        }}
                    >
                        {loading ? (
                            <>
                                <span style={{
                                    display: "inline-block", width: 16, height: 16,
                                    border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff",
                                    borderRadius: "50%", animation: "spin 0.7s linear infinite"
                                }} />
                                Signing in…
                            </>
                        ) : "Sign In →"}
                    </button>
                </form>

                {/* Footer note */}
                <p style={{ textAlign: "center", color: "rgba(255,255,255,0.25)", fontSize: 12, marginTop: 28, marginBottom: 0 }}>
                    SchoolPad &copy; {new Date().getFullYear()} — Secure School Management
                </p>
            </div>

            {/* Spinner keyframe */}
            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
                input::placeholder { color: rgba(255,255,255,0.3); }
                input:-webkit-autofill {
                    -webkit-box-shadow: 0 0 0 30px #1e3a5f inset !important;
                    -webkit-text-fill-color: #fff !important;
                }
            `}</style>
        </div>
    )
}
