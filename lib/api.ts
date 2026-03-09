// Read from env var so the URL is configurable per environment.
// Falls back to the LAN IP for local development.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.145:8000"

// ---------------------------------------------------------------------------
// Internal helpers for token refresh
// ---------------------------------------------------------------------------

let _isRefreshing = false
let _pendingCallbacks: Array<(token: string | null) => void> = []

function onRefreshed(token: string | null) {
  _pendingCallbacks.forEach((cb) => cb(token))
  _pendingCallbacks = []
}

async function getStoredToken(): Promise<string | null> {
  if (typeof window !== "undefined") {
    return localStorage.getItem("access_token")
  }
  // Server-side: read from cookies via next/headers
  try {
    const { cookies } = await import("next/headers")
    const cookieStore = await cookies()
    return cookieStore.get("access_token")?.value ?? null
  } catch {
    return null
  }
}

async function getStoredRefresh(): Promise<string | null> {
  if (typeof window !== "undefined") {
    return localStorage.getItem("refresh_token")
  }
  return null
}

async function attemptTokenRefresh(): Promise<string | null> {
  const refresh = await getStoredRefresh()
  if (!refresh) return null

  try {
    const res = await fetch(`${API_URL}/api/users/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    })
    if (!res.ok) return null
    const data = await res.json()
    const newAccess: string = data.access
    localStorage.setItem("access_token", newAccess)
    // Update cookie as well
    document.cookie = `access_token=${newAccess}; path=/; max-age=86400; SameSite=Lax`
    return newAccess
  } catch {
    return null
  }
}

// ---------------------------------------------------------------------------
// Core fetch wrapper
// ---------------------------------------------------------------------------

export async function apiFetch<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getStoredToken()

  const makeRequest = async (accessToken: string | null): Promise<Response> =>
    fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        ...options.headers,
      },
    })

  let res = await makeRequest(token)

  // Auto-refresh on 401 — only once per concurrent burst
  if (res.status === 401) {
    const refreshToken = await getStoredRefresh()
    if (!refreshToken) {
      // No refresh token — propagate the 401
      const data = await res.json().catch(() => ({}))
      throw new Error(data?.detail || "Unauthorised — please log in again")
    }

    if (_isRefreshing) {
      // Wait for the ongoing refresh to complete
      const newToken = await new Promise<string | null>((resolve) => {
        _pendingCallbacks.push(resolve)
      })
      if (!newToken) throw new Error("Session expired — please log in again")
      res = await makeRequest(newToken)
    } else {
      _isRefreshing = true
      const newToken = await attemptTokenRefresh()
      _isRefreshing = false
      onRefreshed(newToken)

      if (!newToken) {
        // Refresh failed — clear session and redirect
        if (typeof window !== "undefined") {
          localStorage.removeItem("access_token")
          localStorage.removeItem("refresh_token")
          localStorage.removeItem("userRole")
          localStorage.removeItem("activeSchoolId")
          document.cookie = "access_token=; path=/; max-age=0"
          window.location.href = "/login"
        }
        throw new Error("Session expired — please log in again")
      }

      res = await makeRequest(newToken)
    }
  }

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(
      data?.detail || data?.message || `Request failed: ${res.status}`
    )
  }

  return data as T
}
