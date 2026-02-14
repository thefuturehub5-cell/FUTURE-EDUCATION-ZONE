# Future Education Zone - PRD

## Original Problem Statement
Restore "Future Education Zone" project from GitHub. User requested bug fixes and features including camera upload, OTP verification, Cloudinary file storage, success messages, and ID card generation.

## Architecture
- **Frontend:** React.js + Tailwind CSS (Port 3000)
- **Backend:** FastAPI + Motor (async MongoDB) (Port 8001)
- **Database:** MongoDB
- **Payment:** Razorpay (Mock mode - keys pending)
- **File Storage:** Cloudinary (configured, keys pending)
- **SMS OTP:** Twilio (configured, keys pending) / Mock mode active

## User Personas
1. **Students** - Register for courses, OTP verify mobile, apply for BSCC, pay fees
2. **Online Class Students** - Register for computer courses
3. **Staff Members** - Register, download ID card and offer letter
4. **Admin** - Manage students, staff, payments, notifications

## What's Been Implemented

### Core Features
- [x] Student Registration - 5-step form with Photo/Signature Camera upload
- [x] Staff Registration - Complete with Photo, Signature, PAN, Aadhaar
- [x] Online Class Registration
- [x] Admin CRM Dashboard with full functionality
- [x] Success message with Login ID after all registrations
- [x] Staff Dashboard - ID Card & Offer Letter download
- [x] Homepage with 5 banners (including Medical/Paramedical)

### New Features Added (Dec 14, 2025)
- [x] **SMS OTP Verification** - Send/Verify OTP for mobile number
  - Twilio integration ready (keys pending)
  - Mock mode working for testing
  - OTP UI in Student Registration form
- [x] **Cloudinary File Storage** - Cloud storage for documents
  - Signed upload support
  - Fallback to MongoDB if Cloudinary not configured
  - Support for images and PDFs

## API Endpoints

### New Endpoints
- `POST /api/otp/send` - Send OTP to mobile number
- `POST /api/otp/verify` - Verify OTP
- `GET /api/cloudinary/signature` - Get signed params for direct upload

### Existing Endpoints
- `POST /api/students/register`, `/api/staff/register`, `/api/online-students/register`
- `POST /api/students/login`, `/api/staff/login`, `/api/online-students/login`
- `GET /api/departments`, `/api/courses/{department}`
- `POST /api/upload` - File upload (Cloudinary + MongoDB fallback)
- `POST /api/payment/create-order`, `/api/payment/verify`
- Admin APIs: `/api/admin/stats`, `/api/admin/students`, etc.

## Environment Variables Required

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=future_education_zone
RAZORPAY_KEY_ID=          # For live payments
RAZORPAY_KEY_SECRET=
CORS_ORIGINS=*
CLOUDINARY_CLOUD_NAME=    # For cloud file storage
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
TWILIO_ACCOUNT_SID=       # For SMS OTP
TWILIO_AUTH_TOKEN=
TWILIO_VERIFY_SERVICE=
```

## How to Get API Keys

### 1. Cloudinary (File Storage)
- URL: https://cloudinary.com (Free: 25GB)
- Dashboard → Copy: Cloud Name, API Key, API Secret

### 2. Twilio (SMS OTP)
- URL: https://www.twilio.com
- Console → Copy: Account SID, Auth Token
- Create Verify Service → Copy Service SID

### 3. Razorpay (Payments)
- URL: https://dashboard.razorpay.com
- Settings → API Keys → Generate

## Test Status
- Backend: 90% (all APIs working)
- Frontend: 100% (all features working)
- OTP: Working in mock mode
- File Upload: Working with MongoDB fallback

## Credentials
- **Admin Login:** ADMIN001 / admin123
- **Preview URL:** https://fez-dev.preview.emergentagent.com

## Prioritized Backlog

### P0 (Critical - Keys Pending)
- [ ] Add Razorpay keys for live payments
- [ ] Add Cloudinary keys for cloud storage
- [ ] Add Twilio keys for real SMS OTP

### P1 (High Priority)
- [ ] WhatsApp notification integration
- [ ] PDF generation for ID cards (currently txt)
- [ ] Email notifications

### P2 (Future)
- [ ] Mobile APK
- [ ] Certificate generation
- [ ] Bulk student import/export
