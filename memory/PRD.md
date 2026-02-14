# Future Education Zone - PRD

## Original Problem Statement
Restore "Future Education Zone" project from GitHub repository `thefuturehub5-cell/FUTURE-EDUCATION-ZONE`. User reported issues that needed fixing.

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

## Core Requirements (Static)
- Multi-step student registration with document uploads
- Department & Course selection (15+ departments, 42+ courses)
- Payment integration (199 registration fee)
- Staff registration with documents (Photo, Signature, PAN, Aadhaar)
- Admin CRM dashboard
- Bihar Student Credit Card (BSCC) information

## What's Been Implemented (Feb 14, 2026)
- [x] Project restored from GitHub
- [x] Fixed Student Registration - Photo & Signature upload with Camera option
- [x] Fixed Department dropdown - loads all 15 departments
- [x] Fixed Course dropdown - loads courses based on department
- [x] Fixed Staff Registration - Complete form with Photo, Signature, PAN, Aadhaar uploads
- [x] Added Email ID field in forms
- [x] Staff Dashboard - ID Card & Offer Letter download
- [x] Success message with Login ID after registration
- [x] Fixed backend registration duplicate password issue

## Prioritized Backlog

### P0 (Critical)
- [ ] Real Razorpay API keys for live payments
- [ ] Document storage (currently mock file upload)

### P1 (High Priority)
- [ ] SMS OTP verification for registration
- [ ] Student document verification workflow
- [ ] WhatsApp notification integration

### P2 (Medium Priority)
- [ ] PDF generation for ID cards and Offer letters
- [ ] Bulk student import/export
- [ ] Advanced search and filters in admin

## Next Tasks
1. Configure real Razorpay keys
2. Implement actual file storage (S3/Cloudinary)
3. Add SMS verification for mobile numbers
