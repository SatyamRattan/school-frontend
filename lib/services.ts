import { apiFetch, API_URL } from "./api"

// ── Paginated list shape from DRF DefaultRouter ──────────────────────────────
export interface PaginatedResponse<T> {
    count: number
    next: string | null
    previous: string | null
    results: T[]
}

export interface AnalyticsData {
    counts: {
        students: number
        teachers: number
    }
    finance: {
        total_revenue: number
        monthly_revenue: number
    }
    activity: {
        recent_payments: {
            student: string
            amount: string
            date: string
            type: string
        }[]
    }
    charts: {
        attendance: {
            labels: string[]
            data: number[]
        }
    }
}

export interface StudentRisk {
    id: number
    student: number
    student_name: string
    score: number
    level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    risk_factors: string[]
    ai_recommendations: string
    last_computed: string
}

export interface GradebookEntry {
    id: number
    student: number
    student_name: string
    teacher: number
    teacher_name: string
    classroom: number
    classroom_name: string
    subject: number
    subject_name: string
    title: string
    marks_obtained: string
    max_marks: string
    date: string
}

export interface TeacherPerformance {
    overview: {
        average_score: number
        pass_percentage: number
        total_evaluations: number
        classes_assigned: number
    }
    distribution: {
        labels: string[]
        data: number[]
    }
    trends: {
        classroom: string
        subject: string
        average: number
    }[]
}

// DRF returns a plain array when no DEFAULT_PAGINATION_CLASS is set.
// This normalises both formats so all service functions work either way.
function normalizePaginated<T>(data: PaginatedResponse<T> | T[]): PaginatedResponse<T> {
    if (Array.isArray(data)) {
        return { count: data.length, next: null, previous: null, results: data }
    }
    return data
}

// ── Students ──────────────────────────────────────────────────────────────────
export interface Parent {
    id: number
    first_name: string
    last_name: string
    email: string
    phone_number: string
    occupation: string
}

export interface Student {
    id: number
    full_name: string
    first_name: string
    last_name: string
    admission_number: string
    gender: string
    is_active: boolean
    joining_date: string
    date_of_birth: string
    school_id: number
    classroom: number | null
    classroom_name?: string
    parent_details?: Parent
}

export async function fetchStudents(
    page = 1,
    pageSize = 20,
    filters: Record<string, string | number | boolean> = {}
): Promise<PaginatedResponse<Student>> {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") params.append(key, String(val))
    })
    const data = await apiFetch<PaginatedResponse<Student> | Student[]>(
        `/api/students/records/?${params.toString()}`
    )
    return normalizePaginated(data)
}

export async function fetchStudentsByClassroom(classroom: number | string): Promise<Student[]> {
    const data = await apiFetch<PaginatedResponse<Student> | Student[]>(
        `/api/students/records/?classroom=${classroom}`
    )
    return normalizePaginated(data).results
}

export async function getStudent(id: string | number): Promise<Student> {
    return apiFetch<Student>(`/api/students/records/${id}/`)
}

export async function getStudentCount(): Promise<number> {
    const data = await apiFetch<PaginatedResponse<Student> | Student[]>("/api/students/records/")
    return normalizePaginated(data).count
}

export interface CreateStudentPayload {
    first_name: string
    last_name: string
    admission_number: string
    date_of_birth: string
    gender: "M" | "F" | "O"
    parent: number
    classroom?: number | null
}

export async function createStudent(payload: CreateStudentPayload): Promise<Student> {
    return apiFetch<Student>("/api/students/records/", {
        method: "POST",
        body: JSON.stringify(payload),
    })
}

// ── Teachers ──────────────────────────────────────────────────────────────────
export interface Teacher {
    id: number
    full_name: string
    first_name: string
    last_name: string
    employee_id: string
    email: string
    phone_number: string
    qualification: string
    subject_specialization: string
    date_of_joining: string
    is_active: boolean
    school_id: number
}

export async function fetchTeachers(
    page = 1,
    pageSize = 20,
    filters: Record<string, string | number | boolean> = {}
): Promise<PaginatedResponse<Teacher>> {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") params.append(key, String(val))
    })
    const data = await apiFetch<PaginatedResponse<Teacher> | Teacher[]>(
        `/api/teachers/staff/?${params.toString()}`
    )
    return normalizePaginated(data)
}

