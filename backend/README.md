# sskatt EMS — Backend Setup Guide

## Prerequisites
- Python 3.10 or higher
- pip

---

## Step 1 — Create Virtual Environment

```bash
cd backend
python -m venv venv
```

**Activate it:**
- Windows: `venv\Scripts\activate`
- Mac/Linux: `source venv/bin/activate`

---

## Step 2 — Install Dependencies

```bash
pip install -r requirements.txt
```

---

## Step 3 — Apply Migrations

```bash
python manage.py migrate
```

---

## Step 4 — Create Admin Superuser

```bash
python manage.py createsuperuser
```

- Email: anything `@sskatt.com` (e.g. `admin@sskatt.com`)
- Full name: `Admin`
- Password: choose a strong password

---

## Step 5 — Run the Backend Server

```bash
python manage.py runserver
```

Backend runs at: **http://localhost:8000**

---

## Step 6 — Run Frontend (separate terminal)

```bash
cd ..
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## API Endpoints Summary

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/auth/login/` | POST | None | Login |
| `/api/auth/register/` | POST | None | Register (email must be @sskatt.com) |
| `/api/auth/me/` | GET/PUT | JWT | Current user profile |
| `/api/auth/employees/` | GET | Admin | List all employees |
| `/api/auth/employees/{id}/status/` | PATCH | Admin | Change status |
| `/api/attendance/` | GET | JWT | Attendance records |
| `/api/attendance/clock-in/` | POST | JWT | Clock in |
| `/api/attendance/clock-out/` | POST | JWT | Clock out |
| `/api/attendance/break-start/` | POST | JWT | Start break |
| `/api/attendance/break-end/` | POST | JWT | End break |
| `/api/attendance/today/` | GET | JWT | Today's record |
| `/api/leaves/` | GET/POST | JWT | Leave requests |
| `/api/leaves/{id}/review/` | PATCH | Admin | Approve/reject |
| `/api/leaves/balance/` | GET | JWT | Leave balance |
| `/api/tasks/` | GET/POST | JWT | Tasks |
| `/api/tasks/{id}/` | PUT/DELETE | JWT | Update/delete task |
| `/api/notifications/` | GET | JWT | Notifications |
| `/api/notifications/{id}/read/` | PATCH | JWT | Mark read |
| `/api/notifications/mark-all-read/` | POST | JWT | Mark all read |
| `/api/announcements/` | GET/POST | JWT | Announcements |
| `/api/announcements/{id}/` | DELETE | Admin | Delete announcement |

---

## Leave Balance (Annual)

| Type | Days |
|------|------|
| Sick Leave | 12 |
| Casual Leave | 12 |
| Paid Leave | 12 |

---

## Django Admin Panel

Go to **http://localhost:8000/admin** and login with your superuser credentials to:
- Manage all employees directly
- View/edit attendance records
- Review leave requests
- See notifications and announcements

---

## Notes

- Only `@sskatt.com` emails can register
- New employee accounts start as **pending** — admin must activate them
- JWT access tokens expire after **8 hours** (auto-refreshed)
- All data stored in `backend/db.sqlite3`
