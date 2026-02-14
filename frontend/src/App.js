import React, { useState, useEffect, createContext, useContext } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Phone, MessageCircle, Mail, MapPin, Menu, X, ChevronLeft, ChevronRight, GraduationCap, BookOpen, Users, Award, CheckCircle, Clock, FileText, User, LogOut, Home as HomeIcon, Info, PhoneCall, UserPlus, LogIn } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = createContext(null);

const useAuth = () => useContext(AuthContext);

// Auth Provider
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null); // 'student', 'online-student', 'staff'

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedType = localStorage.getItem('userType');
    if (savedUser && savedType) {
      setUser(JSON.parse(savedUser));
      setUserType(savedType);
    }
  }, []);

  const login = (userData, type) => {
    setUser(userData);
    setUserType(type);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('userType', type);
  };

  const logout = () => {
    setUser(null);
    setUserType(null);
    localStorage.removeItem('user');
    localStorage.removeItem('userType');
  };

  return (
    <AuthContext.Provider value={{ user, userType, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Header Component
const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, userType, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/', icon: HomeIcon },
    { name: 'About Us', path: '/about', icon: Info },
    { name: 'Contact', path: '/contact', icon: PhoneCall },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-white/95 backdrop-blur-sm'}`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3" data-testid="logo-link">
            <img src="/images/logo.png" alt="Future Education Zone" className="h-16 w-16 object-contain" />
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-green-800">Future Education Zone</h1>
              <p className="text-xs text-orange-600 font-medium">Education is Power</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                data-testid={`nav-${link.name.toLowerCase().replace(' ', '-')}`}
                className={`flex items-center space-x-1 font-medium transition-colors ${
                  location.pathname === link.path ? 'text-green-700' : 'text-gray-700 hover:text-green-700'
                }`}
              >
                <link.icon size={18} />
                <span>{link.name}</span>
              </Link>
            ))}
          </nav>

          {/* Auth Buttons */}
          <div className="hidden lg:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <Link
                  to={userType === 'staff' ? '/staff/dashboard' : userType === 'online-student' ? '/online-class/dashboard' : '/student/dashboard'}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100"
                  data-testid="dashboard-link"
                >
                  <User size={18} />
                  <span>{user.name || user.full_name || user.staff_id}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                  data-testid="logout-btn"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/student/login"
                  className="px-4 py-2 text-green-700 border border-green-700 rounded-lg hover:bg-green-50 font-medium"
                  data-testid="student-login-btn"
                >
                  Student Login
                </Link>
                <Link
                  to="/student/register"
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium"
                  data-testid="apply-now-btn"
                >
                  Apply Now
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 text-gray-700"
            data-testid="mobile-menu-btn"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden py-4 border-t">
            <nav className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-2 px-4 py-3 text-gray-700 hover:bg-green-50 rounded-lg"
                >
                  <link.icon size={18} />
                  <span>{link.name}</span>
                </Link>
              ))}
              <hr className="my-2" />
              {user ? (
                <>
                  <Link
                    to={userType === 'staff' ? '/staff/dashboard' : userType === 'online-student' ? '/online-class/dashboard' : '/student/dashboard'}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-2 px-4 py-3 text-green-700 hover:bg-green-50 rounded-lg"
                  >
                    <User size={18} />
                    <span>Dashboard</span>
                  </Link>
                  <button
                    onClick={() => { handleLogout(); setIsOpen(false); }}
                    className="flex items-center space-x-2 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link to="/student/login" onClick={() => setIsOpen(false)} className="px-4 py-3 text-center text-green-700 border border-green-700 rounded-lg mx-4">
                    Student Login
                  </Link>
                  <Link to="/student/register" onClick={() => setIsOpen(false)} className="px-4 py-3 text-center bg-orange-500 text-white rounded-lg mx-4 mt-2">
                    Apply Now
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

// Footer Component
const Footer = () => (
  <footer className="bg-gradient-to-b from-green-800 to-green-900 text-white pt-12 pb-6">
    <div className="max-w-7xl mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
        {/* About */}
        <div>
          <div className="flex items-center space-x-3 mb-4">
            <img src="/images/logo.png" alt="Logo" className="h-12 w-12 object-contain bg-white rounded-lg p-1" />
            <div>
              <h3 className="font-bold text-lg">Future Education Zone</h3>
              <p className="text-xs text-green-200">Education is Power</p>
            </div>
          </div>
          <p className="text-green-100 text-sm">
            Trusted education consultancy helping students choose the right career path with complete guidance.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="text-green-100 hover:text-white">Home</Link></li>
            <li><Link to="/about" className="text-green-100 hover:text-white">About Us</Link></li>
            <li><Link to="/contact" className="text-green-100 hover:text-white">Contact</Link></li>
            <li><Link to="/student/register" className="text-green-100 hover:text-white">Apply Now</Link></li>
          </ul>
        </div>

        {/* Services */}
        <div>
          <h4 className="font-semibold text-lg mb-4">Our Services</h4>
          <ul className="space-y-2 text-sm text-green-100">
            <li>Career Counseling</li>
            <li>Admission Guidance</li>
            <li>Bihar Student Credit Card</li>
            <li>Online Classes</li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold text-lg mb-4">Contact Us</h4>
          <div className="space-y-3 text-sm">
            <a href="tel:7903410828" className="flex items-center space-x-2 text-green-100 hover:text-white">
              <Phone size={16} />
              <span>7903410828</span>
            </a>
            <a href="https://wa.me/917903410828" className="flex items-center space-x-2 text-green-100 hover:text-white">
              <MessageCircle size={16} />
              <span>WhatsApp</span>
            </a>
            <a href="mailto:futureeducationzone81@gmail.com" className="flex items-center space-x-2 text-green-100 hover:text-white">
              <Mail size={16} />
              <span>Email Us</span>
            </a>
            <p className="flex items-start space-x-2 text-green-100">
              <MapPin size={16} className="flex-shrink-0 mt-1" />
              <span>Patna, Bihar</span>
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-green-700 pt-6 text-center text-sm text-green-200">
        <p>&copy; {new Date().getFullYear()} Future Education Zone. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

// WhatsApp Float Button
const WhatsAppFloat = () => (
  <a
    href="https://wa.me/917903410828"
    target="_blank"
    rel="noopener noreferrer"
    className="fixed bottom-6 right-6 bg-green-500 text-white p-4 rounded-full shadow-lg z-50 hover:bg-green-600 hover:scale-110 transition-all duration-300"
    data-testid="whatsapp-float"
  >
    <MessageCircle size={28} fill="white" />
  </a>
);

// Banner Slider Component
const BannerSlider = () => {
  const [current, setCurrent] = useState(0);
  const banners = [
    { image: '/images/banner1.png', alt: 'Bihar Student Credit Card' },
    { image: '/images/banner2.png', alt: 'Free Education Support' },
    { image: '/images/banner3.png', alt: 'Special Offer' },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  return (
    <div className="relative w-full h-[300px] sm:h-[400px] lg:h-[500px] overflow-hidden rounded-2xl" data-testid="banner-slider">
      {banners.map((banner, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-500 ${index === current ? 'opacity-100' : 'opacity-0'}`}
        >
          <img src={banner.image} alt={banner.alt} className="w-full h-full object-cover" />
        </div>
      ))}
      
      {/* Navigation Arrows */}
      <button
        onClick={() => setCurrent((prev) => (prev - 1 + banners.length) % banners.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white"
        data-testid="banner-prev"
      >
        <ChevronLeft size={24} className="text-green-700" />
      </button>
      <button
        onClick={() => setCurrent((prev) => (prev + 1) % banners.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white"
        data-testid="banner-next"
      >
        <ChevronRight size={24} className="text-green-700" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`w-3 h-3 rounded-full transition-all ${index === current ? 'bg-orange-500 w-6' : 'bg-white/60'}`}
          />
        ))}
      </div>
    </div>
  );
};

// Quick Action Buttons
const QuickActions = () => {
  const navigate = useNavigate();
  
  const actions = [
    { label: 'Apply Now', icon: UserPlus, color: 'bg-green-600 hover:bg-green-700', action: () => navigate('/student/register') },
    { label: 'Pay ₹199', icon: FileText, color: 'bg-orange-500 hover:bg-orange-600', action: () => navigate('/student/register') },
    { label: 'Call Now', icon: Phone, color: 'bg-blue-600 hover:bg-blue-700', action: () => window.location.href = 'tel:7903410828' },
    { label: 'WhatsApp', icon: MessageCircle, color: 'bg-green-500 hover:bg-green-600', action: () => window.open('https://wa.me/917903410828', '_blank') },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" data-testid="quick-actions">
      {actions.map((action, index) => (
        <button
          key={index}
          onClick={action.action}
          className={`${action.color} text-white py-4 px-6 rounded-xl flex flex-col items-center justify-center space-y-2 transition-all duration-300 hover:scale-105 shadow-lg`}
          data-testid={`quick-action-${action.label.toLowerCase().replace(' ', '-').replace('₹', '')}`}
        >
          <action.icon size={28} />
          <span className="font-semibold">{action.label}</span>
        </button>
      ))}
    </div>
  );
};

// Category Cards
const CategoryCards = () => {
  const categories = [
    { name: 'Engineering & Polytechnic', image: '/images/engineering.png' },
    { name: 'Hotel Management', image: '/images/hotel.png' },
    { name: 'Arts / Science / Commerce', image: '/images/arts.png' },
    { name: 'Computer & IT', image: '/images/computer_girl.png' },
    { name: 'Management & Business', image: '/images/management_girl.png' },
    { name: 'Media, Design & Fine Arts', image: '/images/media_arts.png' },
    { name: 'Law & Architecture', image: '/images/law_architecture.png' },
    { name: 'Medical & Paramedical', image: '/images/computer.png' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="category-cards">
      {categories.map((cat, index) => (
        <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer">
          <img src={cat.image} alt={cat.name} className="w-full h-48 object-cover" />
          <div className="p-4 text-center">
            <h3 className="font-semibold text-green-800">{cat.name}</h3>
          </div>
        </div>
      ))}
    </div>
  );
};

// Home Page
const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="pt-20">
      {/* Banner Section */}
      <section className="px-4 py-6 max-w-7xl mx-auto">
        <BannerSlider />
      </section>

      {/* Quick Actions */}
      <section className="px-4 py-8 max-w-7xl mx-auto">
        <QuickActions />
      </section>

      {/* Welcome Section */}
      <section className="px-4 py-12 bg-gradient-to-r from-green-50 to-orange-50">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-green-800 mb-4">Welcome to Future Education Zone</h2>
          <p className="text-gray-600 max-w-3xl mx-auto mb-8">
            Your trusted partner for career guidance, admission support, and Bihar Student Credit Card assistance. 
            We help students achieve their educational dreams.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/student/register')}
              className="px-8 py-3 bg-green-700 text-white rounded-lg font-semibold hover:bg-green-800 transition-all"
              data-testid="cta-apply-btn"
            >
              Apply for Admission
            </button>
            <button
              onClick={() => navigate('/about')}
              className="px-8 py-3 border-2 border-green-700 text-green-700 rounded-lg font-semibold hover:bg-green-700 hover:text-white transition-all"
              data-testid="cta-learn-more-btn"
            >
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="px-4 py-12 max-w-7xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-green-800 text-center mb-8">Our Course Categories</h2>
        <CategoryCards />
      </section>

      {/* Services Section */}
      <section className="px-4 py-12 bg-green-800 text-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Our Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: GraduationCap, title: 'Career Counseling', desc: 'Expert guidance for your career path' },
              { icon: BookOpen, title: 'Admission Support', desc: 'Complete assistance in admission process' },
              { icon: Award, title: 'Bihar Student Credit Card', desc: 'Help with BSCC application & support' },
              { icon: Users, title: 'Online Classes', desc: 'Quality education from home' },
            ].map((service, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm p-6 rounded-xl text-center hover:bg-white/20 transition-all">
                <service.icon size={48} className="mx-auto mb-4 text-orange-400" />
                <h3 className="font-semibold text-lg mb-2">{service.title}</h3>
                <p className="text-green-100 text-sm">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="px-4 py-12 max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-8 text-white text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Special Offer!</h2>
          <p className="text-5xl font-bold mb-2">
            <span className="line-through text-2xl opacity-70">₹500</span> ₹199
          </p>
          <p className="mb-6">Registration Fee (Limited Time Offer)</p>
          <button
            onClick={() => navigate('/student/register')}
            className="px-8 py-3 bg-white text-orange-600 rounded-lg font-bold hover:bg-gray-100 transition-all"
            data-testid="offer-apply-btn"
          >
            Register Now
          </button>
        </div>
      </section>

      {/* Login Options */}
      <section className="px-4 py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-green-800 text-center mb-8">Login Options</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/student/login" className="bg-white p-6 rounded-xl shadow-lg text-center hover:shadow-xl transition-all" data-testid="login-option-student">
              <GraduationCap size={48} className="mx-auto mb-4 text-green-600" />
              <h3 className="font-semibold text-lg text-green-800 mb-2">Student Login</h3>
              <p className="text-gray-600 text-sm">Admission Portal</p>
            </Link>
            <Link to="/online-class/login" className="bg-white p-6 rounded-xl shadow-lg text-center hover:shadow-xl transition-all" data-testid="login-option-online">
              <BookOpen size={48} className="mx-auto mb-4 text-blue-600" />
              <h3 className="font-semibold text-lg text-green-800 mb-2">Online Class Login</h3>
              <p className="text-gray-600 text-sm">Access your classes</p>
            </Link>
            <Link to="/staff/login" className="bg-white p-6 rounded-xl shadow-lg text-center hover:shadow-xl transition-all" data-testid="login-option-staff">
              <Users size={48} className="mx-auto mb-4 text-orange-600" />
              <h3 className="font-semibold text-lg text-green-800 mb-2">Staff Login</h3>
              <p className="text-gray-600 text-sm">Admin Panel</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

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
      {/* About Section */}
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

      {/* Services */}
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

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-gradient-to-br from-green-600 to-green-700 text-white p-8 rounded-xl">
          <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
          <p className="text-green-100 leading-relaxed">
            Our mission is to empower students with the right information, guidance, and digital support 
            so that they can achieve their educational and career goals without confusion or financial stress.
            We aim to create a digital platform where students can easily apply for courses, track their 
            application status, and get continuous support throughout their education journey.
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-8 rounded-xl">
          <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
          <p className="text-orange-100 leading-relaxed">
            Our vision is to become a leading education consultancy and digital learning support platform 
            in Bihar and across India, helping thousands of students every year to build a better future 
            through quality education and career opportunities.
            We believe in "Education is Power" and we are committed to creating equal opportunities for all students.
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
      alert('Error sending message. Please try again.');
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
          {/* Contact Info */}
          <div>
            <h2 className="text-2xl font-bold text-green-800 mb-6">Get In Touch</h2>
            <div className="space-y-6">
              <a href="tel:7903410828" className="flex items-center space-x-4 p-4 bg-green-50 rounded-xl hover:bg-green-100 transition-all" data-testid="contact-phone">
                <div className="bg-green-600 p-3 rounded-full text-white">
                  <Phone size={24} />
                </div>
                <div>
                  <p className="font-semibold text-green-800">Call Us</p>
                  <p className="text-gray-600">7903410828</p>
                </div>
              </a>

              <a href="https://wa.me/917903410828" target="_blank" rel="noopener noreferrer" className="flex items-center space-x-4 p-4 bg-green-50 rounded-xl hover:bg-green-100 transition-all" data-testid="contact-whatsapp">
                <div className="bg-green-500 p-3 rounded-full text-white">
                  <MessageCircle size={24} />
                </div>
                <div>
                  <p className="font-semibold text-green-800">WhatsApp</p>
                  <p className="text-gray-600">7903410828</p>
                </div>
              </a>

              <a href="mailto:futureeducationzone81@gmail.com" className="flex items-center space-x-4 p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-all" data-testid="contact-email">
                <div className="bg-orange-500 p-3 rounded-full text-white">
                  <Mail size={24} />
                </div>
                <div>
                  <p className="font-semibold text-green-800">Email</p>
                  <p className="text-gray-600">futureeducationzone81@gmail.com</p>
                </div>
              </a>

              <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-xl">
                <div className="bg-blue-500 p-3 rounded-full text-white">
                  <MapPin size={24} />
                </div>
                <div>
                  <p className="font-semibold text-green-800">Office Address</p>
                  <p className="text-gray-600">Patna, Bihar</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <h2 className="text-2xl font-bold text-green-800 mb-6">Send Message</h2>
            {success && (
              <div className="bg-green-100 text-green-700 p-4 rounded-lg mb-4">
                Message sent successfully! We'll contact you soon.
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="contact-form">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Your Name"
                  data-testid="contact-name-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="your@email.com"
                  data-testid="contact-email-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobile</label>
                <input
                  type="tel"
                  required
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Your Mobile Number"
                  data-testid="contact-mobile-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Your Message"
                  data-testid="contact-message-input"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-green-700 text-white rounded-lg font-semibold hover:bg-green-800 transition-all disabled:opacity-50"
                data-testid="contact-submit-btn"
              >
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

// Student Registration Page (will be continued in next file due to size)
const StudentRegisterPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [registrationData, setRegistrationData] = useState(null);
  
  const [form, setForm] = useState({
    full_name: '', father_name: '', mother_name: '', dob: '', gender: '',
    mobile_number: '', alternate_mobile: '', email: '',
    village_city: '', post_office: '', police_station: '', district: '', state: 'Bihar', pin_code: '',
    qualification: '', board_university: '', passing_year: '', marks_percentage: '',
    department: '', course_name: '', mode_of_study: '',
    password: '', confirm_password: ''
  });

  useEffect(() => {
    axios.get(`${API}/departments`).then(res => setDepartments(res.data.departments));
  }, []);

  useEffect(() => {
    if (form.department) {
      axios.get(`${API}/courses/${form.department}`).then(res => setCourses(res.data.courses));
    }
  }, [form.department]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateStep = () => {
    if (step === 1) {
      return form.full_name && form.father_name && form.mother_name && form.dob && form.gender && form.mobile_number && form.email;
    }
    if (step === 2) {
      return form.village_city && form.post_office && form.police_station && form.district && form.state && form.pin_code;
    }
    if (step === 3) {
      return form.qualification && form.board_university && form.passing_year && form.marks_percentage;
    }
    if (step === 4) {
      return form.department && form.course_name && form.mode_of_study;
    }
    if (step === 5) {
      return form.password && form.password === form.confirm_password && form.password.length >= 6;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateStep()) {
      alert('Please fill all required fields correctly');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/students/register`, form);
      setRegistrationData(res.data);
      setStep(6);
    } catch (error) {
      alert(error.response?.data?.detail || 'Registration failed');
    }
    setLoading(false);
  };

  const handlePayment = async () => {
    try {
      const orderRes = await axios.post(`${API}/payment/create-order`, {
        student_id: registrationData.student_id,
        amount: 19900
      });

      if (orderRes.data.mock) {
        // Mock payment for testing
        await axios.post(`${API}/payment/verify`, {
          razorpay_order_id: orderRes.data.order_id,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: 'mock_signature',
          student_id: registrationData.student_id
        });
        alert('Payment successful! (Test Mode)');
        navigate('/student/login');
        return;
      }

      // Real Razorpay payment
      const options = {
        key: orderRes.data.key_id,
        amount: orderRes.data.amount,
        currency: orderRes.data.currency,
        name: 'Future Education Zone',
        description: 'Registration Fee',
        order_id: orderRes.data.order_id,
        handler: async function (response) {
          await axios.post(`${API}/payment/verify`, {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            student_id: registrationData.student_id
          });
          alert('Payment successful!');
          navigate('/student/login');
        },
        prefill: {
          name: form.full_name,
          email: form.email,
          contact: form.mobile_number
        },
        theme: { color: '#1B5E20' }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      alert('Payment initiation failed');
    }
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-800">Basic Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <input type="text" name="full_name" value={form.full_name} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-full-name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Father's Name *</label>
                <input type="text" name="father_name" value={form.father_name} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-father-name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mother's Name *</label>
                <input type="text" name="mother_name" value={form.mother_name} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-mother-name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                <input type="date" name="dob" value={form.dob} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-dob" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                <select name="gender" value={form.gender} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-gender">
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number *</label>
                <input type="tel" name="mobile_number" value={form.mobile_number} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-mobile" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alternate Mobile</label>
                <input type="tel" name="alternate_mobile" value={form.alternate_mobile} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" data-testid="reg-alt-mobile" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email ID *</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-email" />
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-800">Address Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Village/City *</label>
                <input type="text" name="village_city" value={form.village_city} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-village" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Post Office *</label>
                <input type="text" name="post_office" value={form.post_office} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-post-office" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Police Station *</label>
                <input type="text" name="police_station" value={form.police_station} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-police-station" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">District *</label>
                <input type="text" name="district" value={form.district} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-district" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                <input type="text" name="state" value={form.state} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-state" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pin Code *</label>
                <input type="text" name="pin_code" value={form.pin_code} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-pincode" />
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-800">Education Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Qualification *</label>
                <select name="qualification" value={form.qualification} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-qualification">
                  <option value="">Select Qualification</option>
                  <option value="10th">10th</option>
                  <option value="12th">12th</option>
                  <option value="Graduate">Graduate</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Board/University *</label>
                <input type="text" name="board_university" value={form.board_university} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-board" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Passing Year *</label>
                <input type="text" name="passing_year" value={form.passing_year} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-passing-year" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Marks/Percentage *</label>
                <input type="text" name="marks_percentage" value={form.marks_percentage} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-marks" />
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-800">Course Selection</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                <select name="department" value={form.department} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-department">
                  <option value="">Select Department</option>
                  {departments.map((dept, i) => (
                    <option key={i} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Course Name *</label>
                <select name="course_name" value={form.course_name} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-course" disabled={!form.department}>
                  <option value="">Select Course</option>
                  {courses.map((course, i) => (
                    <option key={i} value={course}>{course}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mode of Study *</label>
                <div className="space-y-2">
                  {['Regular', 'Online', 'Cash', 'Bihar Student Credit Card Yojana'].map((mode) => (
                    <label key={mode} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="mode_of_study"
                        value={mode}
                        checked={form.mode_of_study === mode}
                        onChange={handleChange}
                        className="text-green-600"
                        data-testid={`reg-mode-${mode.toLowerCase().replace(/ /g, '-')}`}
                      />
                      <span>{mode}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-800">Create Password</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password * (min 6 characters)</label>
                <input type="password" name="password" value={form.password} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required minLength={6} data-testid="reg-password" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
                <input type="password" name="confirm_password" value={form.confirm_password} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" required data-testid="reg-confirm-password" />
                {form.password && form.confirm_password && form.password !== form.confirm_password && (
                  <p className="text-red-500 text-sm mt-1">Passwords do not match</p>
                )}
              </div>
            </div>
          </div>
        );
      case 6:
        return (
          <div className="text-center space-y-6">
            <div className="bg-green-100 p-6 rounded-xl">
              <CheckCircle size={64} className="mx-auto text-green-600 mb-4" />
              <h3 className="text-xl font-bold text-green-800">Registration Successful!</h3>
              <p className="text-gray-600 mt-2">Please save your credentials:</p>
              <div className="mt-4 p-4 bg-white rounded-lg">
                <p className="font-semibold">Registration Number: <span className="text-green-700">{registrationData?.registration_number}</span></p>
                <p className="font-semibold">Application ID: <span className="text-orange-600">{registrationData?.application_id}</span></p>
              </div>
            </div>
            <div className="bg-orange-50 p-6 rounded-xl">
              <h4 className="font-semibold text-lg mb-2">Complete Payment</h4>
              <p className="text-gray-600 mb-4">Registration Fee: <span className="line-through">₹500</span> <span className="text-2xl font-bold text-orange-600">₹199</span></p>
              <button
                onClick={handlePayment}
                className="px-8 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-all"
                data-testid="pay-now-btn"
              >
                Pay ₹199 Now
              </button>
            </div>
          </div>
        );
      default:
        return null;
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
        {/* Progress Steps */}
        {step < 6 && (
          <div className="flex justify-between mb-8">
            {['Basic', 'Address', 'Education', 'Course', 'Password'].map((s, i) => (
              <div key={i} className={`flex flex-col items-center ${i + 1 <= step ? 'text-green-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${i + 1 <= step ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>
                  {i + 1}
                </div>
                <span className="text-xs mt-1 hidden sm:block">{s}</span>
              </div>
            ))}
          </div>
        )}

        {/* Form */}
        <div className="bg-white p-6 rounded-xl shadow-lg" data-testid="registration-form">
          {renderStep()}

          {/* Navigation Buttons */}
          {step < 6 && (
            <div className="flex justify-between mt-8">
              {step > 1 && (
                <button
                  onClick={() => setStep(step - 1)}
                  className="px-6 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50"
                  data-testid="prev-step-btn"
                >
                  Previous
                </button>
              )}
              <div className="flex-1" />
              {step < 5 ? (
                <button
                  onClick={() => validateStep() && setStep(step + 1)}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  data-testid="next-step-btn"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={loading || !validateStep()}
                  className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50"
                  data-testid="submit-registration-btn"
                >
                  {loading ? 'Submitting...' : 'Submit Registration'}
                </button>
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
          <div className="text-center mb-8">
            <GraduationCap size={48} className="mx-auto text-green-600 mb-4" />
            <h2 className="text-2xl font-bold text-green-800">Student Login</h2>
            <p className="text-gray-600">Admission Portal</p>
          </div>

          {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4" data-testid="student-login-form">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Registration Number</label>
              <input
                type="text"
                value={form.registration_number}
                onChange={(e) => setForm({ ...form, registration_number: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="Enter Registration Number"
                required
                data-testid="login-reg-number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="Enter Password"
                required
                data-testid="login-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
              data-testid="login-submit-btn"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">Don't have an account?</p>
            <Link to="/student/register" className="text-green-600 font-semibold hover:underline">Register Now</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

// Student Dashboard
const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate('/student/login');
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6">
            <h1 className="text-2xl font-bold">Welcome, {user.full_name}</h1>
            <p className="text-green-100">Student Dashboard</p>
          </div>

          <div className="p-6">
            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Registration Number</p>
                <p className="text-xl font-bold text-green-700">{user.registration_number}</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Application ID</p>
                <p className="text-xl font-bold text-orange-600">{user.application_id}</p>
              </div>
              <div className={`p-4 rounded-lg ${user.payment_status === 'Success' ? 'bg-green-100' : 'bg-yellow-100'}`}>
                <p className="text-sm text-gray-600">Payment Status</p>
                <p className={`text-xl font-bold ${user.payment_status === 'Success' ? 'text-green-700' : 'text-yellow-700'}`}>
                  {user.payment_status || 'Pending'}
                </p>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-lg text-green-800 mb-4">Personal Details</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-600">Name:</span> {user.full_name}</p>
                  <p><span className="text-gray-600">Father's Name:</span> {user.father_name}</p>
                  <p><span className="text-gray-600">Mother's Name:</span> {user.mother_name}</p>
                  <p><span className="text-gray-600">DOB:</span> {user.dob}</p>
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
                  <p><span className="text-gray-600">Qualification:</span> {user.qualification}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Online Class Registration
const OnlineClassRegisterPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', father_name: '', mobile_number: '', whatsapp_number: '', course_name: '', password: '', confirm_password: ''
  });
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    axios.get(`${API}/online-class-courses`).then(res => setCourses(res.data.courses));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      alert('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/online-students/register`, form);
      alert(`Registration successful! Your Registration Number: ${res.data.registration_number}`);
      navigate('/online-class/login');
    } catch (error) {
      alert(error.response?.data?.detail || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <div className="text-center mb-8">
            <BookOpen size={48} className="mx-auto text-blue-600 mb-4" />
            <h2 className="text-2xl font-bold text-green-800">Online Class Registration</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" data-testid="online-class-reg-form">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required data-testid="online-reg-name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Father's Name *</label>
              <input type="text" value={form.father_name} onChange={(e) => setForm({ ...form, father_name: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required data-testid="online-reg-father" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number *</label>
              <input type="tel" value={form.mobile_number} onChange={(e) => setForm({ ...form, mobile_number: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required data-testid="online-reg-mobile" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number *</label>
              <input type="tel" value={form.whatsapp_number} onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required data-testid="online-reg-whatsapp" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course *</label>
              <select value={form.course_name} onChange={(e) => setForm({ ...form, course_name: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required data-testid="online-reg-course">
                <option value="">Select Course</option>
                {courses.map((c, i) => <option key={i} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required minLength={6} data-testid="online-reg-password" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
              <input type="password" value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required data-testid="online-reg-confirm-password" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50" data-testid="online-reg-submit">
              {loading ? 'Registering...' : 'Register'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/online-class/login" className="text-blue-600 hover:underline">Already registered? Login</Link>
          </div>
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
            <BookOpen size={48} className="mx-auto text-blue-600 mb-4" />
            <h2 className="text-2xl font-bold text-green-800">Online Class Login</h2>
          </div>

          {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4" data-testid="online-login-form">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Registration Number</label>
              <input type="text" value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} className="w-full px-4 py-3 border rounded-lg" required data-testid="online-login-reg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 border rounded-lg" required data-testid="online-login-password" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50" data-testid="online-login-submit">
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/online-class/register" className="text-blue-600 hover:underline">New student? Register</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

// Online Class Dashboard
const OnlineClassDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate('/online-class/login');
  }, [user, navigate]);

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
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Registration Number</p>
                <p className="text-xl font-bold text-blue-700">{user.registration_number}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Course</p>
                <p className="text-xl font-bold text-green-700">{user.course_name}</p>
              </div>
            </div>

            <div className="border rounded-lg p-6 text-center">
              <BookOpen size={64} className="mx-auto text-blue-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Online Classes</h3>
              <p className="text-gray-600 mb-4">Your online classes will appear here.</p>
              <a href="https://wa.me/917903410828" target="_blank" rel="noopener noreferrer" className="inline-block px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">
                Contact for Class Schedule
              </a>
            </div>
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
          <div className="text-center mb-8">
            <Users size={48} className="mx-auto text-orange-600 mb-4" />
            <h2 className="text-2xl font-bold text-green-800">Staff Login</h2>
          </div>

          {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4" data-testid="staff-login-form">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Staff ID</label>
              <input type="text" value={form.staff_id} onChange={(e) => setForm({ ...form, staff_id: e.target.value })} className="w-full px-4 py-3 border rounded-lg" required data-testid="staff-login-id" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 border rounded-lg" required data-testid="staff-login-password" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 disabled:opacity-50" data-testid="staff-login-submit">
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Staff Dashboard
const StaffDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [onlineStudents, setOnlineStudents] = useState([]);
  const [activeTab, setActiveTab] = useState('admission');

  useEffect(() => {
    if (!user) {
      navigate('/staff/login');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      const [admRes, onlineRes] = await Promise.all([
        axios.get(`${API}/staff/students`),
        axios.get(`${API}/staff/online-students`)
      ]);
      setStudents(admRes.data.students);
      setOnlineStudents(onlineRes.data.students);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6">
            <h1 className="text-2xl font-bold">Staff Dashboard</h1>
            <p className="text-orange-100">Welcome, {user.name || user.staff_id}</p>
          </div>

          <div className="p-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Admissions</p>
                <p className="text-3xl font-bold text-green-700">{students.length}</p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Online Class Students</p>
                <p className="text-3xl font-bold text-blue-700">{onlineStudents.length}</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Paid Students</p>
                <p className="text-3xl font-bold text-orange-700">{students.filter(s => s.payment_status === 'Success').length}</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-4 mb-6 border-b">
              <button
                onClick={() => setActiveTab('admission')}
                className={`pb-2 px-4 font-medium ${activeTab === 'admission' ? 'border-b-2 border-green-600 text-green-600' : 'text-gray-500'}`}
                data-testid="tab-admission"
              >
                Admission Students
              </button>
              <button
                onClick={() => setActiveTab('online')}
                className={`pb-2 px-4 font-medium ${activeTab === 'online' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
                data-testid="tab-online"
              >
                Online Class Students
              </button>
            </div>

            {/* Tables */}
            {activeTab === 'admission' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">Reg. No.</th>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Mobile</th>
                      <th className="px-4 py-3 text-left">Course</th>
                      <th className="px-4 py-3 text-left">Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s, i) => (
                      <tr key={i} className="border-b">
                        <td className="px-4 py-3">{s.registration_number}</td>
                        <td className="px-4 py-3">{s.full_name}</td>
                        <td className="px-4 py-3">{s.mobile_number}</td>
                        <td className="px-4 py-3">{s.course_name}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-xs ${s.payment_status === 'Success' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                            {s.payment_status || 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {students.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No students found</td></tr>}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">Reg. No.</th>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Mobile</th>
                      <th className="px-4 py-3 text-left">WhatsApp</th>
                      <th className="px-4 py-3 text-left">Course</th>
                    </tr>
                  </thead>
                  <tbody>
                    {onlineStudents.map((s, i) => (
                      <tr key={i} className="border-b">
                        <td className="px-4 py-3">{s.registration_number}</td>
                        <td className="px-4 py-3">{s.name}</td>
                        <td className="px-4 py-3">{s.mobile_number}</td>
                        <td className="px-4 py-3">{s.whatsapp_number}</td>
                        <td className="px-4 py-3">{s.course_name}</td>
                      </tr>
                    ))}
                    {onlineStudents.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No students found</td></tr>}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  return (
    <AuthProvider>
      <div className="App">
        <BrowserRouter>
          <Header />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/student/register" element={<StudentRegisterPage />} />
            <Route path="/student/login" element={<StudentLoginPage />} />
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/online-class/register" element={<OnlineClassRegisterPage />} />
            <Route path="/online-class/login" element={<OnlineClassLoginPage />} />
            <Route path="/online-class/dashboard" element={<OnlineClassDashboard />} />
            <Route path="/staff/login" element={<StaffLoginPage />} />
            <Route path="/staff/dashboard" element={<StaffDashboard />} />
          </Routes>
          <Footer />
          <WhatsAppFloat />
        </BrowserRouter>
      </div>
    </AuthProvider>
  );
}

export default App;
