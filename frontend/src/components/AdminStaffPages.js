import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  BookOpen, Users, User, Play, Download, Edit, Trash2, Eye, Bell, 
  CreditCard, Building, Shield, GraduationCap, CheckCircle, FileText, Search,
  Plus, X, Phone, Mail, MapPin
} from "lucide-react";
import { useAuth, API } from "./AppComponents";

// Online Class Registration - Simplified (Basic Info + Direct Payment)
const OnlineClassRegisterPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', father_name: '', mobile_number: '', email: '', course_name: '', password: '', confirm_password: '' });
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [registrationData, setRegistrationData] = useState(null);
  const [step, setStep] = useState(1); // 1=form, 2=payment

  useEffect(() => { axios.get(`${API}/online-class-courses`).then(res => setCourses(res.data.courses)); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) { alert('Passwords do not match'); return; }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/online-students/register`, form);
      setRegistrationData(res.data);
      setStep(2); // Go to payment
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
        student_type: 'online'
      });
      alert(`Payment successful! Your Login ID: ${registrationData.registration_number}`);
      navigate('/online-class/login');
    } catch (error) {
      alert('Payment failed');
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <div className="text-center mb-8">
            <img src="/images/online_class.png" alt="Online Class" className="w-24 h-24 mx-auto mb-4 object-contain" />
            <h2 className="text-2xl font-bold text-green-800">Online Class Registration</h2>
          </div>

          {step === 1 ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Name *" required />
              <input type="text" value={form.father_name} onChange={(e) => setForm({ ...form, father_name: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Father's Name *" required />
              <input type="tel" value={form.mobile_number} onChange={(e) => setForm({ ...form, mobile_number: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Mobile Number *" required />
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Email (Optional)" />
              <select value={form.course_name} onChange={(e) => setForm({ ...form, course_name: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required>
                <option value="">Select Course *</option>
                {courses.map((c, i) => <option key={i} value={c}>{c}</option>)}
              </select>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Password *" required minLength={6} />
              <input type="password" value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Confirm Password *" required />
              <button type="submit" disabled={loading} className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50">{loading ? 'Registering...' : 'Continue to Payment →'}</button>
            </form>
          ) : (
            <div className="text-center space-y-6">
              <div className="bg-green-100 p-6 rounded-xl">
                <CheckCircle size={48} className="mx-auto text-green-600 mb-4" />
                <h3 className="text-xl font-bold text-green-800">Details Saved!</h3>
                <p className="text-gray-600 mt-2">Complete payment to get your login credentials</p>
                <div className="mt-4 p-4 bg-white rounded-lg">
                  <p className="font-semibold">Registration Number: <span className="text-green-700">{registrationData?.registration_number}</span></p>
                </div>
              </div>
              <div className="bg-orange-50 p-6 rounded-xl">
                <h4 className="font-semibold text-lg mb-2">Registration Fee</h4>
                <p className="text-gray-600 mb-4"><span className="line-through">₹500</span> <span className="text-2xl font-bold text-orange-600">₹199</span></p>
                <button onClick={handlePayment} className="px-8 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600">Pay ₹199 & Get Login ID</button>
              </div>
            </div>
          )}

          <div className="mt-6 text-center"><Link to="/online-class/login" className="text-green-600 hover:underline">Already registered? Login</Link></div>
        </div>
      </div>
    </div>
  );
};

// Online Class Login
const OnlineClassLoginPage = () => {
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
      const res = await axios.post(`${API}/online-students/login`, form);
      login(res.data.student, 'online-student');
      navigate('/online-class/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <div className="text-center mb-8">
            <img src="/images/online_class.png" alt="Online Class" className="w-20 h-20 mx-auto mb-4 object-contain" />
            <h2 className="text-2xl font-bold text-green-800">Online Class Login</h2>
          </div>
          {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Registration Number" required />
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Password" required />
            <button type="submit" disabled={loading} className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50">{loading ? 'Logging in...' : 'Login'}</button>
          </form>
          <div className="mt-6 text-center"><Link to="/online-class/register" className="text-green-600 hover:underline">New student? Register</Link></div>
        </div>
      </div>
    </div>
  );
};

// Online Class Dashboard
const OnlineClassDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (!user) navigate('/online-class/login'); }, [user, navigate]);
  if (!user) return null;

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
            <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
            <p className="text-blue-100">Online Class Dashboard</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg"><p className="text-sm text-gray-600">Registration No.</p><p className="text-xl font-bold text-blue-700">{user.registration_number}</p></div>
              <div className="bg-green-50 p-4 rounded-lg"><p className="text-sm text-gray-600">Course</p><p className="text-xl font-bold text-green-700">{user.course_name}</p></div>
            </div>
            <div className="border rounded-lg p-6 text-center">
              <Play size={64} className="mx-auto text-blue-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Online Classes</h3>
              <p className="text-gray-600 mb-4">Your online classes will appear here.</p>
              <a href="https://wa.me/917903410828" target="_blank" rel="noopener noreferrer" className="inline-block px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">Contact for Schedule</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Staff Registration
const StaffRegisterPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', father_name: '', email: '', mobile_number: '', dob: '', gender: '',
    address: '', district: '', state: 'Bihar', pin_code: '',
    qualification: '', designation: '', joining_date: '', password: '', confirm_password: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) { alert('Passwords do not match'); return; }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/staff/register`, form);
      alert(`Registration successful! Your Staff ID: ${res.data.staff_id}`);
      navigate('/staff/login');
    } catch (error) {
      alert(error.response?.data?.detail || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <div className="text-center mb-8"><Users size={48} className="mx-auto text-purple-600 mb-4" /><h2 className="text-2xl font-bold text-green-800">Staff Registration</h2></div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Full Name *" required />
              <input type="text" value={form.father_name} onChange={(e) => setForm({ ...form, father_name: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Father's Name *" required />
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Email *" required />
              <input type="tel" value={form.mobile_number} onChange={(e) => setForm({ ...form, mobile_number: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Mobile Number *" required />
              <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required><option value="">Gender *</option><option>Male</option><option>Female</option><option>Other</option></select>
              <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-4 py-2 border rounded-lg col-span-2" placeholder="Address *" required />
              <input type="text" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="District *" required />
              <input type="text" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="State *" required />
              <input type="text" value={form.pin_code} onChange={(e) => setForm({ ...form, pin_code: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Pin Code *" required />
              <input type="text" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Qualification *" required />
              <input type="text" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Designation *" required />
              <input type="date" value={form.joining_date} onChange={(e) => setForm({ ...form, joining_date: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Password *" required minLength={6} />
              <input type="password" value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Confirm Password *" required />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50">{loading ? 'Registering...' : 'Register'}</button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Staff Login
const StaffLoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ staff_id: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API}/staff/login`, form);
      login(res.data.staff, 'staff');
      navigate('/staff/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <div className="text-center mb-8"><Users size={48} className="mx-auto text-purple-600 mb-4" /><h2 className="text-2xl font-bold text-green-800">Staff Login</h2></div>
          {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" value={form.staff_id} onChange={(e) => setForm({ ...form, staff_id: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Staff ID" required />
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Password" required />
            <button type="submit" disabled={loading} className="w-full py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50">{loading ? 'Logging in...' : 'Login'}</button>
          </form>
          <div className="mt-6 text-center"><Link to="/staff/register" className="text-purple-600 hover:underline">New Staff? Register</Link></div>
        </div>
      </div>
    </div>
  );
};

// Staff Dashboard with ID Card
const StaffDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (!user) navigate('/staff/login'); }, [user, navigate]);
  if (!user) return null;

  const downloadIDCard = () => {
    const content = `
═══════════════════════════════════════
       FUTURE EDUCATION ZONE
          STAFF ID CARD
═══════════════════════════════════════

Staff ID      : ${user.staff_id}
Name          : ${user.name}
Father's Name : ${user.father_name}
Designation   : ${user.designation}
Mobile        : ${user.mobile_number}
Email         : ${user.email}
Joining Date  : ${user.joining_date}

═══════════════════════════════════════
        www.futureeducationzone.com
           Contact: 7903410828
═══════════════════════════════════════
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ID_Card_${user.staff_id}.txt`;
    a.click();
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6">
            <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
            <p className="text-purple-100">Staff Dashboard - {user.designation}</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-lg text-purple-800 mb-4">Staff Details</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-600">Staff ID:</span> {user.staff_id}</p>
                  <p><span className="text-gray-600">Name:</span> {user.name}</p>
                  <p><span className="text-gray-600">Email:</span> {user.email}</p>
                  <p><span className="text-gray-600">Mobile:</span> {user.mobile_number}</p>
                  <p><span className="text-gray-600">Designation:</span> {user.designation}</p>
                </div>
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-lg text-purple-800 mb-4">ID Card Preview</h3>
                <div className="bg-gradient-to-br from-green-600 to-green-700 text-white p-4 rounded-lg">
                  <div className="text-center mb-2"><p className="text-xs">FUTURE EDUCATION ZONE</p><p className="font-bold">STAFF ID CARD</p></div>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center"><User size={32} /></div>
                    <div>
                      <p className="font-bold">{user.name}</p>
                      <p className="text-sm text-green-100">{user.designation}</p>
                      <p className="text-xs text-green-200">ID: {user.staff_id}</p>
                    </div>
                  </div>
                </div>
                <button onClick={downloadIDCard} className="mt-4 w-full py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center justify-center"><Download size={18} className="mr-2" /> Download ID Card</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Admin Login
const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ staff_id: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { axios.post(`${API}/seed/admin`).catch(() => {}); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API}/staff/login`, form);
      if (res.data.staff.role === 'admin') {
        login(res.data.staff, 'admin');
        navigate('/admin/dashboard');
      } else {
        setError('Access denied. Admin only.');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <div className="text-center mb-8"><Shield size={48} className="mx-auto text-orange-600 mb-4" /><h2 className="text-2xl font-bold text-green-800">Admin Login</h2><p className="text-gray-500 text-sm mt-2">Default: ADMIN001 / admin123</p></div>
          {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" value={form.staff_id} onChange={(e) => setForm({ ...form, staff_id: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Admin ID" required />
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Password" required />
            <button type="submit" disabled={loading} className="w-full py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 disabled:opacity-50">{loading ? 'Logging in...' : 'Login'}</button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Admin Dashboard / CRM
const AdminDashboard = () => {
  const { user, userType } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [students, setStudents] = useState([]);
  const [onlineStudents, setOnlineStudents] = useState([]);
  const [staff, setStaff] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [notification, setNotification] = useState({ title: '', message: '', type: 'general', target: 'all' });

  useEffect(() => {
    if (!user || (userType !== 'admin' && userType !== 'staff')) { navigate('/admin/login'); return; }
    fetchData();
  }, [user, userType, navigate]);

  const fetchData = async () => {
    try {
      const [statsRes, studentsRes, onlineRes, staffRes] = await Promise.all([
        axios.get(`${API}/admin/stats`),
        axios.get(`${API}/admin/students`),
        axios.get(`${API}/admin/online-students`),
        axios.get(`${API}/admin/staff`)
      ]);
      setStats(statsRes.data);
      setStudents(studentsRes.data.students);
      setOnlineStudents(onlineRes.data.students);
      setStaff(staffRes.data.staff);
    } catch (error) { console.error('Error:', error); }
  };

  const updateStudentStatus = async (studentId, status) => {
    try {
      await axios.put(`${API}/students/${studentId}/status`, { application_status: status });
      fetchData();
      alert('Status updated!');
    } catch (error) { alert('Failed'); }
  };

  const deleteStudent = async (studentId) => {
    if (!window.confirm('Are you sure?')) return;
    try { await axios.delete(`${API}/students/${studentId}`); fetchData(); } catch (error) { alert('Failed'); }
  };

  const sendNotification = async () => {
    if (!notification.title || !notification.message) { alert('Fill all fields'); return; }
    try {
      await axios.post(`${API}/notifications`, notification);
      alert('Notification sent!');
      setNotification({ title: '', message: '', type: 'general', target: 'all' });
    } catch (error) { alert('Failed'); }
  };

  if (!user) return null;

  return (
    <div className="pt-20 min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6">
            <h1 className="text-2xl font-bold">Admin Dashboard / CRM</h1>
            <p className="text-orange-100">Manage students, staff, and notifications</p>
          </div>

          <div className="flex overflow-x-auto border-b">
            {['overview', 'students', 'online', 'staff', 'payments', 'notifications'].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-3 font-medium whitespace-nowrap ${activeTab === tab ? 'border-b-2 border-orange-500 text-orange-600' : 'text-gray-500 hover:text-gray-700'}`}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-green-50 p-6 rounded-xl"><GraduationCap size={32} className="text-green-600 mb-2" /><p className="text-3xl font-bold text-green-700">{stats.total_students || 0}</p><p className="text-gray-600">Total Admissions</p></div>
                <div className="bg-blue-50 p-6 rounded-xl"><Play size={32} className="text-blue-600 mb-2" /><p className="text-3xl font-bold text-blue-700">{stats.online_students || 0}</p><p className="text-gray-600">Online Students</p></div>
                <div className="bg-purple-50 p-6 rounded-xl"><Users size={32} className="text-purple-600 mb-2" /><p className="text-3xl font-bold text-purple-700">{stats.total_staff || 0}</p><p className="text-gray-600">Staff Members</p></div>
                <div className="bg-orange-50 p-6 rounded-xl"><CreditCard size={32} className="text-orange-600 mb-2" /><p className="text-3xl font-bold text-orange-700">{stats.paid_students || 0}</p><p className="text-gray-600">Paid Students</p></div>
              </div>
            )}

            {activeTab === 'students' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50"><tr><th className="px-4 py-3 text-left">Reg No.</th><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">Mobile</th><th className="px-4 py-3 text-left">Course</th><th className="px-4 py-3 text-left">Payment</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Actions</th></tr></thead>
                  <tbody>
                    {students.map((s, i) => (
                      <tr key={i} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono text-xs">{s.registration_number}</td>
                        <td className="px-4 py-3">{s.full_name}</td>
                        <td className="px-4 py-3">{s.mobile_number}</td>
                        <td className="px-4 py-3 max-w-32 truncate">{s.course_name}</td>
                        <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-xs ${s.payment_status === 'Success' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{s.payment_status || 'Pending'}</span></td>
                        <td className="px-4 py-3"><select value={s.application_status || 'Submitted'} onChange={(e) => updateStudentStatus(s.id, e.target.value)} className="text-xs border rounded px-2 py-1"><option>Submitted</option><option>Under Review</option><option>Approved</option><option>Rejected</option></select></td>
                        <td className="px-4 py-3"><button onClick={() => deleteStudent(s.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button></td>
                      </tr>
                    ))}
                    {students.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No students found</td></tr>}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'online' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50"><tr><th className="px-4 py-3 text-left">Reg No.</th><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">Mobile</th><th className="px-4 py-3 text-left">Email</th><th className="px-4 py-3 text-left">Course</th></tr></thead>
                  <tbody>
                    {onlineStudents.map((s, i) => (
                      <tr key={i} className="border-b"><td className="px-4 py-3 font-mono text-xs">{s.registration_number}</td><td className="px-4 py-3">{s.name}</td><td className="px-4 py-3">{s.mobile_number}</td><td className="px-4 py-3">{s.email || '-'}</td><td className="px-4 py-3">{s.course_name}</td></tr>
                    ))}
                    {onlineStudents.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No students</td></tr>}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'staff' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50"><tr><th className="px-4 py-3 text-left">Staff ID</th><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">Email</th><th className="px-4 py-3 text-left">Mobile</th><th className="px-4 py-3 text-left">Designation</th><th className="px-4 py-3 text-left">Role</th></tr></thead>
                  <tbody>
                    {staff.map((s, i) => (
                      <tr key={i} className="border-b"><td className="px-4 py-3 font-mono text-xs">{s.staff_id}</td><td className="px-4 py-3">{s.name}</td><td className="px-4 py-3">{s.email}</td><td className="px-4 py-3">{s.mobile_number}</td><td className="px-4 py-3">{s.designation}</td><td className="px-4 py-3"><span className={`px-2 py-1 rounded text-xs ${s.role === 'admin' ? 'bg-orange-100 text-orange-700' : 'bg-purple-100 text-purple-700'}`}>{s.role}</span></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'payments' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50"><tr><th className="px-4 py-3 text-left">Reg No.</th><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">Mobile</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Payment ID</th></tr></thead>
                  <tbody>
                    {students.map((s, i) => (
                      <tr key={i} className="border-b"><td className="px-4 py-3 font-mono text-xs">{s.registration_number}</td><td className="px-4 py-3">{s.full_name}</td><td className="px-4 py-3">{s.mobile_number}</td><td className="px-4 py-3"><span className={`px-2 py-1 rounded text-xs ${s.payment_status === 'Success' ? 'bg-green-100 text-green-700' : s.payment_status === 'Failed' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{s.payment_status || 'Pending'}</span></td><td className="px-4 py-3 font-mono text-xs">{s.payment_id || '-'}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="max-w-xl">
                <h3 className="font-semibold text-lg mb-4">Send Notification</h3>
                <div className="space-y-4">
                  <input type="text" value={notification.title} onChange={(e) => setNotification({ ...notification, title: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Title" />
                  <textarea value={notification.message} onChange={(e) => setNotification({ ...notification, message: e.target.value })} className="w-full px-4 py-2 border rounded-lg" rows={3} placeholder="Message" />
                  <div className="grid grid-cols-2 gap-4">
                    <select value={notification.type} onChange={(e) => setNotification({ ...notification, type: e.target.value })} className="px-4 py-2 border rounded-lg"><option value="general">General</option><option value="offer">Offer</option><option value="scholarship">Scholarship</option><option value="status">Status Update</option></select>
                    <select value={notification.target} onChange={(e) => setNotification({ ...notification, target: e.target.value })} className="px-4 py-2 border rounded-lg"><option value="all">All</option><option value="students">Students Only</option><option value="staff">Staff Only</option></select>
                  </div>
                  <button onClick={sendNotification} className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center"><Bell size={18} className="mr-2" /> Send Notification</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export { 
  OnlineClassRegisterPage, OnlineClassLoginPage, OnlineClassDashboard,
  StaffRegisterPage, StaffLoginPage, StaffDashboard,
  AdminLoginPage, AdminDashboard 
};
