from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form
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

# ==================== MODELS ====================

# Course data structure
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
        "Bachelor of Physiotherapy",
        "Bachelor of Occupational Therapy",
        "Bachelor of Pharmacy (B.Pharm)"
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
    "Pharmacy": [
        "B.Pharm (Bachelor of Pharmacy)",
        "D.Pharm (Diploma in Pharmacy)"
    ],
    "Nursing": [
        "B.Sc. Nursing",
        "G.N.M. (General Nursing and Midwifery)",
        "A.N.M. (Auxiliary Nurse Midwifery)"
    ],
    "Certificate Courses": [
        "DCA (Diploma in Computer Application)",
        "DTP (Desktop Publishing)",
        "TALLY",
        "ADCA (Advanced Diploma in Computer Application)"
    ]
}

# Online Class Courses
ONLINE_CLASS_COURSES = [
    "DCA", "DTP", "TALLY", "ADCA", "ANM", "GNM", 
    "B.SC Nursing", "BBA", "BCA", "B.PHARMA", "D.PHARMA"
]

# Student Registration Model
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
    
    # Address Details
    village_city: str
    post_office: str
    police_station: str
    district: str
    state: str
    pin_code: str
    
    # Education Details
    qualification: str
    board_university: str
    passing_year: str
    marks_percentage: str
    
    # Course Selection
    department: str
    course_name: str
    mode_of_study: str
    
    # Documents (stored as base64 or file paths)
    photo_url: Optional[str] = ""
    aadhaar_url: Optional[str] = ""
    marksheet_10th_url: Optional[str] = ""
    marksheet_12th_url: Optional[str] = ""
    
    # Login
    password: str
    
    # Payment
    payment_status: str = "Pending"
    payment_id: Optional[str] = ""
    order_id: Optional[str] = ""
    
    # Timestamps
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

# Online Class Student Model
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
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OnlineClassStudentCreate(BaseModel):
    name: str
    father_name: str
    mobile_number: str
    whatsapp_number: str
    course_name: str
    password: str

# Staff Model
class Staff(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    staff_id: str
    name: str
    email: str
    password: str
    role: str = "staff"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StaffLogin(BaseModel):
    staff_id: str
    password: str

# Login Models
class StudentLogin(BaseModel):
    registration_number: str
    password: str

class OnlineStudentLogin(BaseModel):
    registration_number: str
    password: str

# Payment Models
class CreateOrderRequest(BaseModel):
    student_id: str
    amount: int = 19900  # ₹199 in paise

class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    student_id: str

# Contact Form Model
class ContactForm(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    mobile: str
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== HELPER FUNCTIONS ====================

def generate_registration_number(prefix="FEZ"):
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    random_part = str(uuid.uuid4().int)[:4]
    return f"{prefix}{timestamp}{random_part}"

def generate_application_id():
    return f"APP{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4().int)[:6]}"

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
    # Check if email or mobile already exists
    existing = await db.students.find_one({
        "$or": [
            {"email": student.email},
            {"mobile_number": student.mobile_number}
        ]
    })
    if existing:
        raise HTTPException(status_code=400, detail="Email or mobile number already registered")
    
    # Create student object
    student_obj = StudentRegistration(
        **student.model_dump(),
        registration_number=generate_registration_number(),
        application_id=generate_application_id(),
        password=hash_password(student.password)
    )
    
    # Save to database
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
    
    # Remove password from response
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
    # Check if mobile already exists
    existing = await db.online_students.find_one({"mobile_number": student.mobile_number})
    if existing:
        raise HTTPException(status_code=400, detail="Mobile number already registered")
    
    student_obj = OnlineClassStudent(
        **student.model_dump(),
        registration_number=generate_registration_number("OC"),
        password=hash_password(student.password)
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

@api_router.post("/staff/login")
async def staff_login(login: StaffLogin):
    staff = await db.staff.find_one({"staff_id": login.staff_id}, {"_id": 0})
    if not staff:
        raise HTTPException(status_code=401, detail="Invalid staff ID")
    
    if not verify_password(login.password, staff['password']):
        raise HTTPException(status_code=401, detail="Invalid password")
    
    staff.pop('password', None)
    return {"success": True, "staff": staff}

@api_router.get("/staff/students")
async def get_all_students():
    students = await db.students.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return {"students": students}

@api_router.get("/staff/online-students")
async def get_all_online_students():
    students = await db.online_students.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return {"students": students}

# ==================== PAYMENT (RAZORPAY) ====================

@api_router.post("/payment/create-order")
async def create_payment_order(request: CreateOrderRequest):
    if not razorpay_client:
        # Return mock order for testing without Razorpay keys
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
        
        # Update student with order_id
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
        # Mock verification for testing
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
        # Verify signature
        params_dict = {
            'razorpay_order_id': request.razorpay_order_id,
            'razorpay_payment_id': request.razorpay_payment_id,
            'razorpay_signature': request.razorpay_signature
        }
        razorpay_client.utility.verify_payment_signature(params_dict)
        
        # Update payment status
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
        # Update as failed
        await db.students.update_one(
            {"id": request.student_id},
            {"$set": {"payment_status": "Failed"}}
        )
        raise HTTPException(status_code=400, detail="Payment verification failed")

@api_router.get("/payment/status/{student_id}")
async def get_payment_status(student_id: str):
    student = await db.students.find_one({"id": student_id}, {"_id": 0, "payment_status": 1})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"payment_status": student.get('payment_status', 'Pending')}

# ==================== CONTACT ====================

@api_router.post("/contact")
async def submit_contact(contact: ContactForm):
    doc = contact.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.contacts.insert_one(doc)
    return {"success": True, "message": "Message sent successfully!"}

# ==================== FILE UPLOAD ====================

@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        # Convert to base64 for storage
        encoded = base64.b64encode(contents).decode('utf-8')
        
        # Save file info to database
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

@api_router.get("/files/{file_id}")
async def get_file(file_id: str):
    file_doc = await db.files.find_one({"id": file_id}, {"_id": 0})
    if not file_doc:
        raise HTTPException(status_code=404, detail="File not found")
    return file_doc

# ==================== SEED DATA ====================

@api_router.post("/seed/staff")
async def seed_staff():
    # Create default staff
    default_staff = Staff(
        staff_id="STAFF001",
        name="Admin User",
        email="admin@futureeducationzone.com",
        password=hash_password("admin123"),
        role="admin"
    )
    
    existing = await db.staff.find_one({"staff_id": "STAFF001"})
    if not existing:
        doc = default_staff.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.staff.insert_one(doc)
        return {"success": True, "message": "Staff seeded", "staff_id": "STAFF001", "password": "admin123"}
    return {"success": True, "message": "Staff already exists", "staff_id": "STAFF001"}

# Include the router in the main app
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
