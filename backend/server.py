from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form, Query
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
import hashlib
import razorpay
import hmac
import base64
import random
import time
import cloudinary
import cloudinary.uploader
import cloudinary.utils

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')

razorpay_client = None
if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET:
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME = os.environ.get('CLOUDINARY_CLOUD_NAME', '')
CLOUDINARY_API_KEY = os.environ.get('CLOUDINARY_API_KEY', '')
CLOUDINARY_API_SECRET = os.environ.get('CLOUDINARY_API_SECRET', '')

if CLOUDINARY_CLOUD_NAME and CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET:
    cloudinary.config(
        cloud_name=CLOUDINARY_CLOUD_NAME,
        api_key=CLOUDINARY_API_KEY,
        api_secret=CLOUDINARY_API_SECRET,
        secure=True
    )

# Twilio Configuration
TWILIO_ACCOUNT_SID = os.environ.get('TWILIO_ACCOUNT_SID', '')
TWILIO_AUTH_TOKEN = os.environ.get('TWILIO_AUTH_TOKEN', '')
TWILIO_VERIFY_SERVICE = os.environ.get('TWILIO_VERIFY_SERVICE', '')

twilio_client = None
if TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN:
    from twilio.rest import Client as TwilioClient
    twilio_client = TwilioClient(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== COURSE DATA (User's Original List) ====================

DEPARTMENTS_COURSES = {
    "General Higher Education": [
        "B.A. (All Subjects)", "B.Sc. (All Subjects)", "B.Com. (All Subjects)",
        "M.A. (All Subjects)", "M.Sc. (All Subjects)", "M.Com. (All Subjects)",
        "Aalim", "Shashtri"
    ],
    "Computer & IT": [
        "B.C.A. (Bachelor of Computer Applications)",
        "M.C.A. (Master of Computer Applications)",
        "B.Sc. (Information Technology / Computer Application / Computer Science)"
    ],
    "Agriculture & Library": [
        "B.Sc. (Agriculture)",
        "B.Sc. (Library Science)"
    ],
    "Hotel Management & Yoga": [
        "Bachelor of Hotel Management & Catering Technology (B.H.M.C.T.)",
        "Hotel Management and Catering Technology",
        "Hospital and Hotel Management",
        "Diploma in Hotel Management (Three Year, I.H.M. Course)",
        "Bachelor in Yoga (After +2)"
    ],
    "Engineering": [
        "B.Tech / B.E. (Lateral Entry after Diploma)",
        "B.Tech / B.E. / B.Sc. (Engineering - All Branches)",
        "M.Sc. / M.Tech Integrated (After +2)",
        "Polytechnic (Diploma in Engineering)"
    ],
    "Medical": [
        "M.B.B.S.",
        "Bachelor of Dental Surgery (B.D.S.)",
        "Bachelor of Ayurveda, Medicine and Surgery (B.A.M.S.)",
        "Bachelor of Unani Medicine and Surgery (B.U.M.S.)",
        "Bachelor of Homeopathic Medicine and Surgery (B.H.M.S.)",
        "Bachelor of Veterinary Medicine and Surgery (B.V.M.S.)"
    ],
    "Paramedical": [
        "B.Sc. Nursing",
        "General Nursing and Midwifery (G.N.M.)",
        "A.N.M. (Auxiliary Nurse Midwifery)",
        "Bachelor of Physiotherapy",
        "Bachelor of Occupational Therapy",
        "BMLT (Bachelor in Medical Lab Technology)",
        "DMLT (Diploma in Medical Lab Technology)"
    ],
    "Pharmacy": [
        "B.Pharm (Bachelor of Pharmacy)",
        "D.Pharm (Diploma in Pharmacy)"
    ],
    "Nursing": [
        "B.Sc. Nursing",
        "G.N.M. (General Nursing and Midwifery)",
        "A.N.M. (Auxiliary Nurse Midwifery)"
    ],
    "Food, Media & Fashion": [
        "Diploma in Food, Nutrition / Dietetics",
        "Bachelor of Mass Communication / Mass Media / Journalism",
        "B.Sc. in Fashion Technology / Designing / Apparel Designing / Footwear Designing"
    ],
    "Architecture & Physical Education": [
        "Bachelor of Architecture (B.Arch)",
        "Bachelor of Physical Education (B.P.Ed.)"
    ],
    "Integrated Courses": [
        "B.A. / B.Sc. - B.Ed. (Integrated)",
        "B.L. / LL.B. (5 Year Integrated Course)"
    ],
    "Business & Arts": [
        "Bachelor of Business Administration (B.B.A.)",
        "Master of Business Administration (M.B.A.)",
        "Bachelor of Fine Arts (B.F.A.)"
    ],
    "Others": [
        "Degree / Diploma in Aeronautical, Pilot Training, Shipping",
        "Polytechnic (Technical Diploma Courses)",
        "Diploma in Food Processing / Food Production"
    ],
    "Certificate Courses": [
        "DCA (Diploma in Computer Application)",
        "DTP (Desktop Publishing)",
        "TALLY",
        "ADCA (Advanced Diploma in Computer Application)"
    ]
}

# Extended Online Class Courses
ONLINE_CLASS_COURSES = [
    "DCA (Diploma in Computer Application)",
    "DTP (Desktop Publishing)", 
    "TALLY",
    "ADCA (Advanced Diploma in Computer Application)",
    "ANM",
    "GNM",
    "B.Sc Nursing",
    "BBA",
    "BCA",
    "B.PHARMA",
    "D.PHARMA",
    "CCC",
    "O Level",
    "A Level",
    "Basic Computer",
    "MS Office",
    "Web Designing",
    "Graphic Designing",
    "Data Entry Operator",
    "Spoken English"
]

# Inter Streams
INTER_STREAMS = ["Science", "Commerce", "Arts"]

# ==================== MODELS ====================

class EducationDetail(BaseModel):
    level: str  # Matric, Inter, Graduation
    board_university: str = ""
    stream: Optional[str] = ""  # For Inter: Science/Commerce/Arts
    passing_year: str = ""
    marks_percentage: str = ""
    marksheet_file_id: Optional[str] = ""

class StudentRegistration(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    registration_number: str = ""
    application_id: str = ""
    
    # Basic Details
    full_name: str
    father_name: str
    mother_name: str
    dob: str
    gender: str
    mobile_number: str
    alternate_mobile: Optional[str] = ""
    email: EmailStr
    
    # Photo
    photo_file_id: Optional[str] = ""
    signature_file_id: Optional[str] = ""
    
    # Address Details
    village_city: str
    post_office: str
    police_station: Optional[str] = ""  # Optional now
    district: str
    state: str
    pin_code: str
    
    # Education Details (Multi-level)
    education_matric: Optional[Dict] = None
    education_inter: Optional[Dict] = None
    education_graduation: Optional[Dict] = None
    
    # Course Selection
    department: str
    course_name: str
    mode_of_study: str
    
    # Login
    password: str
    
    # Payment & Status
    payment_status: str = "Pending"
    payment_id: Optional[str] = ""
    order_id: Optional[str] = ""
    application_status: str = "Submitted"
    
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StudentRegistrationCreate(BaseModel):
    full_name: str
    father_name: str
    mother_name: str
    dob: str
    gender: str
    mobile_number: str
    alternate_mobile: Optional[str] = ""
    email: EmailStr
    photo_file_id: Optional[str] = ""
    signature_file_id: Optional[str] = ""
    village_city: str
    post_office: str
    police_station: Optional[str] = ""
    district: str
    state: str
    pin_code: str
    education_matric: Optional[Dict] = None
    education_inter: Optional[Dict] = None
    education_graduation: Optional[Dict] = None
    department: str
    course_name: str
    mode_of_study: str
    password: str

class OnlineClassStudent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    registration_number: str = ""
    name: str
    father_name: str
    mobile_number: str
    email: Optional[str] = ""
    course_name: str
    password: str
    payment_status: str = "Pending"
    payment_id: Optional[str] = ""
    status: str = "Active"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OnlineClassStudentCreate(BaseModel):
    name: str
    father_name: str
    mobile_number: str
    email: Optional[str] = ""
    course_name: str
    password: str

class StaffRegistration(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    staff_id: str = ""
    name: str
    father_name: str
    email: str
    mobile_number: str
    dob: str
    gender: str
    address: str
    district: str
    state: str
    pin_code: str
    qualification: str
    designation: str
    joining_date: str
    photo_file_id: Optional[str] = ""
    signature_file_id: Optional[str] = ""
    aadhaar_file_id: Optional[str] = ""
    pan_file_id: Optional[str] = ""
    password: str
    role: str = "staff"
    status: str = "Active"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StaffRegistrationCreate(BaseModel):
    name: str
    father_name: str
    email: str
    mobile_number: str
    dob: str
    gender: str
    address: str
    district: str
    state: str
    pin_code: str
    qualification: str
    designation: str
    joining_date: str
    password: str
    photo_file_id: Optional[str] = ""
    signature_file_id: Optional[str] = ""
    pan_file_id: Optional[str] = ""
    aadhaar_file_id: Optional[str] = ""

class StaffLogin(BaseModel):
    staff_id: str
    password: str

class StudentLogin(BaseModel):
    registration_number: str
    password: str

class OnlineStudentLogin(BaseModel):
    registration_number: str
    password: str

# Simple Payment Model
class SimplePaymentRequest(BaseModel):
    name: str
    mobile: str
    email: str
    registration_number: str
    amount: int = 19900  # ₹199 in paise
    student_type: str = "admission"  # admission or online

class CreateOrderRequest(BaseModel):
    student_id: str
    amount: int = 19900

class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    student_id: str
    student_type: str = "admission"

class ContactForm(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    mobile: str
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    message: str
    type: str
    target: str = "all"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class NotificationCreate(BaseModel):
    title: str
    message: str
    type: str
    target: str = "all"

class UpdateApplicationStatus(BaseModel):
    application_status: str

# ==================== HELPER FUNCTIONS ====================

def generate_registration_number(prefix="FEZ"):
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    random_part = str(uuid.uuid4().int)[:4]
    return f"{prefix}{timestamp}{random_part}"

def generate_application_id():
    return f"APP{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4().int)[:6]}"

def generate_staff_id():
    return f"STAFF{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4().int)[:4]}"

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password: str, hashed: str) -> bool:
    return hash_password(password) == hashed

# ==================== API ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "Future Education Zone API", "status": "running"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# ==================== COURSE ROUTES ====================

@api_router.get("/departments")
async def get_departments():
    return {"departments": list(DEPARTMENTS_COURSES.keys())}

@api_router.get("/courses/{department}")
async def get_courses_by_department(department: str):
    if department in DEPARTMENTS_COURSES:
        return {"department": department, "courses": DEPARTMENTS_COURSES[department]}
    raise HTTPException(status_code=404, detail="Department not found")

@api_router.get("/all-courses")
async def get_all_courses():
    return {"courses": DEPARTMENTS_COURSES}

@api_router.get("/online-class-courses")
async def get_online_class_courses():
    return {"courses": ONLINE_CLASS_COURSES}

@api_router.get("/inter-streams")
async def get_inter_streams():
    return {"streams": INTER_STREAMS}

# ==================== STUDENT REGISTRATION (ADMISSION) ====================

@api_router.post("/students/register")
async def register_student(student: StudentRegistrationCreate):
    existing = await db.students.find_one({
        "$or": [{"email": student.email}, {"mobile_number": student.mobile_number}]
    })
    if existing:
        raise HTTPException(status_code=400, detail="Email or mobile already registered")
    
    # Create student data dict excluding password (we'll add hashed version)
    student_data = student.model_dump(exclude={"password"})
    student_obj = StudentRegistration(
        **student_data,
        registration_number=generate_registration_number(),
        application_id=generate_application_id(),
        password=hash_password(student.password)
    )
    
    doc = student_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.students.insert_one(doc)
    
    return {
        "success": True,
        "message": "Registration successful! Please complete payment.",
        "registration_number": student_obj.registration_number,
        "application_id": student_obj.application_id,
        "student_id": student_obj.id
    }

@api_router.post("/students/login")
async def student_login(login: StudentLogin):
    student = await db.students.find_one({"registration_number": login.registration_number}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=401, detail="Invalid registration number")
    if not verify_password(login.password, student['password']):
        raise HTTPException(status_code=401, detail="Invalid password")
    student.pop('password', None)
    return {"success": True, "student": student}

@api_router.get("/students/{student_id}")
async def get_student(student_id: str):
    student = await db.students.find_one({"id": student_id}, {"_id": 0, "password": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

@api_router.get("/students/by-registration/{reg_number}")
async def get_student_by_registration(reg_number: str):
    student = await db.students.find_one({"registration_number": reg_number}, {"_id": 0, "password": 0})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

@api_router.put("/students/{student_id}/status")
async def update_student_status(student_id: str, status: UpdateApplicationStatus):
    result = await db.students.update_one(
        {"id": student_id},
        {"$set": {"application_status": status.application_status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"success": True, "message": "Status updated"}

@api_router.delete("/students/{student_id}")
async def delete_student(student_id: str):
    result = await db.students.delete_one({"id": student_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"success": True, "message": "Student deleted"}

# ==================== ONLINE CLASS STUDENT ====================

@api_router.post("/online-students/register")
async def register_online_student(student: OnlineClassStudentCreate):
    existing = await db.online_students.find_one({"mobile_number": student.mobile_number})
    if existing:
        raise HTTPException(status_code=400, detail="Mobile already registered")
    
    # Create student data dict excluding password (we'll add hashed version)
    student_data = student.model_dump(exclude={"password"})
    student_obj = OnlineClassStudent(
        **student_data,
        registration_number=generate_registration_number("OC"),
        password=hash_password(student.password)
    )
    
    doc = student_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.online_students.insert_one(doc)
    
    return {
        "success": True,
        "message": "Registration successful! Complete payment to get login credentials.",
        "registration_number": student_obj.registration_number,
        "student_id": student_obj.id
    }

@api_router.post("/online-students/login")
async def online_student_login(login: OnlineStudentLogin):
    student = await db.online_students.find_one({"registration_number": login.registration_number}, {"_id": 0})
    if not student:
        raise HTTPException(status_code=401, detail="Invalid registration number")
    if not verify_password(login.password, student['password']):
        raise HTTPException(status_code=401, detail="Invalid password")
    student.pop('password', None)
    return {"success": True, "student": student}

# ==================== STAFF ====================

@api_router.post("/staff/register")
async def register_staff(staff: StaffRegistrationCreate):
    existing = await db.staff.find_one({
        "$or": [{"email": staff.email}, {"mobile_number": staff.mobile_number}]
    })
    if existing:
        raise HTTPException(status_code=400, detail="Email or mobile already registered")
    
    # Create staff data dict excluding password (we'll add hashed version)
    staff_data = staff.model_dump(exclude={"password"})
    staff_obj = StaffRegistration(
        **staff_data,
        staff_id=generate_staff_id(),
        password=hash_password(staff.password)
    )
    
    doc = staff_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.staff.insert_one(doc)
    
    return {"success": True, "message": "Staff registration successful!", "staff_id": staff_obj.staff_id}

@api_router.post("/staff/login")
async def staff_login(login: StaffLogin):
    staff = await db.staff.find_one({"staff_id": login.staff_id}, {"_id": 0})
    if not staff:
        raise HTTPException(status_code=401, detail="Invalid staff ID")
    if not verify_password(login.password, staff['password']):
        raise HTTPException(status_code=401, detail="Invalid password")
    staff.pop('password', None)
    return {"success": True, "staff": staff}

@api_router.get("/staff/{staff_id}/id-card")
async def get_staff_id_card(staff_id: str):
    staff = await db.staff.find_one({"staff_id": staff_id}, {"_id": 0, "password": 0})
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found")
    return {"id_card_data": staff}

@api_router.get("/staff/all")
async def get_all_staff():
    staff_list = await db.staff.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return {"staff": staff_list}

@api_router.delete("/staff/{staff_id}")
async def delete_staff(staff_id: str):
    result = await db.staff.delete_one({"staff_id": staff_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Staff not found")
    return {"success": True, "message": "Staff deleted"}

# ==================== ADMIN ROUTES ====================

@api_router.get("/admin/students")
async def admin_get_all_students(status: Optional[str] = None, payment: Optional[str] = None):
    query = {}
    if status: query["application_status"] = status
    if payment: query["payment_status"] = payment
    students = await db.students.find(query, {"_id": 0, "password": 0}).to_list(1000)
    return {"students": students, "count": len(students)}

@api_router.get("/admin/online-students")
async def admin_get_online_students():
    students = await db.online_students.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return {"students": students, "count": len(students)}

@api_router.get("/admin/staff")
async def admin_get_all_staff():
    staff = await db.staff.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return {"staff": staff, "count": len(staff)}

@api_router.get("/admin/stats")
async def admin_get_stats():
    return {
        "total_students": await db.students.count_documents({}),
        "paid_students": await db.students.count_documents({"payment_status": "Success"}),
        "pending_students": await db.students.count_documents({"payment_status": "Pending"}),
        "online_students": await db.online_students.count_documents({}),
        "total_staff": await db.staff.count_documents({}),
        "total_contacts": await db.contacts.count_documents({})
    }

# ==================== NOTIFICATIONS ====================

@api_router.post("/notifications")
async def create_notification(notif: NotificationCreate):
    notif_obj = Notification(**notif.model_dump())
    doc = notif_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.notifications.insert_one(doc)
    return {"success": True, "message": "Notification created", "id": notif_obj.id}

@api_router.get("/notifications")
async def get_notifications(target: Optional[str] = None):
    query = {"is_active": True}
    if target: query["target"] = {"$in": [target, "all"]}
    notifications = await db.notifications.find(query, {"_id": 0}).sort("created_at", -1).to_list(50)
    return {"notifications": notifications}

@api_router.delete("/notifications/{notif_id}")
async def delete_notification(notif_id: str):
    result = await db.notifications.delete_one({"id": notif_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"success": True, "message": "Notification deleted"}

# ==================== SIMPLE PAYMENT ====================

@api_router.post("/payment/simple-order")
async def create_simple_payment_order(request: SimplePaymentRequest):
    """Simple payment - just name, mobile, email, registration number"""
    mock_order_id = f"order_mock_{uuid.uuid4().hex[:16]}"
    
    # Store payment request
    payment_doc = {
        "id": str(uuid.uuid4()),
        "name": request.name,
        "mobile": request.mobile,
        "email": request.email,
        "registration_number": request.registration_number,
        "amount": request.amount,
        "student_type": request.student_type,
        "order_id": mock_order_id,
        "status": "Pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.payments.insert_one(payment_doc)
    
    return {
        "order_id": mock_order_id,
        "amount": request.amount,
        "currency": "INR",
        "key_id": RAZORPAY_KEY_ID or "mock_key",
        "mock": not bool(razorpay_client),
        "payment_id": payment_doc["id"]
    }

@api_router.post("/payment/create-order")
async def create_payment_order(request: CreateOrderRequest):
    if not razorpay_client:
        mock_order_id = f"order_mock_{uuid.uuid4().hex[:16]}"
        return {"order_id": mock_order_id, "amount": request.amount, "currency": "INR", "key_id": "mock_key", "mock": True}
    
    try:
        order_data = {"amount": request.amount, "currency": "INR", "receipt": f"receipt_{request.student_id[:8]}", "payment_capture": 1}
        order = razorpay_client.order.create(data=order_data)
        await db.students.update_one({"id": request.student_id}, {"$set": {"order_id": order['id']}})
        return {"order_id": order['id'], "amount": order['amount'], "currency": order['currency'], "key_id": RAZORPAY_KEY_ID}
    except Exception as e:
        logger.error(f"Error creating order: {e}")
        raise HTTPException(status_code=500, detail="Failed to create payment order")

@api_router.post("/payment/verify")
async def verify_payment(request: VerifyPaymentRequest):
    # Update payment status based on student type
    if request.student_type == "online":
        await db.online_students.update_one(
            {"id": request.student_id},
            {"$set": {"payment_status": "Success", "payment_id": request.razorpay_payment_id}}
        )
    else:
        await db.students.update_one(
            {"id": request.student_id},
            {"$set": {"payment_status": "Success", "payment_id": request.razorpay_payment_id, "order_id": request.razorpay_order_id}}
        )
    
    return {"success": True, "message": "Payment verified successfully"}

@api_router.get("/payment/status/{student_id}")
async def get_payment_status(student_id: str):
    student = await db.students.find_one({"id": student_id}, {"_id": 0, "payment_status": 1, "payment_id": 1})
    if not student:
        student = await db.online_students.find_one({"id": student_id}, {"_id": 0, "payment_status": 1, "payment_id": 1})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"payment_status": student.get('payment_status', 'Pending'), "payment_id": student.get('payment_id', '')}

# ==================== CONTACT ====================

@api_router.post("/contact")
async def submit_contact(contact: ContactForm):
    doc = contact.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.contacts.insert_one(doc)
    return {"success": True, "message": "Message sent!"}

@api_router.get("/contacts")
async def get_contacts():
    contacts = await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return {"contacts": contacts}

# ==================== FILE UPLOAD (Cloudinary + Fallback) ====================

@api_router.get("/cloudinary/signature")
async def get_cloudinary_signature(
    resource_type: str = Query("image", enum=["image", "video", "raw"]),
    folder: str = Query("uploads")
):
    """Generate signed upload params for direct Cloudinary upload from frontend"""
    if not CLOUDINARY_CLOUD_NAME or not CLOUDINARY_API_SECRET:
        raise HTTPException(status_code=503, detail="Cloudinary not configured")
    
    ALLOWED_FOLDERS = ("uploads", "students", "staff", "documents")
    if folder not in ALLOWED_FOLDERS:
        raise HTTPException(status_code=400, detail="Invalid folder")
    
    timestamp = int(time.time())
    params = {
        "timestamp": timestamp,
        "folder": f"future_education_zone/{folder}",
    }
    
    signature = cloudinary.utils.api_sign_request(params, CLOUDINARY_API_SECRET)
    
    return {
        "signature": signature,
        "timestamp": timestamp,
        "cloud_name": CLOUDINARY_CLOUD_NAME,
        "api_key": CLOUDINARY_API_KEY,
        "folder": f"future_education_zone/{folder}",
        "resource_type": resource_type
    }

@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...), folder: str = Form("uploads")):
    """Upload file - uses Cloudinary if configured, else falls back to MongoDB storage"""
    try:
        contents = await file.read()
        
        # Try Cloudinary first
        if CLOUDINARY_CLOUD_NAME and CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET:
            try:
                # Determine resource type
                resource_type = "image"
                if file.content_type and file.content_type.startswith("application/pdf"):
                    resource_type = "raw"
                
                # Upload to Cloudinary
                result = cloudinary.uploader.upload(
                    contents,
                    folder=f"future_education_zone/{folder}",
                    resource_type=resource_type,
                    public_id=f"{uuid.uuid4()}",
                )
                
                # Save reference in DB
                file_doc = {
                    "id": str(uuid.uuid4()),
                    "filename": file.filename,
                    "content_type": file.content_type,
                    "cloudinary_url": result.get("secure_url"),
                    "cloudinary_public_id": result.get("public_id"),
                    "storage": "cloudinary",
                    "created_at": datetime.now(timezone.utc).isoformat()
                }
                await db.files.insert_one(file_doc)
                
                return {
                    "success": True, 
                    "file_id": file_doc['id'], 
                    "filename": file.filename,
                    "url": result.get("secure_url"),
                    "storage": "cloudinary"
                }
            except Exception as e:
                logger.warning(f"Cloudinary upload failed, falling back to MongoDB: {e}")
        
        # Fallback to MongoDB storage
        encoded = base64.b64encode(contents).decode('utf-8')
        file_doc = {
            "id": str(uuid.uuid4()),
            "filename": file.filename,
            "content_type": file.content_type,
            "data": encoded,
            "storage": "mongodb",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.files.insert_one(file_doc)
        return {"success": True, "file_id": file_doc['id'], "filename": file.filename, "storage": "mongodb"}
    except Exception as e:
        logger.error(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail="Upload failed")

@api_router.get("/files/{file_id}")
async def get_file(file_id: str):
    file_doc = await db.files.find_one({"id": file_id}, {"_id": 0})
    if not file_doc:
        raise HTTPException(status_code=404, detail="File not found")
    return file_doc

# ==================== SMS OTP VERIFICATION ====================

class SendOTPRequest(BaseModel):
    phone_number: str

class VerifyOTPRequest(BaseModel):
    phone_number: str
    otp: str

@api_router.post("/otp/send")
async def send_otp(request: SendOTPRequest):
    """Send OTP to phone number using Twilio or fallback to mock"""
    phone = request.phone_number.strip()
    
    # Ensure phone has country code
    if not phone.startswith("+"):
        phone = "+91" + phone  # Default to India
    
    # Use Twilio if configured
    if twilio_client and TWILIO_VERIFY_SERVICE:
        try:
            verification = twilio_client.verify.v2.services(TWILIO_VERIFY_SERVICE) \
                .verifications.create(to=phone, channel="sms")
            
            # Log OTP request
            await db.otp_logs.insert_one({
                "phone": phone,
                "status": verification.status,
                "provider": "twilio",
                "created_at": datetime.now(timezone.utc).isoformat()
            })
            
            return {"success": True, "status": verification.status, "message": "OTP sent successfully"}
        except Exception as e:
            logger.error(f"Twilio OTP error: {e}")
            raise HTTPException(status_code=500, detail=f"Failed to send OTP: {str(e)}")
    
    # Mock OTP for testing (when Twilio not configured)
    otp = str(random.randint(100000, 999999))
    
    # Store mock OTP in DB (expires in 10 minutes)
    await db.otp_store.update_one(
        {"phone": phone},
        {
            "$set": {
                "otp": otp,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "expires_at": (datetime.now(timezone.utc).timestamp() + 600)  # 10 min
            }
        },
        upsert=True
    )
    
    logger.info(f"Mock OTP for {phone}: {otp}")
    
    return {
        "success": True, 
        "status": "pending",
        "message": "OTP sent (MOCK MODE - check logs)",
        "mock_otp": otp  # Only for testing, remove in production
    }

@api_router.post("/otp/verify")
async def verify_otp(request: VerifyOTPRequest):
    """Verify OTP"""
    phone = request.phone_number.strip()
    otp = request.otp.strip()
    
    if not phone.startswith("+"):
        phone = "+91" + phone
    
    # Use Twilio if configured
    if twilio_client and TWILIO_VERIFY_SERVICE:
        try:
            verification_check = twilio_client.verify.v2.services(TWILIO_VERIFY_SERVICE) \
                .verification_checks.create(to=phone, code=otp)
            
            is_valid = verification_check.status == "approved"
            
            # Update log
            await db.otp_logs.update_one(
                {"phone": phone},
                {"$set": {"verified": is_valid, "verified_at": datetime.now(timezone.utc).isoformat()}}
            )
            
            return {"success": is_valid, "status": verification_check.status}
        except Exception as e:
            logger.error(f"Twilio verify error: {e}")
            raise HTTPException(status_code=400, detail="Invalid OTP")
    
    # Mock verification
    stored = await db.otp_store.find_one({"phone": phone})
    if not stored:
        raise HTTPException(status_code=400, detail="No OTP found for this number")
    
    # Check expiry
    if stored.get("expires_at", 0) < datetime.now(timezone.utc).timestamp():
        raise HTTPException(status_code=400, detail="OTP expired")
    
    if stored.get("otp") != otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    # Mark as verified
    await db.otp_store.delete_one({"phone": phone})
    
    return {"success": True, "status": "approved"}

# ==================== SEED DATA ====================

@api_router.post("/seed/admin")
async def seed_admin():
    admin_data = {
        "id": str(uuid.uuid4()),
        "staff_id": "ADMIN001",
        "name": "Admin User",
        "father_name": "Admin Father",
        "email": "admin@futureeducationzone.com",
        "mobile_number": "7903410828",
        "dob": "1990-01-01",
        "gender": "Male",
        "address": "Patna",
        "district": "Patna",
        "state": "Bihar",
        "pin_code": "800001",
        "qualification": "MBA",
        "designation": "Administrator",
        "joining_date": "2024-01-01",
        "password": hash_password("admin123"),
        "role": "admin",
        "status": "Active",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    existing = await db.staff.find_one({"staff_id": "ADMIN001"})
    if not existing:
        await db.staff.insert_one(admin_data)
        return {"success": True, "message": "Admin seeded", "staff_id": "ADMIN001", "password": "admin123"}
    return {"success": True, "message": "Admin exists", "staff_id": "ADMIN001"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
