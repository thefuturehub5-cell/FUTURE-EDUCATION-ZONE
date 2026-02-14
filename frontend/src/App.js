import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, Header, Footer, WhatsAppFloat, HomePage } from "./components/AppComponents";
import { AboutPage, ContactPage, CoursesPage, BSCCPage, StudentRegisterPage, StudentLoginPage, StudentDashboard } from "./components/StudentPages";
import { OnlineClassRegisterPage, OnlineClassLoginPage, OnlineClassDashboard, StaffRegisterPage, StaffLoginPage, StaffDashboard, AdminLoginPage, AdminDashboard } from "./components/AdminStaffPages";

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <BrowserRouter>
          <Header />
          <Routes>
            {/* Public Pages */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/bihar-student-credit-card" element={<BSCCPage />} />
            
            {/* Student (Admission) */}
            <Route path="/student/register" element={<StudentRegisterPage />} />
            <Route path="/student/login" element={<StudentLoginPage />} />
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            
            {/* Online Class */}
            <Route path="/online-class/register" element={<OnlineClassRegisterPage />} />
            <Route path="/online-class/login" element={<OnlineClassLoginPage />} />
            <Route path="/online-class/dashboard" element={<OnlineClassDashboard />} />
            
            {/* Staff */}
            <Route path="/staff/register" element={<StaffRegisterPage />} />
            <Route path="/staff/login" element={<StaffLoginPage />} />
            <Route path="/staff/dashboard" element={<StaffDashboard />} />
            
            {/* Admin */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Routes>
          <Footer />
          <WhatsAppFloat />
        </BrowserRouter>
      </div>
    </AuthProvider>
  );
}

export default App;
