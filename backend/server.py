from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form, Query
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import hashlib
import razorpay
import hmac
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Razorpay client
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')

razorpay_client = None
if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET:
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== COURSE DATA ====================

DEPARTMENTS_COURSES = {
    "General Higher Education": [
        "B.A. (All Subjects)", "B.Sc. (All Subjects)", "B.Com. (All Subjects)",
        "M.A. (All Subjects)", "M.Sc. (All Subjects)", "M.Com. (All Subjects)",
        "Aalim", "Shashtri"
    ],
    "Computer & IT": [
        "B.C.A. (Bachelor of Computer Applications)",
        "M.C.A. (Master of Computer Applications)",
        "B.Sc. (Information Technology)",
        "B.Sc. (Computer Application)",
        "B.Sc. (Computer Science)"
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
        "D.Pharm (Diploma in Pharmacy)",
        "M.Pharm (Master of Pharmacy)"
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
    "Law": [
        "B.L. / LL.B. (5 Year Integrated Course)",
        "LL.B. (3 Year Course)",
        "LL.M. (Master of Laws)"
    ],
    "Education, Yoga & Physical": [
        "Bachelor in Yoga (After +2)",
        "B.P.Ed. (Bachelor of Physical Education)",
        "B.A./B.Sc.-B.Ed. (Integrated)",
        "M.Sc./M.Tech Integrated"
    ],
    "Traditional Courses": [
        "Aalim",
        "Shashtri"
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

ONLINE_CLASS_COURSES = [
    "DCA", "DTP", "TALLY", "ADCA", "ANM", "GNM", 
    "B.SC Nursing", "BBA", "BCA", "B.PHARMA", "D.PHARMA"
]

# ==================== MODELS ====================

class StudentRegistration(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    registration_number: str = ""
    application_id: str = ""
    
    full_name: str
    father_name: str
    mother_name: str
    dob: str
    gender: str
    mobile_number: str
    alternate_mobile: Optional[str] = ""
    email: EmailStr
    
    village_city: str
    post_office: str
    police_station: str
    district: str
    state: str
    pin_code: str
    
    qualification: str
    board_university: str
    passing_year: str
    marks_percentage: str
    
    department: str
    course_name: str
    mode_of_study: str
    
    photo_url: Optional[str] = ""
    aadhaar_url: Optional[str] = ""
    marksheet_10th_url: Optional[str] = ""
    marksheet_12th_url: Optional[str] = ""
    
    password: str
    
    payment_status: str = "Pending"
    payment_id: Optional[str] = ""
    order_id: Optional[str] = ""
    application_status: str = "Submitted"  # Submitted, Under Review, Approved, Rejected
    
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
    village_city: str
    post_office: str
    police_station: str
    district: str
    state: str
    pin_code: str
    qualification: str
    board_university: str
    passing_year: str
    marks_percentage: str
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
    whatsapp_number: str
    course_name: str
    password: str
    status: str = "Active"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OnlineClassStudentCreate(BaseModel):
    name: str
    father_name: str
    mobile_number: str
    whatsapp_number: str
    course_name: str
    password: str

# Staff Model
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
    
    photo_url: Optional[str] = ""
    aadhaar_url: Optional[str] = ""
    pan_url: Optional[str] = ""
    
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

class StaffLogin(BaseModel):
    staff_id: str
    password: str

class StudentLogin(BaseModel):
    registration_number: str
    password: str

class OnlineStudentLogin(BaseModel):
    registration_number: str
    password: str

class CreateOrderRequest(BaseModel):
    student_id: str
    amount: int = 19900

class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    student_id: str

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
    type: str  # offer, scholarship, status, general
    target: str = "all"  # all, students, staff
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class NotificationCreate(BaseModel):
    title: str
    message: str
    type: str
    target: str = "all"

class UpdateApplicationStatus(BaseModel):
    application_status: str

class UpdateStudentDetails(BaseModel):
    full_name: Optional[str] = None
    mobile_number: Optional[str] = None
    email: Optional[str] = None
    department: Optional[str] = None
    course_name: Optional[str] = None
    application_status: Optional[str] = None
    payment_status: Optional[str] = None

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

# ==================== STUDENT REGISTRATION (ADMISSION) ====================

@api_router.post("/students/register")
async def register_student(student: StudentRegistrationCreate):
    existing = await db.students.find_one({
        "$or": [
            {"email": student.email},
            {"mobile_number": student.mobile_number}
        ]
    })
    if existing:
        raise HTTPException(status_code=400, detail="Email or mobile number already registered")
    
    student_data = student.model_dump()
    student_data['password'] = hash_password(student.password)
    
    student_obj = StudentRegistration(
        **student_data,
        registration_number=generate_registration_number(),
        application_id=generate_application_id()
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
    student = await db.students.find_one(
        {"registration_number": login.registration_number},
        {"_id": 0}
    )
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

@api_router.put("/students/{student_id}")
async def update_student(student_id: str, update_data: UpdateStudentDetails):
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    if not update_dict:
        raise HTTPException(status_code=400, detail="No data to update")
    
    update_dict['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    result = await db.students.update_one(
        {"id": student_id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    
    return {"success": True, "message": "Student updated successfully"}

@api_router.put("/students/{student_id}/status")
async def update_student_status(student_id: str, status: UpdateApplicationStatus):
    result = await db.students.update_one(
        {"id": student_id},
        {"$set": {"application_status": status.application_status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    
    return {"success": True, "message": "Status updated successfully"}

@api_router.delete("/students/{student_id}")
async def delete_student(student_id: str):
    result = await db.students.delete_one({"id": student_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"success": True, "message": "Student deleted successfully"}

@api_router.get("/students/by-registration/{reg_number}")
async def get_student_by_registration(reg_number: str):
    student = await db.students.find_one(
        {"registration_number": reg_number}, 
        {"_id": 0, "password": 0}
    )
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

# ==================== ONLINE CLASS STUDENT ====================

@api_router.post("/online-students/register")
async def register_online_student(student: OnlineClassStudentCreate):
    existing = await db.online_students.find_one({"mobile_number": student.mobile_number})
    if existing:
        raise HTTPException(status_code=400, detail="Mobile number already registered")
    
    student_data = student.model_dump()
    student_data['password'] = hash_password(student.password)
    
    student_obj = OnlineClassStudent(
        **student_data,
        registration_number=generate_registration_number("OC")
    )
    
    doc = student_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.online_students.insert_one(doc)
    
    return {
        "success": True,
        "message": "Online class registration successful!",
        "registration_number": student_obj.registration_number
    }

@api_router.post("/online-students/login")
async def online_student_login(login: OnlineStudentLogin):
    student = await db.online_students.find_one(
        {"registration_number": login.registration_number},
        {"_id": 0}
    )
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
        "$or": [
            {"email": staff.email},
            {"mobile_number": staff.mobile_number}
        ]
    })
    if existing:
        raise HTTPException(status_code=400, detail="Email or mobile already registered")
    
    staff_data = staff.model_dump()
    staff_data['password'] = hash_password(staff.password)
    
    staff_obj = StaffRegistration(
        **staff_data,
        staff_id=generate_staff_id()
    )
    
    doc = staff_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.staff.insert_one(doc)
    
    return {
        "success": True,
        "message": "Staff registration successful!",
        "staff_id": staff_obj.staff_id
    }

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

@api_router.get("/staff/students")
async def get_all_students_for_staff():
    """Staff endpoint to get all students"""
    students = await db.students.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return {"students": students, "count": len(students)}

@api_router.get("/staff/online-students")
async def get_all_online_students_for_staff():
    """Staff endpoint to get all online students"""
    students = await db.online_students.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return {"students": students, "count": len(students)}

@api_router.post("/seed/staff")
async def seed_staff():
    """Seed default staff data"""
    staff_data = {
        "id": str(uuid.uuid4()),
        "staff_id": "STAFF001",
        "name": "Staff User",
        "father_name": "Staff Father",
        "email": "staff@futureeducationzone.com",
        "mobile_number": "7903410829",
        "dob": "1985-01-01",
        "gender": "Male",
        "address": "Patna",
        "district": "Patna",
        "state": "Bihar",
        "pin_code": "800001",
        "qualification": "MBA",
        "designation": "Staff Member",
        "joining_date": "2024-01-01",
        "password": hash_password("admin123"),
        "role": "staff",
        "status": "Active",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    existing = await db.staff.find_one({"staff_id": "STAFF001"})
    if not existing:
        await db.staff.insert_one(staff_data)
        return {"success": True, "message": "Staff seeded", "staff_id": "STAFF001", "password": "admin123"}
    return {"success": True, "message": "Staff already exists", "staff_id": "STAFF001"}

@api_router.get("/staff/all")
async def get_all_staff():
    staff_list = await db.staff.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return {"staff": staff_list}

@api_router.put("/staff/{staff_id}")
async def update_staff(staff_id: str, update_data: dict):
    update_data.pop('password', None)
    update_data.pop('staff_id', None)
    
    result = await db.staff.update_one(
        {"staff_id": staff_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Staff not found")
    
    return {"success": True, "message": "Staff updated successfully"}

@api_router.delete("/staff/{staff_id}")
async def delete_staff(staff_id: str):
    result = await db.staff.delete_one({"staff_id": staff_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Staff not found")
    return {"success": True, "message": "Staff deleted successfully"}

# ==================== ADMIN/CRM ROUTES ====================

@api_router.get("/admin/students")
async def admin_get_all_students(
    status: Optional[str] = None,
    payment: Optional[str] = None,
    department: Optional[str] = None
):
    query = {}
    if status:
        query["application_status"] = status
    if payment:
        query["payment_status"] = payment
    if department:
        query["department"] = department
    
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

@api_router.get("/admin/payments")
async def admin_get_payments():
    students = await db.students.find(
        {"payment_status": {"$in": ["Success", "Pending", "Failed"]}},
        {"_id": 0, "id": 1, "registration_number": 1, "full_name": 1, "mobile_number": 1, 
         "payment_status": 1, "payment_id": 1, "order_id": 1, "created_at": 1}
    ).to_list(1000)
    return {"payments": students}

@api_router.get("/admin/stats")
async def admin_get_stats():
    total_students = await db.students.count_documents({})
    paid_students = await db.students.count_documents({"payment_status": "Success"})
    pending_students = await db.students.count_documents({"payment_status": "Pending"})
    online_students = await db.online_students.count_documents({})
    total_staff = await db.staff.count_documents({})
    total_contacts = await db.contacts.count_documents({})
    
    return {
        "total_students": total_students,
        "paid_students": paid_students,
        "pending_students": pending_students,
        "online_students": online_students,
        "total_staff": total_staff,
        "total_contacts": total_contacts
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
    if target:
        query["target"] = {"$in": [target, "all"]}
    
    notifications = await db.notifications.find(query, {"_id": 0}).sort("created_at", -1).to_list(50)
    return {"notifications": notifications}

@api_router.delete("/notifications/{notif_id}")
async def delete_notification(notif_id: str):
    result = await db.notifications.delete_one({"id": notif_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"success": True, "message": "Notification deleted"}

# ==================== PAYMENT (RAZORPAY) ====================

@api_router.post("/payment/create-order")
async def create_payment_order(request: CreateOrderRequest):
    if not razorpay_client:
        mock_order_id = f"order_mock_{uuid.uuid4().hex[:16]}"
        return {
            "order_id": mock_order_id,
            "amount": request.amount,
            "currency": "INR",
            "key_id": "mock_key",
            "mock": True
        }
    
    try:
        order_data = {
            "amount": request.amount,
            "currency": "INR",
            "receipt": f"receipt_{request.student_id[:8]}",
            "payment_capture": 1
        }
        order = razorpay_client.order.create(data=order_data)
        
        await db.students.update_one(
            {"id": request.student_id},
            {"$set": {"order_id": order['id']}}
        )
        
        return {
            "order_id": order['id'],
            "amount": order['amount'],
            "currency": order['currency'],
            "key_id": RAZORPAY_KEY_ID
        }
    except Exception as e:
        logger.error(f"Error creating Razorpay order: {e}")
        raise HTTPException(status_code=500, detail="Failed to create payment order")

@api_router.post("/payment/verify")
async def verify_payment(request: VerifyPaymentRequest):
    if not razorpay_client:
        await db.students.update_one(
            {"id": request.student_id},
            {"$set": {
                "payment_status": "Success",
                "payment_id": request.razorpay_payment_id,
                "order_id": request.razorpay_order_id
            }}
        )
        return {"success": True, "message": "Payment verified (mock mode)"}
    
    try:
        params_dict = {
            'razorpay_order_id': request.razorpay_order_id,
            'razorpay_payment_id': request.razorpay_payment_id,
            'razorpay_signature': request.razorpay_signature
        }
        razorpay_client.utility.verify_payment_signature(params_dict)
        
        await db.students.update_one(
            {"id": request.student_id},
            {"$set": {
                "payment_status": "Success",
                "payment_id": request.razorpay_payment_id,
                "order_id": request.razorpay_order_id
            }}
        )
        
        return {"success": True, "message": "Payment verified successfully"}
    except Exception as e:
        logger.error(f"Payment verification failed: {e}")
        await db.students.update_one(
            {"id": request.student_id},
            {"$set": {"payment_status": "Failed"}}
        )
        raise HTTPException(status_code=400, detail="Payment verification failed")

@api_router.get("/payment/status/{student_id}")
async def get_payment_status(student_id: str):
    student = await db.students.find_one({"id": student_id}, {"_id": 0, "payment_status": 1, "payment_id": 1})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"payment_status": student.get('payment_status', 'Pending'), "payment_id": student.get('payment_id', '')}

# ==================== CONTACT ====================

@api_router.post("/contact")
async def submit_contact(contact: ContactForm):
    doc = contact.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.contacts.insert_one(doc)
    return {"success": True, "message": "Message sent successfully!"}

@api_router.get("/contacts")
async def get_contacts():
    contacts = await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return {"contacts": contacts}

# ==================== FILE UPLOAD ====================

@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        encoded = base64.b64encode(contents).decode('utf-8')
        
        file_doc = {
            "id": str(uuid.uuid4()),
            "filename": file.filename,
            "content_type": file.content_type,
            "data": encoded,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.files.insert_one(file_doc)
        
        return {
            "success": True,
            "file_id": file_doc['id'],
            "filename": file.filename
        }
    except Exception as e:
        logger.error(f"File upload error: {e}")
        raise HTTPException(status_code=500, detail="File upload failed")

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
    return {"success": True, "message": "Admin already exists", "staff_id": "ADMIN001"}

# Include the router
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
