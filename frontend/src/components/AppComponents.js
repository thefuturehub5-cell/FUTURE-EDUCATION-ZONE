import React, { useState, useEffect, createContext, useContext } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { 
  Phone, MessageCircle, Mail, MapPin, Menu, X, ChevronLeft, ChevronRight, 
  GraduationCap, BookOpen, Users, Award, CheckCircle, Clock, FileText, 
  User, LogOut, Home as HomeIcon, Info, PhoneCall, UserPlus, LogIn,
  Facebook, Instagram, Youtube, Twitter, Linkedin, Edit, Trash2, Eye,
  Bell, CreditCard, Download, Building, Shield, Play, MoreVertical
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);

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

// Header Component with 3-dot menu for Staff Login
const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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
    { name: 'Courses', path: '/courses', icon: BookOpen },
    { name: 'BSCC', path: '/bihar-student-credit-card', icon: CreditCard },
    { name: 'Contact', path: '/contact', icon: PhoneCall },
  ];

  const getDashboardPath = () => {
    if (userType === 'admin' || userType === 'staff') return '/admin/dashboard';
    if (userType === 'online-student') return '/online-class/dashboard';
    return '/student/dashboard';
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-white/95 backdrop-blur-sm'}`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center space-x-3" data-testid="logo-link">
            <img src="/images/logo.png" alt="Future Education Zone" className="h-16 w-16 object-contain" />
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-green-800">Future Education Zone</h1>
              <p className="text-xs text-orange-600 font-medium">Education is Power</p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                data-testid={`nav-${link.name.toLowerCase().replace(' ', '-')}`}
                className={`flex items-center space-x-1 font-medium transition-colors ${
                  location.pathname === link.path ? 'text-green-700' : 'text-gray-700 hover:text-green-700'
                }`}
              >
                <link.icon size={16} />
                <span>{link.name}</span>
              </Link>
            ))}
          </nav>

          <div className="hidden lg:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <Link
                  to={getDashboardPath()}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100"
                  data-testid="dashboard-link"
                >
                  <User size={18} />
                  <span className="max-w-24 truncate">{user.name || user.full_name || user.staff_id}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                  data-testid="logout-btn"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <>
                <Link to="/student/login" className="px-4 py-2 text-green-700 border border-green-700 rounded-lg hover:bg-green-50 font-medium" data-testid="student-login-btn">
                  Login
                </Link>
                <Link to="/student/register" className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium" data-testid="apply-now-btn">
                  Apply Now
                </Link>
                {/* 3-dot menu for Staff/Admin Login */}
                <div className="relative">
                  <button 
                    onClick={() => setMenuOpen(!menuOpen)} 
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    data-testid="more-menu-btn"
                  >
                    <MoreVertical size={20} />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                      <Link to="/staff/login" onClick={() => setMenuOpen(false)} className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100">
                        <Users size={18} className="mr-2" />Staff Login
                      </Link>
                      <Link to="/admin/login" onClick={() => setMenuOpen(false)} className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100">
                        <Shield size={18} className="mr-2" />Admin Login
                      </Link>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <button onClick={() => setIsOpen(!isOpen)} className="lg:hidden p-2 text-gray-700" data-testid="mobile-menu-btn">
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {isOpen && (
          <div className="lg:hidden py-4 border-t">
            <nav className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <Link key={link.path} to={link.path} onClick={() => setIsOpen(false)} className="flex items-center space-x-2 px-4 py-3 text-gray-700 hover:bg-green-50 rounded-lg">
                  <link.icon size={18} />
                  <span>{link.name}</span>
                </Link>
              ))}
              <hr className="my-2" />
              {user ? (
                <>
                  <Link to={getDashboardPath()} onClick={() => setIsOpen(false)} className="flex items-center space-x-2 px-4 py-3 text-green-700 hover:bg-green-50 rounded-lg">
                    <User size={18} /><span>Dashboard</span>
                  </Link>
                  <button onClick={() => { handleLogout(); setIsOpen(false); }} className="flex items-center space-x-2 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg">
                    <LogOut size={18} /><span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link to="/student/login" onClick={() => setIsOpen(false)} className="px-4 py-3 text-center text-green-700 border border-green-700 rounded-lg mx-4">Login</Link>
                  <Link to="/student/register" onClick={() => setIsOpen(false)} className="px-4 py-3 text-center bg-orange-500 text-white rounded-lg mx-4 mt-2">Apply Now</Link>
                  <hr className="my-2" />
                  <Link to="/staff/login" onClick={() => setIsOpen(false)} className="flex items-center space-x-2 px-4 py-3 text-purple-700 hover:bg-purple-50 rounded-lg">
                    <Users size={18} /><span>Staff Login</span>
                  </Link>
                  <Link to="/admin/login" onClick={() => setIsOpen(false)} className="flex items-center space-x-2 px-4 py-3 text-orange-700 hover:bg-orange-50 rounded-lg">
                    <Shield size={18} /><span>Admin Login</span>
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

// Social Media Icons
const SocialIcons = ({ className = "" }) => (
  <div className={`flex items-center space-x-4 ${className}`}>
    <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:scale-110 transition-transform" data-testid="social-facebook">
      <Facebook size={24} />
    </a>
    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:scale-110 transition-transform" data-testid="social-instagram">
      <Instagram size={24} />
    </a>
    <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="text-red-600 hover:scale-110 transition-transform" data-testid="social-youtube">
      <Youtube size={24} />
    </a>
    <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:scale-110 transition-transform" data-testid="social-twitter">
      <Twitter size={24} />
    </a>
    <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:scale-110 transition-transform" data-testid="social-linkedin">
      <Linkedin size={24} />
    </a>
  </div>
);

// Footer Component
const Footer = () => (
  <footer className="bg-gradient-to-b from-green-800 to-green-900 text-white pt-12 pb-6">
    <div className="max-w-7xl mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
        <div>
          <div className="flex items-center space-x-3 mb-4">
            <img src="/images/logo.png" alt="Logo" className="h-12 w-12 object-contain bg-white rounded-lg p-1" />
            <div>
              <h3 className="font-bold text-lg">Future Education Zone</h3>
              <p className="text-xs text-green-200">Education is Power</p>
            </div>
          </div>
          <p className="text-green-100 text-sm mb-4">Trusted education consultancy helping students choose the right career path.</p>
          <SocialIcons className="justify-start" />
        </div>

        <div>
          <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="text-green-100 hover:text-white">Home</Link></li>
            <li><Link to="/about" className="text-green-100 hover:text-white">About Us</Link></li>
            <li><Link to="/courses" className="text-green-100 hover:text-white">All Courses</Link></li>
            <li><Link to="/bihar-student-credit-card" className="text-green-100 hover:text-white">Bihar Student Credit Card</Link></li>
            <li><Link to="/contact" className="text-green-100 hover:text-white">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-lg mb-4">Login Options</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/student/login" className="text-green-100 hover:text-white">Student Login (Admission)</Link></li>
            <li><Link to="/online-class/login" className="text-green-100 hover:text-white">Online Class Login</Link></li>
            <li><Link to="/staff/login" className="text-green-100 hover:text-white">Staff Login</Link></li>
            <li><Link to="/admin/login" className="text-green-100 hover:text-white">Admin Login</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-lg mb-4">Contact Us</h4>
          <div className="space-y-3 text-sm">
            <a href="tel:7903410828" className="flex items-center space-x-2 text-green-100 hover:text-white">
              <Phone size={16} /><span>7903410828</span>
            </a>
            <a href="https://wa.me/917903410828" className="flex items-center space-x-2 text-green-100 hover:text-white">
              <MessageCircle size={16} /><span>WhatsApp</span>
            </a>
            <a href="mailto:futureeducationzone81@gmail.com" className="flex items-center space-x-2 text-green-100 hover:text-white">
              <Mail size={16} /><span>Email Us</span>
            </a>
            <p className="flex items-start space-x-2 text-green-100">
              <MapPin size={16} className="flex-shrink-0 mt-1" /><span>Patna, Bihar</span>
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-green-700 pt-6 text-center text-sm text-green-200">
        <p>&copy; {new Date().getFullYear()} Future Education Zone. All rights reserved.</p>
        <p className="mt-2">
          <a href="https://www.futureeducationzone.com" className="hover:text-white" target="_blank" rel="noopener noreferrer">
            www.futureeducationzone.com
          </a>
        </p>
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

// Banner Slider - FIXED
const BannerSlider = () => {
  const [current, setCurrent] = useState(0);
  const banners = [
    { image: '/images/banner1.png', alt: 'Bihar Student Credit Card' },
    { image: '/images/banner2.png', alt: 'Free Education Support' },
    { image: '/images/banner3.png', alt: 'Special Offer' },
    { image: '/images/medical_courses.png', alt: 'Medical Courses' },
    { image: '/images/paramedical_courses.png', alt: 'Paramedical Courses' },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  return (
    <div className="relative w-full h-[250px] sm:h-[350px] lg:h-[450px] overflow-hidden rounded-2xl bg-gray-100" data-testid="banner-slider">
      {banners.map((banner, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-500 flex items-center justify-center ${index === current ? 'opacity-100' : 'opacity-0'}`}
        >
          <img 
            src={banner.image} 
            alt={banner.alt} 
            className="max-w-full max-h-full object-contain"
          />
        </div>
      ))}
      
      <button
        onClick={() => setCurrent((prev) => (prev - 1 + banners.length) % banners.length)}
        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white shadow-md"
        data-testid="banner-prev"
      >
        <ChevronLeft size={24} className="text-green-700" />
      </button>
      <button
        onClick={() => setCurrent((prev) => (prev + 1) % banners.length)}
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white shadow-md"
        data-testid="banner-next"
      >
        <ChevronRight size={24} className="text-green-700" />
      </button>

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
    { label: 'Pay ₹199', icon: CreditCard, color: 'bg-orange-500 hover:bg-orange-600', action: () => navigate('/student/register') },
    { label: 'Call Now', icon: Phone, color: 'bg-blue-600 hover:bg-blue-700', action: () => window.location.href = 'tel:7903410828' },
    { label: 'WhatsApp', icon: MessageCircle, color: 'bg-green-500 hover:bg-green-600', action: () => window.open('https://wa.me/917903410828', '_blank') },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" data-testid="quick-actions">
      {actions.map((action, index) => (
        <button
          key={index}
          onClick={action.action}
          className={`${action.color} text-white py-4 px-4 rounded-xl flex flex-col items-center justify-center space-y-2 transition-all duration-300 hover:scale-105 shadow-lg`}
          data-testid={`quick-action-${index}`}
        >
          <action.icon size={28} />
          <span className="font-semibold text-sm sm:text-base">{action.label}</span>
        </button>
      ))}
    </div>
  );
};

// Category Cards with Apply Button
const CategoryCards = () => {
  const navigate = useNavigate();
  const categories = [
    { name: 'Engineering & Polytechnic', image: '/images/engineering.png', dept: 'Engineering' },
    { name: 'Hotel Management', image: '/images/hotel_hospitality.png', dept: 'Hotel Management & Yoga' },
    { name: 'Arts / Science / Commerce', image: '/images/arts.png', dept: 'General Higher Education' },
    { name: 'Computer & IT', image: '/images/computer_girl.png', dept: 'Computer & IT' },
    { name: 'Management & Business', image: '/images/management_girl.png', dept: 'Business & Arts' },
    { name: 'Media, Design & Fine Arts', image: '/images/media_arts.png', dept: 'Food, Media & Fashion' },
    { name: 'Law & Architecture', image: '/images/law_architecture.png', dept: 'Law' },
    { name: 'Medical & Paramedical', image: '/images/medical.png', dept: 'Medical' },
    { name: 'Pharmacy', image: '/images/pharmacy.png', dept: 'Pharmacy' },
    { name: 'Education, Yoga & Physical', image: '/images/yoga_physical.png', dept: 'Education, Yoga & Physical' },
    { name: 'Traditional Courses', image: '/images/traditional.png', dept: 'Traditional Courses' },
    { name: 'Online Classes', image: '/images/online_class.png', dept: 'online' },
  ];

  const handleApply = (cat) => {
    if (cat.dept === 'online') {
      navigate('/online-class/register');
    } else {
      navigate(`/student/register?department=${encodeURIComponent(cat.dept)}`);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="category-cards">
      {categories.map((cat, index) => (
        <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group">
          <div className="relative">
            <img src={cat.image} alt={cat.name} className="w-full h-48 object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button
                onClick={() => handleApply(cat)}
                className="px-6 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transform translate-y-4 group-hover:translate-y-0 transition-transform"
              >
                Apply Now
              </button>
            </div>
          </div>
          <div className="p-4 text-center">
            <h3 className="font-semibold text-green-800">{cat.name}</h3>
            <button
              onClick={() => handleApply(cat)}
              className="mt-2 text-sm text-orange-600 hover:text-orange-700 font-medium"
            >
              View Courses →
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

// Online Class Section
const OnlineClassSection = () => {
  const navigate = useNavigate();
  return (
    <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-8 text-white">
      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="md:w-1/3">
          <img src="/images/online_class.png" alt="Online Class" className="w-full max-w-xs mx-auto rounded-xl" />
        </div>
        <div className="md:w-2/3 text-center md:text-left">
          <h2 className="text-3xl font-bold mb-4">Online Classes</h2>
          <p className="text-green-100 mb-4">Learn from home with our quality online courses. DCA, DTP, TALLY, ADCA, Nursing courses and more!</p>
          <div className="flex flex-wrap gap-2 mb-6 justify-center md:justify-start">
            {['DCA', 'DTP', 'TALLY', 'ADCA', 'BCA', 'BBA'].map((course) => (
              <span key={course} className="px-3 py-1 bg-white/20 rounded-full text-sm">{course}</span>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 justify-center md:justify-start">
            <button onClick={() => navigate('/online-class/register')} className="px-6 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600">
              Register Now
            </button>
            <button onClick={() => navigate('/online-class/login')} className="px-6 py-3 bg-white text-green-700 rounded-lg font-semibold hover:bg-gray-100">
              Student Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Coming Soon Section
const ComingSoonSection = () => (
  <div className="bg-gray-100 rounded-2xl p-8 text-center">
    <h2 className="text-2xl font-bold text-gray-800 mb-4">Coming Soon</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div className="bg-white p-6 rounded-xl shadow">
        <CreditCard size={48} className="mx-auto text-blue-500 mb-3" />
        <h3 className="font-semibold">Mobile Recharge</h3>
        <p className="text-sm text-gray-500">Recharge your mobile easily</p>
      </div>
      <div className="bg-white p-6 rounded-xl shadow">
        <Building size={48} className="mx-auto text-green-500 mb-3" />
        <h3 className="font-semibold">Bill Payment</h3>
        <p className="text-sm text-gray-500">Pay your bills online</p>
      </div>
      <div className="bg-white p-6 rounded-xl shadow">
        <Shield size={48} className="mx-auto text-purple-500 mb-3" />
        <h3 className="font-semibold">Insurance</h3>
        <p className="text-sm text-gray-500">Insurance services</p>
      </div>
    </div>
  </div>
);

// Home Page
const HomePage = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    axios.get(`${API}/notifications`).then(res => setNotifications(res.data.notifications || [])).catch(() => {});
  }, []);

  return (
    <div className="pt-20">
      {/* Notification Bar */}
      {notifications.length > 0 && (
        <div className="bg-orange-500 text-white py-2 px-4 overflow-hidden">
          <div className="animate-marquee whitespace-nowrap">
            {notifications.map((n, i) => (
              <span key={i} className="mx-8">
                <Bell size={16} className="inline mr-2" />
                {n.title}: {n.message}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Banner Section */}
      <section className="px-4 py-6 max-w-7xl mx-auto">
        <BannerSlider />
      </section>

      {/* Quick Actions */}
      <section className="px-4 py-6 max-w-7xl mx-auto">
        <QuickActions />
      </section>

      {/* Social Media */}
      <section className="px-4 py-4 max-w-7xl mx-auto flex justify-center">
        <div className="bg-white shadow-lg rounded-full px-8 py-3 flex items-center space-x-4">
          <span className="text-gray-600 font-medium">Follow Us:</span>
          <SocialIcons />
        </div>
      </section>

      {/* Welcome Section */}
      <section className="px-4 py-12 bg-gradient-to-r from-green-50 to-orange-50">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-green-800 mb-4">Welcome to Future Education Zone</h2>
          <p className="text-gray-600 max-w-3xl mx-auto mb-8">
            Your trusted partner for career guidance, admission support, and Bihar Student Credit Card assistance.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button onClick={() => navigate('/student/register')} className="px-8 py-3 bg-green-700 text-white rounded-lg font-semibold hover:bg-green-800">
              Apply for Admission
            </button>
            <button onClick={() => navigate('/bihar-student-credit-card')} className="px-8 py-3 border-2 border-green-700 text-green-700 rounded-lg font-semibold hover:bg-green-700 hover:text-white">
              Bihar Student Credit Card
            </button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="px-4 py-12 max-w-7xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-green-800 text-center mb-8">Our Course Categories</h2>
        <CategoryCards />
      </section>

      {/* Online Class Section */}
      <section className="px-4 py-8 max-w-7xl mx-auto">
        <OnlineClassSection />
      </section>

      {/* Services Section */}
      <section className="px-4 py-12 bg-green-800 text-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Our Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: GraduationCap, title: 'Career Counseling', desc: 'Expert guidance for your career' },
              { icon: BookOpen, title: 'Admission Support', desc: 'Complete admission assistance' },
              { icon: Award, title: 'Bihar Student Credit Card', desc: 'BSCC application support' },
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
          <button onClick={() => navigate('/student/register')} className="px-8 py-3 bg-white text-orange-600 rounded-lg font-bold hover:bg-gray-100">
            Register Now
          </button>
        </div>
      </section>

      {/* Login Options */}
      <section className="px-4 py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-green-800 text-center mb-8">Login Options</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Link to="/student/login" className="bg-white p-6 rounded-xl shadow-lg text-center hover:shadow-xl transition-all">
              <GraduationCap size={48} className="mx-auto mb-4 text-green-600" />
              <h3 className="font-semibold text-lg text-green-800 mb-2">Student Login</h3>
              <p className="text-gray-600 text-sm">Admission Portal</p>
            </Link>
            <Link to="/online-class/login" className="bg-white p-6 rounded-xl shadow-lg text-center hover:shadow-xl transition-all">
              <Play size={48} className="mx-auto mb-4 text-blue-600" />
              <h3 className="font-semibold text-lg text-green-800 mb-2">Online Class</h3>
              <p className="text-gray-600 text-sm">Access classes</p>
            </Link>
            <Link to="/staff/login" className="bg-white p-6 rounded-xl shadow-lg text-center hover:shadow-xl transition-all">
              <Users size={48} className="mx-auto mb-4 text-purple-600" />
              <h3 className="font-semibold text-lg text-green-800 mb-2">Staff Login</h3>
              <p className="text-gray-600 text-sm">Staff Panel</p>
            </Link>
            <Link to="/admin/login" className="bg-white p-6 rounded-xl shadow-lg text-center hover:shadow-xl transition-all">
              <Shield size={48} className="mx-auto mb-4 text-orange-600" />
              <h3 className="font-semibold text-lg text-green-800 mb-2">Admin Login</h3>
              <p className="text-gray-600 text-sm">Admin Panel</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Coming Soon */}
      <section className="px-4 py-12 max-w-7xl mx-auto">
        <ComingSoonSection />
      </section>
    </div>
  );
};

// Export all components - Part 1
export { AuthProvider, useAuth, Header, Footer, WhatsAppFloat, HomePage, SocialIcons, API, BACKEND_URL };
