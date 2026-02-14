import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { 
  Phone, MessageCircle, Mail, MapPin, CheckCircle, GraduationCap, 
  BookOpen, Users, Award, User, FileText, CreditCard, Upload, Camera
} from "lucide-react";
import { useAuth, API, SocialIcons } from "./AppComponents";

// About Page
const AboutPage = () => (
  <div className="pt-20">
    <div className="bg-gradient-to-r from-green-700 to-green-800 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <h1 className="text-4xl font-bold mb-4">About Us</h1>
        <p className="text-green-100">Learn more about Future Education Zone</p>
      </div>
    </div>

    <div className="max-w-7xl mx-auto px-4 py-12">
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-green-800 mb-4">About Future Education Zone</h2>
        <p className="text-gray-600 leading-relaxed">
          Future Education Zone is a trusted education consultancy and student support platform. 
          We help students to choose the right career path and provide complete guidance for higher education, 
          professional courses, and skill-based programs.
        </p>
        <p className="text-gray-600 leading-relaxed mt-4">
          Our goal is to make education accessible, affordable, and transparent for every student. 
          We support students in admission process, course selection, online classes, and scholarship guidance 
          including Bihar Student Credit Card support.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-bold text-green-800 mb-6">Our Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            'Career Counseling & Admission Guidance',
            'Course Selection (Medical, Engineering, Management, IT, Paramedical, etc.)',
            'Online Classes & Computer Courses',
            'Student Registration & Application Support',
            'Bihar Student Credit Card Guidance',
            'Scholarship & Financial Support Information',
            'Staff Support & Student Management',
            '24x7 Support via Call & WhatsApp'
          ].map((service, index) => (
            <div key={index} className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg">
              <CheckCircle className="text-green-600 flex-shrink-0 mt-1" size={20} />
              <span className="text-gray-700">{service}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-gradient-to-br from-green-600 to-green-700 text-white p-8 rounded-xl">
          <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
          <p className="text-green-100 leading-relaxed">
            Our mission is to empower students with the right information, guidance, and digital support 
            so that they can achieve their educational and career goals without confusion or financial stress.
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-8 rounded-xl">
          <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
          <p className="text-orange-100 leading-relaxed">
            Our vision is to become a leading education consultancy and digital learning support platform 
            in Bihar and across India, helping thousands of students every year.
          </p>
        </div>
      </section>
    </div>
  </div>
);

// Contact Page
const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', mobile: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/contact`, form);
      setSuccess(true);
      setForm({ name: '', email: '', mobile: '', message: '' });
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      alert('Error sending message.');
    }
    setLoading(false);
  };

  return (
    <div className="pt-20">
      <div className="bg-gradient-to-r from-green-700 to-green-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Contact Us</h1>
          <p className="text-green-100">Get in touch with Future Education Zone</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl font-bold text-green-800 mb-6">Get In Touch</h2>
            <div className="space-y-6">
              <a href="tel:7903410828" className="flex items-center space-x-4 p-4 bg-green-50 rounded-xl hover:bg-green-100">
                <div className="bg-green-600 p-3 rounded-full text-white"><Phone size={24} /></div>
                <div><p className="font-semibold text-green-800">Call Us</p><p className="text-gray-600">7903410828</p></div>
              </a>
              <a href="https://wa.me/917903410828" target="_blank" rel="noopener noreferrer" className="flex items-center space-x-4 p-4 bg-green-50 rounded-xl hover:bg-green-100">
                <div className="bg-green-500 p-3 rounded-full text-white"><MessageCircle size={24} /></div>
                <div><p className="font-semibold text-green-800">WhatsApp</p><p className="text-gray-600">7903410828</p></div>
              </a>
              <a href="mailto:futureeducationzone81@gmail.com" className="flex items-center space-x-4 p-4 bg-orange-50 rounded-xl hover:bg-orange-100">
                <div className="bg-orange-500 p-3 rounded-full text-white"><Mail size={24} /></div>
                <div><p className="font-semibold text-green-800">Email</p><p className="text-gray-600">futureeducationzone81@gmail.com</p></div>
              </a>
              <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-xl">
                <div className="bg-blue-500 p-3 rounded-full text-white"><MapPin size={24} /></div>
                <div><p className="font-semibold text-green-800">Office Address</p><p className="text-gray-600">Patna, Bihar</p></div>
              </div>
            </div>
            <div className="mt-8"><h3 className="font-semibold text-green-800 mb-4">Follow Us</h3><SocialIcons /></div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-green-800 mb-6">Send Message</h2>
            {success && <div className="bg-green-100 text-green-700 p-4 rounded-lg mb-4">Message sent successfully!</div>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Your Name" />
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Your Email" />
              <input type="tel" required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Mobile Number" />
              <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Your Message" />
              <button type="submit" disabled={loading} className="w-full py-3 bg-green-700 text-white rounded-lg font-semibold hover:bg-green-800 disabled:opacity-50">{loading ? 'Sending...' : 'Send Message'}</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

// Courses Page
const CoursesPage = () => {
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

  useEffect(() => { axios.get(`${API}/departments`).then(res => setDepartments(res.data.departments)); }, []);
  useEffect(() => { if (selectedDept) axios.get(`${API}/courses/${selectedDept}`).then(res => setCourses(res.data.courses)); }, [selectedDept]);

  return (
    <div className="pt-20">
      <div className="bg-gradient-to-r from-green-700 to-green-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">All Courses</h1>
          <p className="text-green-100">Browse our wide range of courses</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <h3 className="font-semibold text-lg mb-4">Departments</h3>
            <div className="space-y-2">
              {departments.map((dept, i) => (
                <button key={i} onClick={() => setSelectedDept(dept)} className={`w-full text-left px-4 py-3 rounded-lg transition-all text-sm ${selectedDept === dept ? 'bg-green-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>{dept}</button>
              ))}
            </div>
          </div>
          <div className="lg:col-span-3">
            {selectedDept ? (
              <>
                <h3 className="font-semibold text-xl text-green-800 mb-4">{selectedDept}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {courses.map((course, i) => (
                    <div key={i} className="bg-white p-4 rounded-lg shadow border-l-4 border-green-600 hover:shadow-lg">
                      <h4 className="font-medium text-gray-800">{course}</h4>
                      <button onClick={() => navigate(`/student/register?department=${encodeURIComponent(selectedDept)}&course=${encodeURIComponent(course)}`)} className="mt-2 text-sm text-orange-600 hover:text-orange-700 font-medium">Apply Now →</button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-gray-500"><BookOpen size={64} className="mx-auto mb-4 text-gray-300" /><p>Select a department to view courses</p></div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Bihar Student Credit Card Page
const BSCCPage = () => {
  const [allCourses, setAllCourses] = useState({});
  const navigate = useNavigate();

  useEffect(() => { axios.get(`${API}/all-courses`).then(res => setAllCourses(res.data.courses)); }, []);

  return (
    <div className="pt-20">
      <div className="bg-gradient-to-r from-blue-700 to-blue-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <img src="/images/banner1.png" alt="BSCC" className="h-32 mx-auto object-contain mb-4" />
          <h1 className="text-4xl font-bold mb-4">Bihar Student Credit Card</h1>
          <p className="text-blue-100">Get up to ₹4 Lakh for your higher education</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-lg mb-8">
          <h3 className="font-bold text-lg text-orange-800 mb-2">Special Offer!</h3>
          <p className="text-gray-700">Registration Fee: <span className="line-through">₹500</span> <span className="text-2xl font-bold text-orange-600">₹199</span></p>
          <button onClick={() => navigate('/student/register?mode=Bihar Student Credit Card Yojana')} className="mt-4 px-6 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600">Apply Now for BSCC</button>
        </div>

        <h2 className="text-2xl font-bold text-green-800 mb-6">Eligible Courses (42+ Courses)</h2>
        <div className="space-y-6">
          {Object.entries(allCourses).map(([dept, courses]) => (
            <div key={dept} className="bg-white rounded-xl shadow p-6">
              <h3 className="font-semibold text-lg text-green-700 mb-4 flex items-center"><GraduationCap size={24} className="mr-2" />{dept}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {courses.map((course, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-700">{course}</span>
                    <button onClick={() => navigate(`/student/register?department=${encodeURIComponent(dept)}&course=${encodeURIComponent(course)}&mode=Bihar Student Credit Card Yojana`)} className="text-xs px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700">Apply</button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Student Registration Page - Updated with Education levels and Photo upload
const StudentRegisterPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [registrationData, setRegistrationData] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  
  const [form, setForm] = useState({
    full_name: '', father_name: '', mother_name: '', dob: '', gender: '',
    mobile_number: '', alternate_mobile: '', email: '',
    photo_file_id: '',
    village_city: '', post_office: '', police_station: '', district: '', state: 'Bihar', pin_code: '',
    // Education - Matric
    matric_board: '', matric_year: '', matric_marks: '', matric_marksheet_id: '',
    // Education - Inter
    inter_board: '', inter_stream: '', inter_year: '', inter_marks: '', inter_marksheet_id: '',
    // Education - Graduation
    grad_university: '', grad_subject: '', grad_year: '', grad_marks: '', grad_marksheet_id: '',
    // Course
    department: searchParams.get('department') || '', 
    course_name: searchParams.get('course') || '', 
    mode_of_study: searchParams.get('mode') || '',
    password: '', confirm_password: ''
  });

  useEffect(() => { axios.get(`${API}/departments`).then(res => setDepartments(res.data.departments)); }, []);
  useEffect(() => { if (form.department) axios.get(`${API}/courses/${form.department}`).then(res => setCourses(res.data.courses)); }, [form.department]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await axios.post(`${API}/upload`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (type === 'photo') {
        setForm({ ...form, photo_file_id: res.data.file_id });
        setPhotoPreview(URL.createObjectURL(file));
      } else if (type === 'matric_marksheet') {
        setForm({ ...form, matric_marksheet_id: res.data.file_id });
      } else if (type === 'inter_marksheet') {
        setForm({ ...form, inter_marksheet_id: res.data.file_id });
      } else if (type === 'grad_marksheet') {
        setForm({ ...form, grad_marksheet_id: res.data.file_id });
      }
      alert('File uploaded!');
    } catch (error) {
      alert('Upload failed');
    }
  };

  const validateStep = () => {
    if (step === 1) return form.full_name && form.father_name && form.mother_name && form.dob && form.gender && form.mobile_number && form.email;
    if (step === 2) return form.village_city && form.post_office && form.district && form.state && form.pin_code;
    if (step === 3) return form.matric_board && form.matric_year && form.matric_marks;
    if (step === 4) return form.department && form.course_name && form.mode_of_study;
    if (step === 5) return form.password && form.password === form.confirm_password && form.password.length >= 6;
    return true;
  };

  const handleSubmit = async () => {
    if (!validateStep()) { alert('Please fill required fields'); return; }
    setLoading(true);
    try {
      const submitData = {
        ...form,
        education_matric: { board: form.matric_board, year: form.matric_year, marks: form.matric_marks, marksheet_id: form.matric_marksheet_id },
        education_inter: form.inter_board ? { board: form.inter_board, stream: form.inter_stream, year: form.inter_year, marks: form.inter_marks, marksheet_id: form.inter_marksheet_id } : null,
        education_graduation: form.grad_university ? { university: form.grad_university, subject: form.grad_subject, year: form.grad_year, marks: form.grad_marks, marksheet_id: form.grad_marksheet_id } : null
      };
      const res = await axios.post(`${API}/students/register`, submitData);
      setRegistrationData(res.data);
      setStep(6);
    } catch (error) {
      alert(error.response?.data?.detail || 'Registration failed');
    }
    setLoading(false);
  };

  const handlePayment = async () => {
    try {
      const orderRes = await axios.post(`${API}/payment/create-order`, { student_id: registrationData.student_id, amount: 19900 });
      await axios.post(`${API}/payment/verify`, {
        razorpay_order_id: orderRes.data.order_id,
        razorpay_payment_id: `pay_mock_${Date.now()}`,
        razorpay_signature: 'mock_signature',
        student_id: registrationData.student_id,
        student_type: 'admission'
      });
      alert('Payment successful!');
      navigate('/student/login');
    } catch (error) {
      alert('Payment failed');
    }
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-800">Basic Details & Photo</h3>
            
            {/* Photo Upload */}
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center">
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <Camera size={32} className="text-gray-400" />
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Upload Photo</label>
                <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'photo')} className="text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-1">Full Name *</label><input type="text" name="full_name" value={form.full_name} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required /></div>
              <div><label className="block text-sm font-medium mb-1">Father's Name *</label><input type="text" name="father_name" value={form.father_name} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required /></div>
              <div><label className="block text-sm font-medium mb-1">Mother's Name *</label><input type="text" name="mother_name" value={form.mother_name} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required /></div>
              <div><label className="block text-sm font-medium mb-1">Date of Birth *</label><input type="date" name="dob" value={form.dob} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required /></div>
              <div><label className="block text-sm font-medium mb-1">Gender *</label><select name="gender" value={form.gender} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></div>
              <div><label className="block text-sm font-medium mb-1">Mobile *</label><input type="tel" name="mobile_number" value={form.mobile_number} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required /></div>
              <div><label className="block text-sm font-medium mb-1">Alternate Mobile</label><input type="tel" name="alternate_mobile" value={form.alternate_mobile} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-1">Email *</label><input type="email" name="email" value={form.email} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required /></div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-800">Address Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-1">Village/City *</label><input type="text" name="village_city" value={form.village_city} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required /></div>
              <div><label className="block text-sm font-medium mb-1">Post Office *</label><input type="text" name="post_office" value={form.post_office} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required /></div>
              <div><label className="block text-sm font-medium mb-1">Police Station</label><input type="text" name="police_station" value={form.police_station} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-1">District *</label><input type="text" name="district" value={form.district} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required /></div>
              <div><label className="block text-sm font-medium mb-1">State *</label><input type="text" name="state" value={form.state} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required /></div>
              <div><label className="block text-sm font-medium mb-1">Pin Code *</label><input type="text" name="pin_code" value={form.pin_code} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required /></div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-green-800">Education Details</h3>
            
            {/* Matric */}
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-700 mb-3">Matriculation (10th) *</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div><label className="block text-sm mb-1">Board *</label><input type="text" name="matric_board" value={form.matric_board} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" placeholder="BSEB/CBSE/ICSE" required /></div>
                <div><label className="block text-sm mb-1">Passing Year *</label><input type="text" name="matric_year" value={form.matric_year} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" placeholder="2020" required /></div>
                <div><label className="block text-sm mb-1">Marks/Percentage *</label><input type="text" name="matric_marks" value={form.matric_marks} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" placeholder="75%" required /></div>
              </div>
              <div className="mt-3"><label className="block text-sm mb-1">Upload Marksheet</label><input type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, 'matric_marksheet')} className="text-sm" />{form.matric_marksheet_id && <span className="text-green-600 text-sm ml-2">✓ Uploaded</span>}</div>
            </div>
            
            {/* Inter */}
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-700 mb-3">Intermediate (12th)</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div><label className="block text-sm mb-1">Board</label><input type="text" name="inter_board" value={form.inter_board} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" placeholder="BSEB/CBSE" /></div>
                <div><label className="block text-sm mb-1">Stream</label><select name="inter_stream" value={form.inter_stream} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg"><option value="">Select Stream</option><option>Science</option><option>Commerce</option><option>Arts</option></select></div>
                <div><label className="block text-sm mb-1">Passing Year</label><input type="text" name="inter_year" value={form.inter_year} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" placeholder="2022" /></div>
                <div><label className="block text-sm mb-1">Marks/Percentage</label><input type="text" name="inter_marks" value={form.inter_marks} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" placeholder="70%" /></div>
              </div>
              <div className="mt-3"><label className="block text-sm mb-1">Upload Marksheet</label><input type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, 'inter_marksheet')} className="text-sm" />{form.inter_marksheet_id && <span className="text-green-600 text-sm ml-2">✓ Uploaded</span>}</div>
            </div>
            
            {/* Graduation */}
            <div className="p-4 bg-orange-50 rounded-lg">
              <h4 className="font-medium text-orange-700 mb-3">Graduation (If applicable)</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div><label className="block text-sm mb-1">University</label><input type="text" name="grad_university" value={form.grad_university} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" placeholder="University Name" /></div>
                <div><label className="block text-sm mb-1">Subject</label><input type="text" name="grad_subject" value={form.grad_subject} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" placeholder="B.A./B.Sc./B.Com" /></div>
                <div><label className="block text-sm mb-1">Passing Year</label><input type="text" name="grad_year" value={form.grad_year} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" placeholder="2025" /></div>
                <div><label className="block text-sm mb-1">Marks/Percentage</label><input type="text" name="grad_marks" value={form.grad_marks} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" placeholder="65%" /></div>
              </div>
              <div className="mt-3"><label className="block text-sm mb-1">Upload Marksheet</label><input type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, 'grad_marksheet')} className="text-sm" />{form.grad_marksheet_id && <span className="text-green-600 text-sm ml-2">✓ Uploaded</span>}</div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-800">Course Selection</h3>
            <div><label className="block text-sm font-medium mb-1">Department *</label><select name="department" value={form.department} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required><option value="">Select Department</option>{departments.map((d, i) => <option key={i} value={d}>{d}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1">Course *</label><select name="course_name" value={form.course_name} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required disabled={!form.department}><option value="">Select Course</option>{courses.map((c, i) => <option key={i} value={c}>{c}</option>)}</select></div>
            <div>
              <label className="block text-sm font-medium mb-2">Mode of Study *</label>
              {['Regular', 'Online', 'Cash', 'Bihar Student Credit Card Yojana'].map((mode) => (
                <label key={mode} className="flex items-center space-x-2 mb-2 cursor-pointer">
                  <input type="radio" name="mode_of_study" value={mode} checked={form.mode_of_study === mode} onChange={handleChange} className="text-green-600" />
                  <span>{mode}</span>
                </label>
              ))}
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-800">Create Password</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-1">Password * (min 6 chars)</label><input type="password" name="password" value={form.password} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required minLength={6} /></div>
              <div><label className="block text-sm font-medium mb-1">Confirm Password *</label><input type="password" name="confirm_password" value={form.confirm_password} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required />{form.password && form.confirm_password && form.password !== form.confirm_password && <p className="text-red-500 text-sm">Passwords don't match</p>}</div>
            </div>
          </div>
        );
      case 6:
        return (
          <div className="text-center space-y-6">
            <div className="bg-green-100 p-6 rounded-xl">
              <CheckCircle size={64} className="mx-auto text-green-600 mb-4" />
              <h3 className="text-xl font-bold text-green-800">Registration Successful!</h3>
              <div className="mt-4 p-4 bg-white rounded-lg">
                <p className="font-semibold">Registration Number: <span className="text-green-700">{registrationData?.registration_number}</span></p>
                <p className="font-semibold">Application ID: <span className="text-orange-600">{registrationData?.application_id}</span></p>
              </div>
            </div>
            <div className="bg-orange-50 p-6 rounded-xl">
              <h4 className="font-semibold text-lg mb-2">Complete Payment</h4>
              <p className="text-gray-600 mb-4">Fee: <span className="line-through">₹500</span> <span className="text-2xl font-bold text-orange-600">₹199</span></p>
              <button onClick={handlePayment} className="px-8 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600">Pay ₹199 Now</button>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="pt-20 pb-12">
      <div className="bg-gradient-to-r from-green-700 to-green-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold mb-2">Student Registration</h1>
          <p className="text-green-100">Apply for Admission</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {step < 6 && (
          <div className="flex justify-between mb-8">
            {['Basic', 'Address', 'Education', 'Course', 'Password'].map((s, i) => (
              <div key={i} className={`flex flex-col items-center ${i + 1 <= step ? 'text-green-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${i + 1 <= step ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>{i + 1}</div>
                <span className="text-xs mt-1 hidden sm:block">{s}</span>
              </div>
            ))}
          </div>
        )}

        <div className="bg-white p-6 rounded-xl shadow-lg">
          {renderStep()}
          {step < 6 && (
            <div className="flex justify-between mt-8">
              {step > 1 && <button onClick={() => setStep(step - 1)} className="px-6 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50">Previous</button>}
              <div className="flex-1" />
              {step < 5 ? (
                <button onClick={() => validateStep() && setStep(step + 1)} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Next</button>
              ) : (
                <button onClick={handleSubmit} disabled={loading || !validateStep()} className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50">{loading ? 'Submitting...' : 'Submit'}</button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Student Login Page
const StudentLoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ registration_number: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API}/students/login`, form);
      login(res.data.student, 'student');
      navigate('/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <div className="text-center mb-8"><GraduationCap size={48} className="mx-auto text-green-600 mb-4" /><h2 className="text-2xl font-bold text-green-800">Student Login</h2><p className="text-gray-600">Admission Portal</p></div>
          {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Registration Number" required />
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Password" required />
            <button type="submit" disabled={loading} className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50">{loading ? 'Logging in...' : 'Login'}</button>
          </form>
          <div className="mt-6 text-center"><Link to="/student/register" className="text-green-600 font-semibold hover:underline">Register Now</Link></div>
        </div>
      </div>
    </div>
  );
};

// Student Dashboard
const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (!user) navigate('/student/login'); }, [user, navigate]);
  if (!user) return null;

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6">
            <h1 className="text-2xl font-bold">Welcome, {user.full_name}</h1><p className="text-green-100">Student Dashboard</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-green-50 p-4 rounded-lg"><p className="text-sm text-gray-600">Registration No.</p><p className="text-xl font-bold text-green-700">{user.registration_number}</p></div>
              <div className="bg-orange-50 p-4 rounded-lg"><p className="text-sm text-gray-600">Application ID</p><p className="text-xl font-bold text-orange-600">{user.application_id}</p></div>
              <div className={`p-4 rounded-lg ${user.payment_status === 'Success' ? 'bg-green-100' : 'bg-yellow-100'}`}><p className="text-sm text-gray-600">Payment</p><p className={`text-xl font-bold ${user.payment_status === 'Success' ? 'text-green-700' : 'text-yellow-700'}`}>{user.payment_status || 'Pending'}</p></div>
              <div className="bg-blue-50 p-4 rounded-lg"><p className="text-sm text-gray-600">Status</p><p className="text-xl font-bold text-blue-700">{user.application_status || 'Submitted'}</p></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-lg text-green-800 mb-4">Personal Details</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-600">Name:</span> {user.full_name}</p>
                  <p><span className="text-gray-600">Father:</span> {user.father_name}</p>
                  <p><span className="text-gray-600">Mobile:</span> {user.mobile_number}</p>
                  <p><span className="text-gray-600">Email:</span> {user.email}</p>
                </div>
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-lg text-green-800 mb-4">Course Details</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-600">Department:</span> {user.department}</p>
                  <p><span className="text-gray-600">Course:</span> {user.course_name}</p>
                  <p><span className="text-gray-600">Mode:</span> {user.mode_of_study}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { AboutPage, ContactPage, CoursesPage, BSCCPage, StudentRegisterPage, StudentLoginPage, StudentDashboard };
