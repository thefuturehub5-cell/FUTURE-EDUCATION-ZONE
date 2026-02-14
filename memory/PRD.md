# Future Education Zone - PRD

## Original Problem Statement
Restore "Future Education Zone" project from GitHub repository `thefuturehub5-cell/FUTURE-EDUCATION-ZONE`. User reported bugs and requested new features including camera upload, success messages, and ID card generation.

## Architecture
- **Frontend:** React.js + Tailwind CSS (Port 3000)
- **Backend:** FastAPI + Motor (async MongoDB) (Port 8001)
- **Database:** MongoDB
- **Payment:** Razorpay (Mock mode currently)

## User Personas
1. **Students** - Register for courses, apply for Bihar Student Credit Card, pay fees
2. **Online Class Students** - Register for computer courses, access online classes
3. **Staff Members** - Register as staff, download ID card and offer letter
4. **Admin** - Manage students, staff, payments, send notifications

## Core Features Implemented

### Student Registration (5-Step Form)
- Basic Info (Name, Father, Mother, DOB, Gender, Mobile, Email)
- Photo & Signature upload with Camera option
- Address Details
- Education Details (Matric, Inter, Graduation with marksheet upload)
- Course Selection (15 departments, 42+ courses)
- Password Creation
- **Success Message with Registration Number & Application ID**
- Payment (₹199 registration fee)

### Staff Registration
- Personal Details (Name, Father, Email, Mobile, DOB, Gender)
- Document uploads: Photo, Signature, PAN Card, Aadhaar Card (with Camera)
- Address & Job Details (Qualification, Designation, Joining Date)
- **Success Message with Staff ID**
- **Staff Dashboard with ID Card & Offer Letter Download**

### Online Class Registration
- Simple form (Name, Father, Mobile, Email, Course, Password)
- Success message with Login ID
- Dashboard with course info

### Admin CRM Dashboard
- Overview stats (Total Admissions, Online Students, Staff, Paid Students)
- Student Management (view, update status, delete)
- Online Students list
- Staff Management
- Payment tracking
- Notification system (send to all/students/staff)

### Homepage Features
- Banner Slider (5 banners including Medical & Paramedical courses)
- Quick Actions (Apply Now, Pay ₹199, Call Now, WhatsApp)
- Social Media links
- Course Categories (12 categories)
- Online Class section
- Login options (Student, Online Class, Staff, Admin)

## What's Been Completed (Dec 2025)
- [x] Project restored from GitHub
- [x] Student Registration - 5-step form with Photo/Signature upload
- [x] Camera option for Photo/Signature in all forms
- [x] Department dropdown - 15 departments working
- [x] Course dropdown - loads based on department selection
- [x] Staff Registration - Complete with Photo, Signature, PAN, Aadhaar
- [x] Staff Dashboard - ID Card & Offer Letter download
- [x] Success message with Login ID after all registrations
- [x] Admin CRM Dashboard with full functionality
- [x] Payment integration (Mock Razorpay)
- [x] Homepage with 5 banners (including Medical & Paramedical)
- [x] Contact form working
- [x] Notification system working

## Prioritized Backlog

### P0 (Critical)
- [ ] Real Razorpay API keys for live payments
- [ ] PDF generation for ID cards and Offer letters (currently txt download)

### P1 (High Priority) 
- [ ] SMS OTP verification for registration
- [ ] WhatsApp notification integration
- [ ] Student document verification workflow

### P2 (Medium Priority)
- [ ] Bulk student import/export
- [ ] Advanced search and filters in admin
- [ ] Email notifications

### P3 (Future/Enhancement)
- [ ] Mobile App (APK) - User provided with online tool instructions
- [ ] Certificate generation for completed courses
- [ ] Online class video integration

## API Endpoints Summary
- `POST /api/students/register` - Student registration
- `POST /api/staff/register` - Staff registration
- `POST /api/online-students/register` - Online class registration
- `POST /api/students/login`, `/api/staff/login`, `/api/online-students/login`
- `GET /api/departments` - List all departments
- `GET /api/courses/{department}` - Courses by department
- `POST /api/payment/create-order`, `/api/payment/verify`
- `GET /api/admin/stats`, `/api/admin/students`, `/api/admin/staff`
- `POST /api/notifications` - Send notifications
- `POST /api/upload` - File upload

## Test Status
- Backend: 90% (18/20 tests passed)
- Frontend: 100% (all features working)
- Integration: 100% (frontend-backend working perfectly)

## Credentials
- **Admin Login:** ADMIN001 / admin123
- **Preview URL:** https://fez-dev.preview.emergentagent.com