export async function getTeacherCount(): Promise<number> {
    const data = await apiFetch<PaginatedResponse<Teacher> | Teacher[]>("/api/teachers/staff/")
    return normalizePaginated(data).count
}

export interface CreateTeacherPayload {
    first_name: string
    last_name: string
    employee_id: string
    email: string
    phone_number: string
    qualification: string
    date_of_joining: string
}

export async function createTeacher(payload: CreateTeacherPayload): Promise<Teacher> {
    return apiFetch<Teacher>("/api/teachers/staff/", {
        method: "POST",
        body: JSON.stringify(payload),
    })
}

export async function getTeacher(id: string | number): Promise<Teacher> {
    return apiFetch<Teacher>(`/api/teachers/staff/${id}/`)
}

export interface CreateClassroomPayload {
    name: string
    section: string
    class_teacher?: number | null
}

export async function createClassroom(payload: CreateClassroomPayload): Promise<Classroom> {
    return apiFetch<Classroom>("/api/academics/classrooms/", {
        method: "POST",
        body: JSON.stringify(payload),
    })
}

export async function getClassroom(id: string | number): Promise<Classroom> {
    return apiFetch<Classroom>(`/api/academics/classrooms/${id}/`)
}

// ── Finance ───────────────────────────────────────────────────────────────────
export interface FeePayment {
    id: number
    student_name: string
    fee_type_name: string
    amount_paid: string
    payment_method: string
    payment_date: string
    status: string
}

export async function fetchFeePayments(
    page = 1,
    pageSize = 20,
    filters: Record<string, string | number | boolean> = {}
): Promise<PaginatedResponse<FeePayment>> {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") params.append(key, String(val))
    })
    const data = await apiFetch<PaginatedResponse<FeePayment> | FeePayment[]>(
        `/api/finance/payments/?${params.toString()}`
    )
    return normalizePaginated(data)
}

export async function getTotalRevenue(): Promise<number> {
    const data = await apiFetch<PaginatedResponse<FeePayment> | FeePayment[]>("/api/finance/payments/")
    const norm = normalizePaginated(data)
    return norm.results.reduce((sum, p) => sum + parseFloat(p.amount_paid || "0"), 0)
}

// ── Academics ─────────────────────────────────────────────────────────────────
export interface Classroom {
    id: number
    name: string
    grade: string
    section: string
    school_id: number
}

export async function fetchClassroomsAll(): Promise<Classroom[]> {
    const data = await apiFetch<PaginatedResponse<Classroom> | Classroom[]>('/api/academics/classrooms/?page_size=1000')
    return normalizePaginated(data).results
}

export interface Subject {
    id: number
    name: string
    code: string
    school_id: number
}

export interface FeeStructure {
    id: number
    school: number
    fee_type: number
    fee_type_name: string
    classroom: number | null
    classroom_name?: string
    academic_year: string
    amount: string
    due_date: string
}

export async function fetchFeeStructures(
    filters: Record<string, string | number | boolean> = {}
): Promise<PaginatedResponse<FeeStructure>> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") params.append(key, String(val))
    })
    const data = await apiFetch<PaginatedResponse<FeeStructure> | FeeStructure[]>(
        `/api/finance/structures/?${params.toString()}`
    )
    return normalizePaginated(data)
}

// ── Management ───────────────────────────────────────────────────────────────
export interface School {
    id: number
    name: string
    code: string
    is_active: boolean
    created_at: string
}

export async function fetchSchools(): Promise<PaginatedResponse<School>> {
    const data = await apiFetch<PaginatedResponse<School> | School[]>("/api/management/schools/")
    return normalizePaginated(data)
}

export async function deleteSchool(id: number): Promise<void> {
    await apiFetch(`/api/management/schools/${id}/`, { method: "DELETE" })
}

export interface Exam {
    id: number
    name: string
    start_date: string
    end_date: string
    school_id: number
}

