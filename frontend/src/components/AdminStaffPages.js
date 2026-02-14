import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  BookOpen, Users, User, Play, Download, Edit, Trash2, Eye, Bell, 
  CreditCard, Building, Shield, GraduationCap, CheckCircle, FileText, Search,
  Plus, X, Phone, Mail, MapPin, Camera, Upload
} from "lucide-react";
import { useAuth, API } from "./AppComponents";

// File Upload Component with Camera
const FileUploadBox = ({ label, accept, onUpload, preview, type = "image", uploaded = false }) => {
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) onUpload(file);
  };

  return (
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 text-center hover:border-green-500 transition-colors">
      <p className="text-sm font-medium text-gray-700 mb-2">{label}</p>
      
      {preview ? (
        <div className="relative inline-block mb-2">
          <img src={preview} alt="Preview" className="w-16 h-16 object-cover rounded-lg border" />
          <button type="button" onClick={() => onUpload(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5">
            <X size={12} />
          </button>
        </div>
      ) : uploaded ? (
        <div className="w-16 h-16 mx-auto mb-2 bg-green-100 rounded-lg flex items-center justify-center">
          <CheckCircle size={24} className="text-green-600" />
        </div>
      ) : (
        <div className="w-16 h-16 mx-auto mb-2 bg-gray-100 rounded-lg flex items-center justify-center">
          {type === "image" ? <Camera size={24} className="text-gray-400" /> : <FileText size={24} className="text-gray-400" />}
        </div>
      )}
      
      <div className="flex justify-center gap-1 flex-wrap">
        <input type="file" ref={fileInputRef} accept={accept} onChange={handleFileChange} className="hidden" />
        <button type="button" onClick={() => fileInputRef.current?.click()} className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 flex items-center gap-1">
          <Upload size={12} /> File
        </button>
        
        {type === "image" && (
          <>
            <input type="file" ref={cameraInputRef} accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />
            <button type="button" onClick={() => cameraInputRef.current?.click()} className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 flex items-center gap-1">
              <Camera size={12} /> Camera
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// Online Class Registration - Simplified (Basic Info + Direct Payment)
const OnlineClassRegisterPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', father_name: '', mobile_number: '', email: '', course_name: '', password: '', confirm_password: '' });
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [registrationData, setRegistrationData] = useState(null);
  const [step, setStep] = useState(1);

  useEffect(() => { axios.get(`${API}/online-class-courses`).then(res => setCourses(res.data.courses || [])).catch(err => console.log(err)); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) { alert('Passwords do not match'); return; }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/online-students/register`, form);
      setRegistrationData(res.data);
      setStep(2);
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
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Email ID" />
              <select value={form.course_name} onChange={(e) => setForm({ ...form, course_name: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required>
                <option value="">-- Select Course --</option>
                {courses.map((c, i) => <option key={i} value={c}>{c}</option>)}
              </select>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Password *" required minLength={6} />
              <input type="password" value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} className="w-full px-4 py-2 border rounded-lg" placeholder="Confirm Password *" required />
              <button type="submit" disabled={loading} className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50">{loading ? 'Registering...' : 'Continue to Payment'}</button>
            </form>
          ) : (
            <div className="text-center space-y-6">
              <div className="bg-green-100 p-6 rounded-xl">
                <CheckCircle size={48} className="mx-auto text-green-600 mb-4" />
                <h3 className="text-xl font-bold text-green-800">Registration Successful!</h3>
                <p className="text-gray-600 mt-2">Complete payment to get your login credentials</p>
                <div className="mt-4 p-4 bg-white rounded-lg">
                  <p className="font-semibold">Your Login ID: <span className="text-green-700 text-lg">{registrationData?.registration_number}</span></p>
                </div>
              </div>
              <div className="bg-orange-50 p-6 rounded-xl">
                <h4 className="font-semibold text-lg mb-2">Registration Fee</h4>
                <p className="text-gray-600 mb-4"><span className="line-through">500</span> <span className="text-2xl font-bold text-orange-600">199 only</span></p>
                <button onClick={handlePayment} className="px-8 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600">Pay 199 & Activate</button>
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
            <input type="text" value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Registration Number / Login ID" required />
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
              <p className="text-gray-600 mb-4">Your online classes will appear here. Contact us for schedule.</p>
              <a href="https://wa.me/917903410828" target="_blank" rel="noopener noreferrer" className="inline-block px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">Contact via WhatsApp</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Staff Registration - COMPLETE with Photo, Signature, PAN, Aadhaar
const StaffRegisterPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [registrationData, setRegistrationData] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [signaturePreview, setSignaturePreview] = useState(null);
  
  const [form, setForm] = useState({
    name: '', father_name: '', email: '', mobile_number: '', dob: '', gender: '',
    address: '', district: '', state: 'Bihar', pin_code: '',
    qualification: '', designation: '', joining_date: '', 
    password: '', confirm_password: '',
    photo_file_id: '', signature_file_id: '', pan_file_id: '', aadhaar_file_id: ''
  });

  const [uploads, setUploads] = useState({
    photo: false, signature: false, pan: false, aadhaar: false
  });

  const handleFileUpload = async (file, type) => {
    if (!file) {
      if (type === 'photo') { setPhotoPreview(null); setForm(prev => ({ ...prev, photo_file_id: '' })); setUploads(prev => ({ ...prev, photo: false })); }
      if (type === 'signature') { setSignaturePreview(null); setForm(prev => ({ ...prev, signature_file_id: '' })); setUploads(prev => ({ ...prev, signature: false })); }
      return;
    }
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await axios.post(`${API}/upload`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      
      if (type === 'photo') {
        setForm(prev => ({ ...prev, photo_file_id: res.data.file_id }));
        setPhotoPreview(URL.createObjectURL(file));
        setUploads(prev => ({ ...prev, photo: true }));
      } else if (type === 'signature') {
        setForm(prev => ({ ...prev, signature_file_id: res.data.file_id }));
        setSignaturePreview(URL.createObjectURL(file));
        setUploads(prev => ({ ...prev, signature: true }));
      } else if (type === 'pan') {
        setForm(prev => ({ ...prev, pan_file_id: res.data.file_id }));
        setUploads(prev => ({ ...prev, pan: true }));
      } else if (type === 'aadhaar') {
        setForm(prev => ({ ...prev, aadhaar_file_id: res.data.file_id }));
        setUploads(prev => ({ ...prev, aadhaar: true }));
      }
      alert('File uploaded successfully!');
    } catch (error) {
      alert('Upload failed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) { alert('Passwords do not match'); return; }
    if (!form.name || !form.email || !form.mobile_number) { alert('Please fill all required fields'); return; }
    
    setLoading(true);
    try {
      const res = await axios.post(`${API}/staff/register`, form);
      setRegistrationData(res.data);
    } catch (error) {
      alert(error.response?.data?.detail || 'Registration failed');
    }
    setLoading(false);
  };

  // If registration is complete, show success with Login ID
  if (registrationData) {
    return (
      <div className="pt-20 min-h-screen bg-gray-50">
        <div className="max-w-lg mx-auto px-4 py-12">
          <div className="bg-white p-8 rounded-xl shadow-lg text-center">
            <CheckCircle size={64} className="mx-auto text-green-600 mb-4" />
            <h2 className="text-2xl font-bold text-green-800 mb-4">Registration Successful!</h2>
            
            <div className="bg-green-50 p-6 rounded-xl mb-6">
              <p className="text-gray-600 mb-2">Your Staff Login ID:</p>
              <p className="text-3xl font-bold text-green-700">{registrationData.staff_id}</p>
              <p className="text-sm text-gray-500 mt-2">Please save this ID for login</p>
            </div>
            
            <div className="space-y-3">
              <button onClick={() => navigate('/staff/login')} className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700">
                Go to Login
              </button>
              <p className="text-gray-500 text-sm">Login to download your ID Card & Offer Letter</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <div className="text-center mb-8">
            <Users size={48} className="mx-auto text-purple-600 mb-4" />
            <h2 className="text-2xl font-bold text-green-800">Staff Registration</h2>
            <p className="text-gray-600">Fill the form to register as staff member</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Document Uploads */}
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-800 mb-4">Upload Documents</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <FileUploadBox 
                  label="Photo *" 
                  accept="image/*" 
                  onUpload={(file) => handleFileUpload(file, 'photo')} 
                  preview={photoPreview}
                  type="image"
                />
                <FileUploadBox 
                  label="Signature *" 
                  accept="image/*" 
                  onUpload={(file) => handleFileUpload(file, 'signature')} 
                  preview={signaturePreview}
                  type="image"
                />
                <FileUploadBox 
                  label="PAN Card" 
                  accept="image/*,.pdf" 
                  onUpload={(file) => handleFileUpload(file, 'pan')} 
                  uploaded={uploads.pan}
                  type="document"
                />
                <FileUploadBox 
                  label="Aadhaar Card" 
                  accept="image/*,.pdf" 
                  onUpload={(file) => handleFileUpload(file, 'aadhaar')} 
                  uploaded={uploads.aadhaar}
                  type="document"
                />
              </div>
            </div>

            {/* Personal Details */}
            <div>
              <h3 className="font-semibold text-gray-800 mb-4">Personal Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Full Name *</label><input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required /></div>
                <div><label className="block text-sm font-medium mb-1">Father's Name *</label><input type="text" value={form.father_name} onChange={(e) => setForm({ ...form, father_name: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required /></div>
                <div><label className="block text-sm font-medium mb-1">Email ID *</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required /></div>
                <div><label className="block text-sm font-medium mb-1">Mobile Number *</label><input type="tel" value={form.mobile_number} onChange={(e) => setForm({ ...form, mobile_number: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required /></div>
                <div><label className="block text-sm font-medium mb-1">Date of Birth *</label><input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required /></div>
                <div>
                  <label className="block text-sm font-medium mb-1">Gender *</label>
                  <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required>
                    <option value="">-- Select Gender --</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Address */}
            <div>
              <h3 className="font-semibold text-gray-800 mb-4">Address Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Address *</label><input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required /></div>
                <div><label className="block text-sm font-medium mb-1">District *</label><input type="text" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required /></div>
                <div><label className="block text-sm font-medium mb-1">State *</label><input type="text" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required /></div>
                <div><label className="block text-sm font-medium mb-1">Pin Code *</label><input type="text" value={form.pin_code} onChange={(e) => setForm({ ...form, pin_code: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required /></div>
              </div>
            </div>

            {/* Job Details */}
            <div>
              <h3 className="font-semibold text-gray-800 mb-4">Job Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Qualification *</label><input type="text" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="e.g., B.A., B.Sc., M.A." required /></div>
                <div><label className="block text-sm font-medium mb-1">Designation *</label><input type="text" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="e.g., Counselor, Executive" required /></div>
                <div><label className="block text-sm font-medium mb-1">Joining Date *</label><input type="date" value={form.joining_date} onChange={(e) => setForm({ ...form, joining_date: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required /></div>
              </div>
            </div>

            {/* Password */}
            <div>
              <h3 className="font-semibold text-gray-800 mb-4">Create Password</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Password * (min 6 chars)</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required minLength={6} /></div>
                <div><label className="block text-sm font-medium mb-1">Confirm Password *</label><input type="password" value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500" required /></div>
              </div>
              {form.password && form.confirm_password && form.password !== form.confirm_password && (
                <p className="text-red-500 text-sm mt-2">Passwords do not match</p>
              )}
            </div>

            <button type="submit" disabled={loading} className="w-full py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 text-lg">
              {loading ? 'Registering...' : 'Submit Registration'}
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <Link to="/staff/login" className="text-purple-600 hover:underline">Already registered? Login here</Link>
          </div>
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
            <div><label className="block text-sm font-medium mb-1">Staff ID</label><input type="text" value={form.staff_id} onChange={(e) => setForm({ ...form, staff_id: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Enter your Staff ID" required /></div>
            <div><label className="block text-sm font-medium mb-1">Password</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 border rounded-lg" placeholder="Enter your password" required /></div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50">{loading ? 'Logging in...' : 'Login'}</button>
          </form>
          <div className="mt-6 text-center"><Link to="/staff/register" className="text-purple-600 hover:underline">New Staff? Register here</Link></div>
        </div>
      </div>
    </div>
  );
};

// Staff Dashboard with ID Card & Offer Letter Download
const StaffDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (!user) navigate('/staff/login'); }, [user, navigate]);
  if (!user) return null;

  const downloadIDCard = () => {
    const content = `
================================================================================
                         FUTURE EDUCATION ZONE
                           STAFF IDENTITY CARD
================================================================================

Staff ID        : ${user.staff_id}
Name            : ${user.name}
Father's Name   : ${user.father_name}
Designation     : ${user.designation}
Qualification   : ${user.qualification || 'N/A'}

Email           : ${user.email}
Mobile          : ${user.mobile_number}
Joining Date    : ${user.joining_date}

Address         : ${user.address || 'N/A'}
District        : ${user.district || 'N/A'}
State           : ${user.state || 'Bihar'}
Pin Code        : ${user.pin_code || 'N/A'}

================================================================================
                    This is a system generated ID Card
                      www.futureeducationzone.com
                         Contact: 7903410828
================================================================================
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ID_Card_${user.staff_id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadOfferLetter = () => {
    const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    const content = `
================================================================================
                         FUTURE EDUCATION ZONE
                           OFFER LETTER
================================================================================

Date: ${today}

To,
${user.name}
S/O ${user.father_name}
${user.address || ''}, ${user.district || ''}, ${user.state || 'Bihar'} - ${user.pin_code || ''}

Subject: Offer of Employment

Dear ${user.name},

We are pleased to offer you the position of "${user.designation}" at Future Education Zone.

APPOINTMENT DETAILS:
--------------------
Staff ID        : ${user.staff_id}
Designation     : ${user.designation}
Qualification   : ${user.qualification || 'As per records'}
Date of Joining : ${user.joining_date}
Location        : Patna, Bihar

TERMS & CONDITIONS:
-------------------
1. You will be on probation for a period of 6 months from the date of joining.
2. During the probation period, either party can terminate the employment with 
   7 days written notice.
3. You are expected to maintain discipline and follow company policies.
4. Your duties will be assigned by your reporting manager.
5. This offer is subject to verification of your documents and credentials.

We look forward to having you on our team and wish you a successful career 
with Future Education Zone.

Welcome aboard!

Yours sincerely,


_______________________
Authorized Signatory
Future Education Zone
Patna, Bihar
Contact: 7903410828
Email: futureeducationzone81@gmail.com
Website: www.futureeducationzone.com

================================================================================
                    This is a computer generated letter
================================================================================
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Offer_Letter_${user.staff_id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6">
            <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
            <p className="text-purple-100">Staff Dashboard - {user.designation}</p>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Staff Details */}
              <div className="border rounded-lg p-6">
                <h3 className="font-semibold text-lg text-purple-800 mb-4">Staff Details</h3>
                <div className="space-y-3 text-sm">
                  <p><span className="text-gray-600 font-medium">Staff ID:</span> <span className="text-purple-700 font-bold">{user.staff_id}</span></p>
                  <p><span className="text-gray-600 font-medium">Name:</span> {user.name}</p>
                  <p><span className="text-gray-600 font-medium">Father's Name:</span> {user.father_name}</p>
                  <p><span className="text-gray-600 font-medium">Email:</span> {user.email}</p>
                  <p><span className="text-gray-600 font-medium">Mobile:</span> {user.mobile_number}</p>
                  <p><span className="text-gray-600 font-medium">Designation:</span> {user.designation}</p>
                  <p><span className="text-gray-600 font-medium">Qualification:</span> {user.qualification || 'N/A'}</p>
                  <p><span className="text-gray-600 font-medium">Joining Date:</span> {user.joining_date}</p>
                </div>
              </div>

              {/* ID Card Preview & Downloads */}
              <div className="border rounded-lg p-6">
                <h3 className="font-semibold text-lg text-purple-800 mb-4">ID Card Preview</h3>
                
                {/* ID Card Visual */}
                <div className="bg-gradient-to-br from-green-600 to-green-700 text-white p-4 rounded-lg mb-4">
                  <div className="text-center mb-3 border-b border-green-400 pb-2">
                    <p className="text-xs tracking-wider">FUTURE EDUCATION ZONE</p>
                    <p className="font-bold text-sm">STAFF IDENTITY CARD</p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <User size={32} />
                    </div>
                    <div>
                      <p className="font-bold text-lg">{user.name}</p>
                      <p className="text-sm text-green-100">{user.designation}</p>
                      <p className="text-xs text-green-200 mt-1">ID: {user.staff_id}</p>
                    </div>
                  </div>
                  <div className="mt-3 pt-2 border-t border-green-400 text-xs text-green-100 text-center">
                    Contact: 7903410828 | www.futureeducationzone.com
                  </div>
                </div>

                {/* Download Buttons */}
                <div className="space-y-3">
                  <button onClick={downloadIDCard} className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center justify-center font-medium">
                    <Download size={18} className="mr-2" /> Download ID Card
                  </button>
                  <button onClick={downloadOfferLetter} className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center font-medium">
                    <FileText size={18} className="mr-2" /> Download Offer Letter
                  </button>
                </div>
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
      setStudents(studentsRes.data.students || []);
      setOnlineStudents(onlineRes.data.students || []);
      setStaff(staffRes.data.staff || []);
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
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    try { await axios.delete(`${API}/students/${studentId}`); fetchData(); } catch (error) { alert('Failed'); }
  };

  const sendNotification = async () => {
    if (!notification.title || !notification.message) { alert('Please fill all fields'); return; }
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
                    {onlineStudents.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No online students</td></tr>}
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
              <div className="max-w-3xl">
                <h3 className="font-semibold text-lg mb-4">Send Notification</h3>
                
                {/* Quick Templates */}
                <div className="mb-6">
                  <p className="text-sm font-medium text-gray-600 mb-3">Quick Templates (Click to use)</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    <button 
                      type="button"
                      onClick={() => setNotification({ 
                        title: '🎯 Free Career Test', 
                        message: 'Free Career Test – Aaj Apply Karein! Apna career direction janein. Limited slots available.', 
                        type: 'test', 
                        target: 'all' 
                      })}
                      className="p-3 bg-blue-50 border-2 border-blue-200 rounded-lg text-left hover:border-blue-400 hover:bg-blue-100 transition-all"
                    >
                      <span className="text-2xl">🎯</span>
                      <p className="font-semibold text-blue-800 mt-1">Career Test</p>
                      <p className="text-xs text-blue-600">Free Career Guidance</p>
                    </button>
                    
                    <button 
                      type="button"
                      onClick={() => setNotification({ 
                        title: '🎓 Scholarship Alert!', 
                        message: 'Scholarship Form Open – Limited Seats! Bihar Student Credit Card ke liye abhi apply karein. 4 Lakh tak ki help.', 
                        type: 'scholarship', 
                        target: 'all' 
                      })}
                      className="p-3 bg-green-50 border-2 border-green-200 rounded-lg text-left hover:border-green-400 hover:bg-green-100 transition-all"
                    >
                      <span className="text-2xl">🎓</span>
                      <p className="font-semibold text-green-800 mt-1">Scholarship</p>
                      <p className="text-xs text-green-600">BSCC & Financial Aid</p>
                    </button>
                    
                    <button 
                      type="button"
                      onClick={() => setNotification({ 
                        title: '🏫 New Batch Starting!', 
                        message: 'New Batch Starting Soon – Enquiry Now! Computer courses, Nursing, Pharmacy aur bahut kuch. Jaldi register karein!', 
                        type: 'offer', 
                        target: 'all' 
                      })}
                      className="p-3 bg-orange-50 border-2 border-orange-200 rounded-lg text-left hover:border-orange-400 hover:bg-orange-100 transition-all"
                    >
                      <span className="text-2xl">🏫</span>
                      <p className="font-semibold text-orange-800 mt-1">New Batch</p>
                      <p className="text-xs text-orange-600">Course Enrollment</p>
                    </button>
                    
                    <button 
                      type="button"
                      onClick={() => setNotification({ 
                        title: '🔥 Special Offer!', 
                        message: 'Registration Fee ₹500 sirf ₹199 mein! Limited time offer. Abhi apply karein aur save karein!', 
                        type: 'offer', 
                        target: 'all' 
                      })}
                      className="p-3 bg-red-50 border-2 border-red-200 rounded-lg text-left hover:border-red-400 hover:bg-red-100 transition-all"
                    >
                      <span className="text-2xl">🔥</span>
                      <p className="font-semibold text-red-800 mt-1">Special Offer</p>
                      <p className="text-xs text-red-600">Discount Alert</p>
                    </button>
                    
                    <button 
                      type="button"
                      onClick={() => setNotification({ 
                        title: '📚 Admission Open!', 
                        message: 'Medical, Engineering, Pharmacy, Nursing - Sabhi courses mein admission open hai. Expert guidance ke saath apply karein!', 
                        type: 'general', 
                        target: 'all' 
                      })}
                      className="p-3 bg-purple-50 border-2 border-purple-200 rounded-lg text-left hover:border-purple-400 hover:bg-purple-100 transition-all"
                    >
                      <span className="text-2xl">📚</span>
                      <p className="font-semibold text-purple-800 mt-1">Admission Open</p>
                      <p className="text-xs text-purple-600">All Courses</p>
                    </button>
                    
                    <button 
                      type="button"
                      onClick={() => setNotification({ 
                        title: '💻 Online Classes!', 
                        message: 'DCA, TALLY, ADCA, BCA - Ghar baithe seekhein! Online classes ab available hain. Register karein aur career banayein!', 
                        type: 'general', 
                        target: 'all' 
                      })}
                      className="p-3 bg-cyan-50 border-2 border-cyan-200 rounded-lg text-left hover:border-cyan-400 hover:bg-cyan-100 transition-all"
                    >
                      <span className="text-2xl">💻</span>
                      <p className="font-semibold text-cyan-800 mt-1">Online Classes</p>
                      <p className="text-xs text-cyan-600">Computer Courses</p>
                    </button>
                  </div>
                </div>
                
                {/* Custom Notification Form */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-600 mb-3">Custom Notification</p>
                  <div className="space-y-4">
                    <input 
                      type="text" 
                      value={notification.title} 
                      onChange={(e) => setNotification({ ...notification, title: e.target.value })} 
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500" 
                      placeholder="Notification Title (e.g., 🎯 Special Announcement)" 
                    />
                    <textarea 
                      value={notification.message} 
                      onChange={(e) => setNotification({ ...notification, message: e.target.value })} 
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500" 
                      rows={3} 
                      placeholder="Notification Message..." 
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Type</label>
                        <select 
                          value={notification.type} 
                          onChange={(e) => setNotification({ ...notification, type: e.target.value })} 
                          className="w-full px-4 py-2 border rounded-lg"
                        >
                          <option value="general">📢 General</option>
                          <option value="offer">🔥 Offer</option>
                          <option value="scholarship">🎓 Scholarship</option>
                          <option value="test">🎯 Career Test</option>
                          <option value="admission">📚 Admission</option>
                          <option value="batch">🏫 New Batch</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Send To</label>
                        <select 
                          value={notification.target} 
                          onChange={(e) => setNotification({ ...notification, target: e.target.value })} 
                          className="w-full px-4 py-2 border rounded-lg"
                        >
                          <option value="all">👥 Everyone</option>
                          <option value="students">🎓 Students Only</option>
                          <option value="online">💻 Online Students</option>
                          <option value="staff">👔 Staff Only</option>
                        </select>
                      </div>
                    </div>
                    
                    {/* Preview */}
                    {notification.title && (
                      <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                        <p className="text-xs text-orange-600 mb-1">Preview:</p>
                        <p className="font-semibold text-orange-800">{notification.title}</p>
                        <p className="text-sm text-gray-700 mt-1">{notification.message}</p>
                      </div>
                    )}
                    
                    <button 
                      onClick={sendNotification} 
                      className="w-full py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-semibold flex items-center justify-center"
                    >
                      <Bell size={18} className="mr-2" /> Send Notification
                    </button>
                  </div>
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
