#!/usr/bin/env python3
"""
Backend API Testing for Future Education Zone
Tests all endpoints including registration, login, course management, and staff features
"""
import requests
import json
import sys
from datetime import datetime
import uuid

class FutureEducationZoneAPITester:
    def __init__(self, base_url="https://github-setup-help-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.student_data = None
        self.online_student_data = None
        self.staff_data = None

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        if details and success:
            print(f"   Details: {details}")

    def make_request(self, method, endpoint, data=None, expected_status=200):
        """Make HTTP request and return response"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            
            success = response.status_code == expected_status
            return success, response
        except Exception as e:
            return False, str(e)

    def test_health_endpoints(self):
        """Test basic health and root endpoints"""
        print("\n🔍 Testing Health & Root Endpoints...")
        
        # Test root endpoint
        success, response = self.make_request('GET', '', expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Root endpoint", success, f"Message: {data.get('message', 'N/A')}")
            except:
                self.log_test("Root endpoint", False, "Invalid JSON response")
        else:
            self.log_test("Root endpoint", False, f"Status: {response.status_code if hasattr(response, 'status_code') else response}")

        # Test health endpoint
        success, response = self.make_request('GET', 'health', expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Health endpoint", success, f"Status: {data.get('status', 'N/A')}")
            except:
                self.log_test("Health endpoint", False, "Invalid JSON response")
        else:
            self.log_test("Health endpoint", False, f"Status: {response.status_code if hasattr(response, 'status_code') else response}")

    def test_course_endpoints(self):
        """Test course and department endpoints"""
        print("\n🔍 Testing Course Management Endpoints...")
        
        # Test departments endpoint
        success, response = self.make_request('GET', 'departments', expected_status=200)
        if success:
            try:
                data = response.json()
                departments = data.get('departments', [])
                self.log_test("Get departments", success, f"Found {len(departments)} departments")
                
                # Test courses for first department
                if departments:
                    first_dept = departments[0]
                    success_courses, response_courses = self.make_request('GET', f'courses/{first_dept}', expected_status=200)
                    if success_courses:
                        courses_data = response_courses.json()
                        courses = courses_data.get('courses', [])
                        self.log_test(f"Get courses for {first_dept}", success_courses, f"Found {len(courses)} courses")
                    else:
                        self.log_test(f"Get courses for {first_dept}", False, f"Status: {response_courses.status_code}")
            except:
                self.log_test("Get departments", False, "Invalid JSON response")
        else:
            self.log_test("Get departments", False, f"Status: {response.status_code if hasattr(response, 'status_code') else response}")

        # Test all courses endpoint
        success, response = self.make_request('GET', 'all-courses', expected_status=200)
        if success:
            try:
                data = response.json()
                courses = data.get('courses', {})
                total_courses = sum(len(course_list) for course_list in courses.values())
                self.log_test("Get all courses", success, f"Found {total_courses} total courses across {len(courses)} departments")
            except:
                self.log_test("Get all courses", False, "Invalid JSON response")
        else:
            self.log_test("Get all courses", False, f"Status: {response.status_code if hasattr(response, 'status_code') else response}")

        # Test online class courses
        success, response = self.make_request('GET', 'online-class-courses', expected_status=200)
        if success:
            try:
                data = response.json()
                online_courses = data.get('courses', [])
                self.log_test("Get online class courses", success, f"Found {len(online_courses)} online courses")
            except:
                self.log_test("Get online class courses", False, "Invalid JSON response")
        else:
            self.log_test("Get online class courses", False, f"Status: {response.status_code if hasattr(response, 'status_code') else response}")

    def test_student_registration(self):
        """Test student registration flow"""
        print("\n🔍 Testing Student Registration...")
        
        # Generate unique test data
        timestamp = datetime.now().strftime("%H%M%S")
        test_data = {
            "full_name": f"Test Student {timestamp}",
            "father_name": "Test Father",
            "mother_name": "Test Mother",
            "dob": "2000-01-01",
            "gender": "Male",
            "mobile_number": f"9876543{timestamp[:3]}",
            "alternate_mobile": f"8765432{timestamp[:3]}",
            "email": f"test.student.{timestamp}@example.com",
            "village_city": "Test Village",
            "post_office": "Test PO",
            "police_station": "Test PS",
            "district": "Test District",
            "state": "Bihar",
            "pin_code": "123456",
            "qualification": "12th",
            "board_university": "Test Board",
            "passing_year": "2020",
            "marks_percentage": "85%",
            "department": "Computer & IT",
            "course_name": "B.C.A. (Bachelor of Computer Applications)",
            "mode_of_study": "Regular",
            "password": "testpass123"
        }

        success, response = self.make_request('POST', 'students/register', test_data, expected_status=200)
        if success:
            try:
                data = response.json()
                self.student_data = data
                self.log_test("Student registration", success, f"Registration number: {data.get('registration_number', 'N/A')}")
                
                # Store for login test
                self.student_login_data = {
                    "registration_number": data.get('registration_number'),
                    "password": test_data['password']
                }
            except:
                self.log_test("Student registration", False, "Invalid JSON response")
        else:
            error_msg = "Unknown error"
            if hasattr(response, 'status_code'):
                error_msg = f"Status: {response.status_code}"
                try:
                    error_data = response.json()
                    error_msg += f", Details: {error_data.get('detail', 'N/A')}"
                except:
                    pass
            self.log_test("Student registration", False, error_msg)

    def test_student_login(self):
        """Test student login"""
        print("\n🔍 Testing Student Login...")
        
        if not hasattr(self, 'student_login_data'):
            self.log_test("Student login", False, "No registration data available for login test")
            return

        success, response = self.make_request('POST', 'students/login', self.student_login_data, expected_status=200)
        if success:
            try:
                data = response.json()
                student_info = data.get('student', {})
                self.log_test("Student login", success, f"Logged in as: {student_info.get('full_name', 'N/A')}")
                
                # Test get student by ID
                student_id = student_info.get('id')
                if student_id:
                    success_get, response_get = self.make_request('GET', f'students/{student_id}', expected_status=200)
                    self.log_test("Get student by ID", success_get, f"Retrieved student data")
                    
                # Test get student by registration number
                reg_number = student_info.get('registration_number')
                if reg_number:
                    success_reg, response_reg = self.make_request('GET', f'students/by-registration/{reg_number}', expected_status=200)
                    self.log_test("Get student by registration", success_reg, f"Retrieved student data")
                    
            except:
                self.log_test("Student login", False, "Invalid JSON response")
        else:
            error_msg = "Unknown error"
            if hasattr(response, 'status_code'):
                error_msg = f"Status: {response.status_code}"
            self.log_test("Student login", False, error_msg)

    def test_online_student_registration(self):
        """Test online student registration"""
        print("\n🔍 Testing Online Student Registration...")
        
        timestamp = datetime.now().strftime("%H%M%S")
        test_data = {
            "name": f"Online Test Student {timestamp}",
            "father_name": "Online Test Father",
            "mobile_number": f"8876543{timestamp[:3]}",
            "whatsapp_number": f"7765432{timestamp[:3]}",
            "course_name": "DCA",
            "password": "onlinepass123"
        }

        success, response = self.make_request('POST', 'online-students/register', test_data, expected_status=200)
        if success:
            try:
                data = response.json()
                self.online_student_data = data
                self.log_test("Online student registration", success, f"Registration number: {data.get('registration_number', 'N/A')}")
                
                self.online_student_login_data = {
                    "registration_number": data.get('registration_number'),
                    "password": test_data['password']
                }
            except:
                self.log_test("Online student registration", False, "Invalid JSON response")
        else:
            error_msg = "Unknown error"
            if hasattr(response, 'status_code'):
                error_msg = f"Status: {response.status_code}"
            self.log_test("Online student registration", False, error_msg)

    def test_online_student_login(self):
        """Test online student login"""
        print("\n🔍 Testing Online Student Login...")
        
        if not hasattr(self, 'online_student_login_data'):
            self.log_test("Online student login", False, "No online registration data available for login test")
            return

        success, response = self.make_request('POST', 'online-students/login', self.online_student_login_data, expected_status=200)
        if success:
            try:
                data = response.json()
                student_info = data.get('student', {})
                self.log_test("Online student login", success, f"Logged in as: {student_info.get('name', 'N/A')}")
            except:
                self.log_test("Online student login", False, "Invalid JSON response")
        else:
            error_msg = "Unknown error"
            if hasattr(response, 'status_code'):
                error_msg = f"Status: {response.status_code}"
            self.log_test("Online student login", False, error_msg)

    def test_staff_seeding_and_login(self):
        """Test staff seeding and login"""
        print("\n🔍 Testing Staff Management...")
        
        # First seed staff
        success, response = self.make_request('POST', 'seed/staff', expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Staff seeding", success, f"Message: {data.get('message', 'N/A')}")
            except:
                self.log_test("Staff seeding", False, "Invalid JSON response")
        else:
            error_msg = "Unknown error"
            if hasattr(response, 'status_code'):
                error_msg = f"Status: {response.status_code}"
            self.log_test("Staff seeding", False, error_msg)

        # Test staff login with provided credentials
        staff_login_data = {
            "staff_id": "STAFF001",
            "password": "admin123"
        }

        success, response = self.make_request('POST', 'staff/login', staff_login_data, expected_status=200)
        if success:
            try:
                data = response.json()
                staff_info = data.get('staff', {})
                self.log_test("Staff login", success, f"Logged in as: {staff_info.get('name', 'N/A')}")
                self.staff_data = staff_info
            except:
                self.log_test("Staff login", False, "Invalid JSON response")
        else:
            error_msg = "Unknown error"
            if hasattr(response, 'status_code'):
                error_msg = f"Status: {response.status_code}"
            self.log_test("Staff login", False, error_msg)

    def test_staff_dashboard_endpoints(self):
        """Test staff dashboard endpoints"""
        print("\n🔍 Testing Staff Dashboard Endpoints...")
        
        # Test get all students
        success, response = self.make_request('GET', 'staff/students', expected_status=200)
        if success:
            try:
                data = response.json()
                students = data.get('students', [])
                self.log_test("Get all students", success, f"Found {len(students)} students")
            except:
                self.log_test("Get all students", False, "Invalid JSON response")
        else:
            error_msg = "Unknown error"
            if hasattr(response, 'status_code'):
                error_msg = f"Status: {response.status_code}"
            self.log_test("Get all students", False, error_msg)

        # Test get all online students
        success, response = self.make_request('GET', 'staff/online-students', expected_status=200)
        if success:
            try:
                data = response.json()
                students = data.get('students', [])
                self.log_test("Get all online students", success, f"Found {len(students)} online students")
            except:
                self.log_test("Get all online students", False, "Invalid JSON response")
        else:
            error_msg = "Unknown error"
            if hasattr(response, 'status_code'):
                error_msg = f"Status: {response.status_code}"
            self.log_test("Get all online students", False, error_msg)

    def test_payment_endpoints(self):
        """Test payment endpoints (mocked)"""
        print("\n🔍 Testing Payment Endpoints...")
        
        if not self.student_data:
            self.log_test("Payment create order", False, "No student data available for payment test")
            return

        student_id = self.student_data.get('student_id')
        if not student_id:
            self.log_test("Payment create order", False, "No student ID available")
            return

        # Test create payment order
        payment_data = {
            "student_id": student_id,
            "amount": 19900
        }

        success, response = self.make_request('POST', 'payment/create-order', payment_data, expected_status=200)
        if success:
            try:
                data = response.json()
                order_id = data.get('order_id')
                is_mock = data.get('mock', False)
                self.log_test("Payment create order", success, f"Order ID: {order_id}, Mock: {is_mock}")
                
                # Test payment verification (mock)
                if order_id:
                    verify_data = {
                        "razorpay_order_id": order_id,
                        "razorpay_payment_id": f"pay_mock_{int(datetime.now().timestamp())}",
                        "razorpay_signature": "mock_signature",
                        "student_id": student_id
                    }
                    
                    success_verify, response_verify = self.make_request('POST', 'payment/verify', verify_data, expected_status=200)
                    if success_verify:
                        verify_data_resp = response_verify.json()
                        self.log_test("Payment verification", success_verify, f"Message: {verify_data_resp.get('message', 'N/A')}")
                        
                        # Test payment status
                        success_status, response_status = self.make_request('GET', f'payment/status/{student_id}', expected_status=200)
                        if success_status:
                            status_data = response_status.json()
                            self.log_test("Payment status", success_status, f"Status: {status_data.get('payment_status', 'N/A')}")
                        else:
                            self.log_test("Payment status", False, f"Status: {response_status.status_code}")
                    else:
                        self.log_test("Payment verification", False, f"Status: {response_verify.status_code}")
                        
            except Exception as e:
                self.log_test("Payment create order", False, f"JSON parsing error: {e}")
        else:
            error_msg = "Unknown error"
            if hasattr(response, 'status_code'):
                error_msg = f"Status: {response.status_code}"
            self.log_test("Payment create order", False, error_msg)

    def test_contact_endpoint(self):
        """Test contact form endpoint"""
        print("\n🔍 Testing Contact Form...")
        
        timestamp = datetime.now().strftime("%H%M%S")
        contact_data = {
            "name": f"Test Contact {timestamp}",
            "email": f"test.contact.{timestamp}@example.com",
            "mobile": f"9123456{timestamp[:3]}",
            "message": "This is a test contact message for API testing."
        }

        success, response = self.make_request('POST', 'contact', contact_data, expected_status=200)
        if success:
            try:
                data = response.json()
                self.log_test("Contact form submission", success, f"Message: {data.get('message', 'N/A')}")
            except:
                self.log_test("Contact form submission", False, "Invalid JSON response")
        else:
            error_msg = "Unknown error"
            if hasattr(response, 'status_code'):
                error_msg = f"Status: {response.status_code}"
                try:
                    error_data = response.json()
                    error_msg += f", Details: {error_data.get('detail', 'N/A')}"
                except:
                    pass
            self.log_test("Contact form submission", False, error_msg)

    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting Future Education Zone Backend API Testing...")
        print(f"🌐 Base URL: {self.base_url}")
        print(f"🔗 API URL: {self.api_url}")
        
        try:
            # Basic health tests
            self.test_health_endpoints()
            
            # Course management tests
            self.test_course_endpoints()
            
            # Student registration and login
            self.test_student_registration()
            self.test_student_login()
            
            # Online student registration and login
            self.test_online_student_registration()
            self.test_online_student_login()
            
            # Staff management
            self.test_staff_seeding_and_login()
            self.test_staff_dashboard_endpoints()
            
            # Payment system (mocked)
            self.test_payment_endpoints()
            
            # Contact form
            self.test_contact_endpoint()
            
        except Exception as e:
            print(f"❌ Test suite error: {e}")
            return 1
        
        # Print summary
        print("\n" + "="*50)
        print("📊 TEST SUMMARY")
        print("="*50)
        print(f"✅ Tests Passed: {self.tests_passed}/{self.tests_run}")
        print(f"❌ Tests Failed: {self.tests_run - self.tests_passed}/{self.tests_run}")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check logs above for details.")
            return 1

def main():
    """Main function"""
    # You can override the base URL if needed
    base_url = sys.argv[1] if len(sys.argv) > 1 else "https://github-setup-help-1.preview.emergentagent.com"
    
    tester = FutureEducationZoneAPITester(base_url)
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())