export interface ExamResult {
    id: number
    student: number
    student_name: string
    exam: number
    exam_name: string
    subject: number
    subject_name: string
    marks_obtained: string
    max_marks: string
}

export async function fetchClassrooms(
    page = 1,
    pageSize = 20,
    filters: Record<string, string | number | boolean> = {}
): Promise<PaginatedResponse<Classroom>> {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") params.append(key, String(val))
    })
    const data = await apiFetch<PaginatedResponse<Classroom> | Classroom[]>(
        `/api/academics/classrooms/?${params.toString()}`
    )
    return normalizePaginated(data)
}

export async function fetchSubjects(
    page = 1,
    pageSize = 20,
    filters: Record<string, string | number | boolean> = {}
): Promise<PaginatedResponse<Subject>> {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") params.append(key, String(val))
    })
    const data = await apiFetch<PaginatedResponse<Subject> | Subject[]>(
        `/api/academics/subjects/?${params.toString()}`
    )
    return normalizePaginated(data)
}

export async function getClassroomCount(): Promise<number> {
    const data = await apiFetch<PaginatedResponse<Classroom> | Classroom[]>("/api/academics/classrooms/")
    return normalizePaginated(data).count
}

export async function getSubjectCount(): Promise<number> {
    const data = await apiFetch<PaginatedResponse<Subject> | Subject[]>("/api/academics/subjects/")
    return normalizePaginated(data).count
}

export async function fetchExams(
    page = 1,
    pageSize = 20,
    filters: Record<string, string | number | boolean> = {}
): Promise<PaginatedResponse<Exam>> {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") params.append(key, String(val))
    })
    const data = await apiFetch<PaginatedResponse<Exam> | Exam[]>(
        `/api/academics/exams/?${params.toString()}`
    )
    return normalizePaginated(data)
}

export async function createExam(payload: Partial<Exam>): Promise<Exam> {
    return apiFetch<Exam>("/api/academics/exams/", {
        method: "POST",
        body: JSON.stringify(payload),
    })
}

export async function fetchExamResults(
    filters: Record<string, string | number | boolean> = {}
): Promise<PaginatedResponse<ExamResult>> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") params.append(key, String(val))
    })
    const data = await apiFetch<PaginatedResponse<ExamResult> | ExamResult[]>(
        `/api/academics/exam-results/?${params.toString()}`
    )
    return normalizePaginated(data)
}

export async function markBulkResults(payload: Partial<ExamResult>[]): Promise<{ message: string }> {
    return apiFetch("/api/academics/exam-results/bulk_update/", {
        method: "POST",
        body: JSON.stringify(payload),
    })
}


export async function downloadReportCard(studentId: number): Promise<void> {
    const res = await fetch(`${API_URL}/api/academics/reports/student/${studentId}/`, {
        method: "GET",
        credentials: "include",
    })

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || "Failed to download report card")
    }

    const blob = await res.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `Report_Card_${studentId}.pdf`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(url)
}

export interface LibraryBook {
    id: number
    title: string
    author: string
    quantity: number
}

export async function fetchLibraryBooks(page: number = 1, pageSize: number = 10, filters?: Record<string, string>): Promise<PaginatedResponse<LibraryBook>> {
    const query = new URLSearchParams({ page: String(page), page_size: String(pageSize), ...filters })
    return apiFetch<PaginatedResponse<LibraryBook>>(`/api/academics/library/?${query}`)
}

export async function createLibraryBook(data: Partial<LibraryBook>): Promise<LibraryBook> {
    return apiFetch<LibraryBook>("/api/academics/library/", {
        method: "POST",
        body: JSON.stringify(data),
    })
}

export interface TransportRoute {
    id: number
    route_name: string
    vehicle_number: string
    driver_name: string
    driver_phone: string
}

export async function fetchTransportRoutes(page: number = 1, pageSize: number = 10, filters?: Record<string, string>): Promise<PaginatedResponse<TransportRoute>> {
    const query = new URLSearchParams({ page: String(page), page_size: String(pageSize), ...filters })
    return apiFetch<PaginatedResponse<TransportRoute>>(`/api/academics/transport/?${query}`)
}

