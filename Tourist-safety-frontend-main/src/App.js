import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./components/LandingPage";
import LoginPage from "./components/Login";
import SignupPage from "./components/Signup";
import DashboardPage from "./components/Dashboard";
import TouristDashboard from "./components/TouristDashboard";
import EnhancedTouristDashboard from "./components/EnhancedTouristDashboard";
import EmployeeDashboard from "./components/EmployeeDashboard";
import AdminDashboard from "./components/AdminDashboard";
import ServiceBooking from "./components/ServiceBooking";
import BookingConfirmation from "./components/BookingConfirmation";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/touristdashboard" element={<TouristDashboard />} />
        <Route path="/enhanced-tourist-dashboard" element={<EnhancedTouristDashboard />} />
        <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/book-service" element={<ServiceBooking />} />
        <Route path="/booking-confirmation" element={<BookingConfirmation />} />
      </Routes>
    </Router>
  );
}

export default App;
