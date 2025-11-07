import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function BookingConfirmation() {
  const navigate = useNavigate();
  const location = useLocation();
  const [booking, setBooking] = useState(null);
  const [digitalId, setDigitalId] = useState("");

  useEffect(() => {
    if (location.state?.booking) {
      setBooking(location.state.booking);
      setDigitalId(location.state.booking.digitalId);
    } else {
      // Fallback to localStorage if no state
      const savedBooking = localStorage.getItem("latestBooking");
      if (savedBooking) {
        setBooking(JSON.parse(savedBooking));
        setDigitalId(JSON.parse(savedBooking).digitalId);
      } else {
        navigate("/touristdashboard");
      }
    }
  }, [location.state, navigate]);

  const handleViewDashboard = () => {
    navigate("/touristdashboard");
  };

  const handleDownloadDetails = () => {
    // Create a downloadable summary
    const details = `
SafeTrip Guardian - Booking Confirmation
=====================================

Booking ID: ${booking?.id}
Digital ID: ${digitalId}
Service: ${booking?.serviceType}
Destination: ${booking?.destination}
Start Date: ${booking?.startDate}
End Date: ${booking?.endDate}
Group Size: ${booking?.groupSize}

Assigned Guide:
- Name: ${booking?.assignedEmployee?.name}
- Phone: ${booking?.assignedEmployee?.phone}
- Email: ${booking?.assignedEmployee?.email}
- Experience: ${booking?.assignedEmployee?.experience}

Emergency Contact: ${booking?.emergencyContact}
Special Requirements: ${booking?.specialRequirements || "None"}

Thank you for choosing SafeTrip Guardian!
    `;
    
    const blob = new Blob([details], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking-${booking?.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-900">SafeTrip Guardian</h1>
              <span className="ml-2 text-sm text-gray-600">Booking Confirmation</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Message */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-3xl">✅</span>
            </div>
            <div className="ml-4">
              <h2 className="text-2xl font-bold text-green-900">Booking Confirmed!</h2>
              <p className="text-green-700 mt-1">
                Your travel service has been successfully booked. You'll receive an email confirmation shortly.
              </p>
            </div>
          </div>
        </div>

        {/* Booking Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Booking Info */}
          <div className="space-y-6">
            {/* Service Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Service Type:</span>
                  <span className="font-medium">{booking.serviceType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Destination:</span>
                  <span className="font-medium">{booking.destination}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Start Date:</span>
                  <span className="font-medium">{booking.startDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">End Date:</span>
                  <span className="font-medium">{booking.endDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Group Size:</span>
                  <span className="font-medium">{booking.groupSize} people</span>
                </div>
                {booking.accommodation && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Accommodation:</span>
                    <span className="font-medium">{booking.accommodation}</span>
                  </div>
                )}
                {booking.budget && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Budget:</span>
                    <span className="font-medium">{booking.budget}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Digital ID */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Blockchain Digital ID</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Your unique digital identity:</p>
                <p className="text-xl font-mono text-blue-900 break-all">{digitalId}</p>
                <p className="text-xs text-gray-500 mt-2">
                  This ID is stored on blockchain and provides secure verification
                </p>
              </div>
            </div>
          </div>

          {/* Right Column - Guide Info */}
          <div className="space-y-6">
            {/* Assigned Guide */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Assigned Guide</h3>
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">👨‍💼</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{booking.assignedEmployee.name}</h4>
                  <p className="text-sm text-gray-600 mb-3">{booking.assignedEmployee.experience} experience</p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-500">📞</span>
                      <span>{booking.assignedEmployee.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-500">✉️</span>
                      <span>{booking.assignedEmployee.email}</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h5 className="font-medium text-gray-900 mb-2">Specializations:</h5>
                    <div className="flex flex-wrap gap-2">
                      {booking.assignedEmployee.specializations?.map((spec, index) => (
                        <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Emergency Contact</h3>
              <div className="space-y-2">
                <p className="text-gray-600">Your emergency contact:</p>
                <p className="font-medium text-lg">{booking.emergencyContact}</p>
                <p className="text-sm text-gray-500">
                  This number will be used in case of emergencies during your trip
                </p>
              </div>
            </div>

            {/* Special Requirements */}
            {booking.specialRequirements && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Special Requirements</h3>
                <p className="text-gray-700">{booking.specialRequirements}</p>
              </div>
            )}
          </div>
        </div>

        {/* Next Steps */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">What happens next?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl">📧</span>
              </div>
              <h4 className="font-medium text-blue-900 mb-2">Email Confirmation</h4>
              <p className="text-sm text-blue-700">
                You'll receive detailed confirmation with all booking information
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl">📱</span>
              </div>
              <h4 className="font-medium text-blue-900 mb-2">Guide Contact</h4>
              <p className="text-sm text-blue-700">
                Your guide will contact you 24 hours before the trip starts
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl">🚨</span>
              </div>
              <h4 className="font-medium text-blue-900 mb-2">Safety Monitoring</h4>
              <p className="text-sm text-blue-700">
                Real-time geo-fencing and safety alerts will be active
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleViewDashboard}
            className="px-8 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200"
          >
            View Dashboard
          </button>
          <button
            onClick={handleDownloadDetails}
            className="px-8 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-200"
          >
            Download Details
          </button>
        </div>
      </div>
    </div>
  );
}