export async function createTransportRoute(data: Partial<TransportRoute>): Promise<TransportRoute> {
    return apiFetch<TransportRoute>("/api/academics/transport/", {
        method: "POST",
        body: JSON.stringify(data),
    })
}

// ---------------------------------------------------------------------------
// NOTIFICATIONS LAYER
// ---------------------------------------------------------------------------

export async function sendBulkNotification(data: {
    title: string
    message: string
    target_role?: string
    target_classroom?: number
    channels: string[]
}): Promise<{ message: string; dispatched_count: number }> {
    return apiFetch<{ message: string; dispatched_count: number }>("/api/notifications/bulk_send/", {
        method: "POST",
        body: JSON.stringify(data),
    })
}

// ---------------------------------------------------------------------------
// ANALYTICS LAYER (Dashboards)
// ---------------------------------------------------------------------------

export async function fetchAnalytics(): Promise<AnalyticsData> {
    return apiFetch<AnalyticsData>("/api/analytics/dashboard/")
}

export async function fetchStudentRisks(
    schoolId?: string | number
): Promise<PaginatedResponse<StudentRisk>> {
    const params = schoolId ? `?school_id=${schoolId}` : ""
    const data = await apiFetch<PaginatedResponse<StudentRisk> | StudentRisk[]>(
        `/api/analytics/ai/risks/${params}`
    )
    return normalizePaginated(data)
}


export interface TeacherAssignment {
    id: number
    teacher: number
    classroom: number
    subject: number
    teacher_name: string
    subject_name: string
    classroom_name: string
}

export async function fetchMyAssignments(): Promise<TeacherAssignment[]> {
    const data = await apiFetch<PaginatedResponse<TeacherAssignment> | TeacherAssignment[]>(
        "/api/academics/teacher-assignments/"
    )
    return normalizePaginated(data).results
}

export async function fetchGradebookEntries(
    filters: Record<string, string | number | boolean> = {}
): Promise<PaginatedResponse<GradebookEntry>> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") params.append(key, String(val))
    })
    const data = await apiFetch<PaginatedResponse<GradebookEntry> | GradebookEntry[]>(
        `/api/academics/gradebook/?${params.toString()}`
    )
    return normalizePaginated(data)
}

export async function bulkUploadMarks(file: File, examId: number, subjectId: number): Promise<{ message: string }> {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('exam_id', String(examId))
    formData.append('subject_id', String(subjectId))

    const res = await fetch(`${API_URL}/api/academics/marks/bulk-upload/`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
    })

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || "Bulk upload failed")
    }

    return res.json()
}

