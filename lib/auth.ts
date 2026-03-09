import { apiFetch, API_URL } from "./api"

export interface UserMe {
  id: number
  username: string
  email: string
  role: string
  first_name?: string
  last_name?: string
}

/* ---------------- LOGIN ---------------- */

export async function login(username: string, password: string) {
  const res = await fetch(`${API_URL}/api/users/auth/login/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ username, password })
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data?.detail || data?.non_field_errors?.[0] || "Invalid credentials")
  }

  if (typeof window !== "undefined") {
    localStorage.setItem("access_token", data.access)
    localStorage.setItem("refresh_token", data.refresh)
    // Also set as a cookie so server components can read it
    document.cookie = `access_token=${data.access}; path=/; max-age=86400; SameSite=Lax`
  }

  return data
}

/* ---------------- GET CURRENT USER ---------------- */

export async function getMe(): Promise<UserMe> {
  return apiFetch<UserMe>("/api/users/auth/me/")
}

/* ---------------- LOGOUT ---------------- */

export function logout() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
    localStorage.removeItem("activeSchoolId")
    localStorage.removeItem("userRole")
    document.cookie = "access_token=; path=/; max-age=0"
  }
}

/* ---------------- ROLE REDIRECT ---------------- */

export function getRolePath(role: string) {
  switch (role) {
    case "SCHOOL_ADMIN":
    case "admin":
      return "/dashboard/admin"
    case "PARENT":
    case "parent":
      return "/dashboard/parent"
    case "TEACHER":
    case "ACCOUNTANT":
    case "teacher":
      return "/dashboard/teacher"
    case "STUDENT":
    case "student":
      return "/dashboard/student"
    case "PLATFORM_ADMIN":
    case "platform":
      return "/dashboard/platform"
    default:
      return "/dashboard/admin" // safe fallback
  }
}

/* ---------------- ACTIVE SCHOOL ---------------- */

export function setActiveSchoolId(id: string | number) {
  if (typeof window !== "undefined") {
    localStorage.setItem("activeSchoolId", String(id))
  }
}



export function getActiveSchoolId() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("activeSchoolId")
  }
  return null
}
