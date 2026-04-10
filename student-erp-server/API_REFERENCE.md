# EduERP — API Reference

Base URL: `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <JWT_TOKEN>`

---

## Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | Public | Create a new user account |
| POST | `/auth/login` | Public | Login with username + password + role |
| POST | `/auth/logout` | Public | Logout (client deletes token) |
| GET | `/auth/me` | Required | Get current logged-in user |
| PUT | `/auth/change-password` | Required | Change own password |

### POST /auth/login
```json
{ "username": "admin", "password": "admin123", "role": "admin" }
```
Returns: `{ token, user }` — save the token for all subsequent requests.

### POST /auth/register
```json
{ "name": "New User", "username": "newuser", "email": "new@edu.in", "password": "pass123", "role": "student" }
```

---

## Students

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/students` | Required | All | Get all students (paginated) |
| GET | `/students/:id` | Required | All | Get one student by ID |
| POST | `/students` | Required | Admin | Create a student |
| PUT | `/students/:id` | Required | Admin | Update a student |
| DELETE | `/students/:id` | Required | Admin | Delete a student |

Query params for GET /students: `?page=1&limit=10&search=aarav`

### POST /students body
```json
{
  "studentId": "S051",
  "name": "New Student",
  "email": "new@edu.in",
  "department": "Computer Science",
  "year": 1,
  "cgpa": 8.5,
  "status": "Active"
}
```

---

## Courses

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/courses` | Required | All | Get all courses |
| GET | `/courses/:id` | Required | All | Get one course |
| POST | `/courses` | Required | Admin | Create a course |
| PUT | `/courses/:id` | Required | Admin | Update a course |
| DELETE | `/courses/:id` | Required | Admin | Delete a course |

Query params: `?page=1&limit=20&department=Computer+Science`

---

## Attendance

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/attendance` | Required | Admin | Mark attendance for a course+date |
| GET | `/attendance` | Required | Admin | Get records by course (+ optional date) |
| GET | `/attendance/summary` | Required | Admin | All students × all courses summary |
| GET | `/attendance/student/:studentId` | Required | All | One student's attendance summary |

### POST /attendance body
```json
{
  "courseId": "<ObjectId>",
  "date": "2026-03-15",
  "records": [
    { "studentId": "<ObjectId>", "status": "Present" },
    { "studentId": "<ObjectId>", "status": "Absent" }
  ]
}
```
Status values: `Present` | `Absent` | `Late`

---

## Grades

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/grades/all` | Required | Admin | All grades (paginated) |
| GET | `/grades` | Required | Admin | Grades by courseId query param |
| GET | `/grades/student/:studentId` | Required | All | All grades for one student |
| PUT | `/grades/:id` | Required | Admin | Update a grade record |

### PUT /grades/:id body
```json
{ "grade": "A+" }
```
Grade values: `A+` | `A` | `B+` | `B` | `C+` | `C` | `D` | `F`

---

## Notices

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/notices` | Required | All | Get all notices (paginated) |
| GET | `/notices/:id` | Required | All | Get one notice |
| POST | `/notices` | Required | Admin | Create a notice |
| DELETE | `/notices/:id` | Required | Admin | Delete a notice |

Query params: `?page=1&limit=10&priority=High&type=Exam`

### POST /notices body
```json
{
  "title": "Exam schedule released",
  "body": "Full description here...",
  "type": "Exam",
  "priority": "High"
}
```
Types: `General` | `Exam` | `Event` | `Academic`
Priorities: `High` | `Medium` | `Low`

---

## Dashboard

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/dashboard/admin` | Required | Admin | Full admin dashboard stats + charts data |
| GET | `/dashboard/student` | Required | Student | Student personal dashboard data |

Admin response includes: stats, recentStudents, recentNotices, deptStats, yearStats, gradeDistribution

Student response includes: student, stats (currentGpa, pastGpa, avgAttendance), grades, gradesBySemester, attendanceSummary, attendanceRecords, recentNotices, enrollments

---

## Settings

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/settings` | Required | Admin | Get all settings |
| GET | `/settings/:key` | Required | All | Get one setting by key |
| PUT | `/settings/:key` | Required | Admin | Update a setting |

Available keys:
- `attendance_threshold` — minimum attendance percentage (default: 75)
- `current_semester` — active semester label (default: "Semester VI")
- `academic_year` — current academic year (default: "2025-26")

### PUT /settings/attendance_threshold body
```json
{ "value": 80 }
```

---

## Enrollments

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/enrollments/student/:studentId` | Required | All | Get all courses a student is enrolled in |
| GET | `/enrollments/course/:courseId` | Required | All | Get all students in a course |

---

## Response format

All responses follow this structure:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { }
}
```

Paginated responses:
```json
{
  "success": true,
  "data": [ ],
  "total": 50,
  "page": 1,
  "limit": 10
}
```

Error responses:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [ { "field": "email", "message": "Invalid email" } ]
}
```

---

## HTTP Status codes used

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad request / invalid ID |
| 401 | Unauthenticated |
| 403 | Forbidden (wrong role) |
| 404 | Not found |
| 409 | Conflict (duplicate) |
| 422 | Validation failed |
| 500 | Server error |

---

## How to test with Postman

1. Import `student-erp.postman_collection.json`
2. Import `student-erp.postman_environment.json`
3. Select **Student ERP — Local** as the active environment
4. Run **Auth → Login (Admin)** first — it auto-saves the JWT token
5. All other requests use `{{JWT_TOKEN}}` automatically
6. Run requests in order: Auth → Dashboard → Students → Courses → Attendance → Grades → Notices → Settings