export async function downloadMarksTemplate(classroomId?: number): Promise<void> {
    const params = classroomId ? `?classroom_id=${classroomId}` : ""
    const res = await fetch(`${API_URL}/api/academics/marks/bulk-upload/template/${params}`, {
        method: 'GET',
        credentials: 'include',
    })

    if (!res.ok) throw new Error("Failed to download template")

    const blob = await res.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `marks_template.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
}

export async function fetchTeacherPerformance(): Promise<TeacherPerformance> {
    return apiFetch<TeacherPerformance>("/api/academics/teacher/performance/")
}

// ── Attendance ────────────────────────────────────────────────────────────────
export interface AttendanceRecord {
    id: number
    student: number
    student_name?: string
    date: string
    status: string
    remarks?: string
}

export async function getStudentAttendanceCount(): Promise<number> {
    const data = await apiFetch<PaginatedResponse<AttendanceRecord> | AttendanceRecord[]>(
        "/api/students/attendance/"
    )
    return normalizePaginated(data).count
}

export interface BulkAttendancePayload {
    student: number
    date: string
    status: "PRESENT" | "ABSENT" | "LEAVE"
    remarks?: string
}

export async function markBulkAttendance(records: BulkAttendancePayload[]): Promise<{ message: string }> {
    return apiFetch("/api/students/attendance/bulk_mark/", {
        method: "POST",
        body: JSON.stringify(records)
    })
}

// ── Role Specific Fetchers ───────────────────────────────────────────────────

export interface FeeDue {
    id: number
    fee_type_name: string
    total_amount: string | number
    paid_amount: string | number
    due_amount: string | number
    due_date: string
    academic_year: string
}

export async function fetchMyDues(studentId?: string | number): Promise<FeeDue[]> {
    const params = studentId ? `?student_id=${studentId}` : ""
    return apiFetch<FeeDue[]>(`/api/finance/payments/my_dues/${params}`)
}

export interface CreatePaymentPayload {
    student: number
    fee_structure: number
    amount_paid: number | string
    payment_method: "CASH" | "ONLINE" | "CHEQUE" | "BANK_TRANSFER"
    transaction_id?: string
    remarks?: string
}

export async function createPayment(payload: CreatePaymentPayload): Promise<FeePayment> {
    return apiFetch<FeePayment>("/api/finance/payments/", {
        method: "POST",
        body: JSON.stringify(payload)
    })
}

export async function fetchMyProfile(): Promise<Student | null> {
    const data = await apiFetch<PaginatedResponse<Student> | Student[]>("/api/students/records/")
    const norm = normalizePaginated(data)
    return norm.results[0] || null
}

export async function fetchMyChildren(): Promise<Student[]> {
    const data = await apiFetch<PaginatedResponse<Student> | Student[]>("/api/students/records/")
    return normalizePaginated(data).results
}

export async function fetchMyAttendance(): Promise<AttendanceRecord[]> {
    const data = await apiFetch<PaginatedResponse<AttendanceRecord> | AttendanceRecord[]>(
        "/api/students/attendance/"
    )
    return normalizePaginated(data).results
}

export async function fetchMyResults(): Promise<ExamResult[]> {
    const data = await apiFetch<PaginatedResponse<ExamResult> | ExamResult[]>(
        "/api/academics/exam-results/"
    )
    return normalizePaginated(data).results
}

// ── Parent Portal ─────────────────────────────────────────────────────────────
export interface BehaviorReport {
    id: number
    student: number
    student_name: string
    teacher_name: string
    incident_type: 'GOOD' | 'BAD' | 'NEUTRAL'
    incident_type_display: string
    comment: string
    date: string
}

export interface ConversationMessage {
    id: number
    sender: number
    sender_name: string
    sender_role: string
    text: string
    timestamp: string
}

export interface Conversation {
    id: number
    created_at: string
    last_message: { text: string; timestamp: string } | null
    other_participant: { id: number; name: string; role: string } | null
}

export async function fetchParentBehavior(studentId?: number): Promise<BehaviorReport[]> {
    const params = studentId ? `?student_id=${studentId}` : ''
    const data = await apiFetch<PaginatedResponse<BehaviorReport> | BehaviorReport[]>(
        `/api/parent/behavior-log/${params}`
    )
    return normalizePaginated(data).results
}

export async function fetchConversations(): Promise<Conversation[]> {
    const data = await apiFetch<PaginatedResponse<Conversation> | Conversation[]>('/api/messaging/')
    return normalizePaginated(data).results
}

export async function fetchMessages(conversationId: number): Promise<ConversationMessage[]> {
    return apiFetch<ConversationMessage[]>(`/api/messaging/${conversationId}/messages/`)
}

export async function sendMessage(conversationId: number, text: string): Promise<ConversationMessage> {
    return apiFetch<ConversationMessage>(`/api/messaging/${conversationId}/messages/`, {
        method: 'POST',
        body: JSON.stringify({ text }),
    })
}

export async function startConversation(teacherId: number): Promise<Conversation> {
    return apiFetch<Conversation>('/api/messaging/', {
        method: 'POST',
        body: JSON.stringify({ teacher_id: teacherId }),
    })
}

export interface Notification {
    id: number
    title: string
    message: string
    notification_type: "FEE_DUE" | "EXAM_RESULT" | "GENERAL"
    is_read: boolean
    created_at: string
}

export async function fetchNotifications(): Promise<Notification[]> {
    const data = await apiFetch<PaginatedResponse<Notification> | Notification[]>(
        "/api/notifications/"
    )
    return normalizePaginated(data).results
}

export async function markNotificationRead(id: number): Promise<void> {
    await apiFetch(`/api/notifications/${id}/read/`, { method: "PATCH" })
}

export async function markAllNotificationsRead(): Promise<void> {
    await apiFetch("/api/notifications/read_all/", { method: "PATCH" })
}

// ---------------------------------------------------------------------------
// HR & PAYROLL MANAGEMENT (Phase 3)
// ---------------------------------------------------------------------------

export interface StaffLeave {
    id: number
    school: number
    teacher: number
    teacher_name: string
    start_date: string
    end_date: string
    reason: string
    status: "PENDING" | "APPROVED" | "REJECTED"
    applied_on: string
    reviewed_on: string | null
    admin_remarks: string | null
}

export interface Payroll {
    id: number
    school: number
    teacher: number
    teacher_name: string
    month: string
    base_salary: string
    deductions: string
    net_payable: string
    status: "PENDING" | "PAID"
    paid_on: string | null
}

export async function fetchStaffLeaves(page: number = 1, pageSize: number = 10, filters?: Record<string, string>): Promise<PaginatedResponse<StaffLeave>> {
    const query = new URLSearchParams({ page: String(page), page_size: String(pageSize), ...filters })
    return apiFetch<PaginatedResponse<StaffLeave>>(`/api/teachers/leaves/?${query}`)
}

export async function createStaffLeave(data: Partial<StaffLeave>): Promise<StaffLeave> {
    return apiFetch<StaffLeave>("/api/teachers/leaves/", {
        method: "POST",
        body: JSON.stringify(data),
    })
}

export async function approveStaffLeave(id: number, status: "APPROVED" | "REJECTED", admin_remarks: string = ""): Promise<{ message: string }> {
    return apiFetch<{ message: string }>(`/api/teachers/leaves/${id}/approve/`, {
        method: "PATCH",
        body: JSON.stringify({ status, admin_remarks })
    })
}

export async function fetchPayrolls(page: number = 1, pageSize: number = 10, filters?: Record<string, string>): Promise<PaginatedResponse<Payroll>> {
    const query = new URLSearchParams({ page: String(page), page_size: String(pageSize), ...filters })
    return apiFetch<PaginatedResponse<Payroll>>(`/api/teachers/payroll/?${query}`)
}

export async function createPayroll(data: Partial<Payroll>): Promise<Payroll> {
    return apiFetch<Payroll>("/api/teachers/payroll/", {
        method: "POST",
        body: JSON.stringify(data),
    })
}

export async function markPayrollPaid(id: number, paid_on: string): Promise<Payroll> {
    return apiFetch<Payroll>(`/api/teachers/payroll/${id}/`, {
        method: "PATCH",
        body: JSON.stringify({ status: "PAID", paid_on })
    })
}

// ---------------------------------------------------------------------------
// CALENDAR & EVENT MANAGEMENT (Phase 3)
// ---------------------------------------------------------------------------

export interface SchoolEvent {
    id: number
    school: number
    title: string
    description: string | null
    start_time: string
    end_time: string
    event_type: "HOLIDAY" | "EXAM" | "EXTRA" | "OTHER"
    event_type_display: string
    target_audience: "ALL" | "STAFF" | "STUDENT" | "PARENT"
    target_audience_display: string
}

export async function fetchEvents(filters?: Record<string, string>): Promise<PaginatedResponse<SchoolEvent>> {
    const query = new URLSearchParams({ page: "1", page_size: "100", ...filters })
    return apiFetch<PaginatedResponse<SchoolEvent>>(`/api/academics/events/?${query}`)
}

export async function createEvent(data: Partial<SchoolEvent>): Promise<SchoolEvent> {
    return apiFetch<SchoolEvent>("/api/academics/events/", {
        method: "POST",
        body: JSON.stringify(data),
    })
}

export async function updateEvent(id: number, data: Partial<SchoolEvent>): Promise<SchoolEvent> {
    return apiFetch<SchoolEvent>(`/api/academics/events/${id}/`, {
        method: "PATCH",
        body: JSON.stringify(data),
    })
}

export async function deleteEvent(id: number): Promise<void> {
    await apiFetch(`/api/academics/events/${id}/`, { method: "DELETE" })
}

