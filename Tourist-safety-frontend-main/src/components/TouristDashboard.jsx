import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { bookingsAPI, digitalIdAPI, panicAlertAPI, geoFencingAPI, anomalyDetectionAPI } from "../services/api";

export default function TouristDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [digitalId, setDigitalId] = useState("");
  const [safetyAlerts, setSafetyAlerts] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showIncidentForm, setShowIncidentForm] = useState(false);
  const [incidentForm, setIncidentForm] = useState({
    type: '',
    description: '',
    location: '',
    severity: 'LOW'
  });
  const [incidents, setIncidents] = useState([]);
  const [isPanicMode, setIsPanicMode] = useState(false);
  const [locationTracking, setLocationTracking] = useState(false);
  const [watchId, setWatchId] = useState(null);
  const [locationHistory, setLocationHistory] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [safetyZones, setSafetyZones] = useState([]);
  const [mapCenter, setMapCenter] = useState({ lat: 23.6102, lng: 85.2799 });
  const [mapZoom, setMapZoom] = useState(10);

  const startLocationTracking = () => {
    if (navigator.geolocation) {
      setLocationTracking(true);
      const id = navigator.geolocation.watchPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            speed: position.coords.speed,
            heading: position.coords.heading,
            timestamp: new Date().toISOString(),
            address: `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`
          };
          setCurrentLocation(location);
          setLocationHistory(prev => [...prev.slice(-9), location]); // Keep last 10 locations
          analyzeForAnomalies(location);
        },
        (error) => {
          console.error('Error tracking location:', error);
          alert('Location tracking failed. Please check your location permissions.');
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
      setWatchId(id);
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  };

// 💡 FIX: Define the missing function stopLocationTracking
  const stopLocationTracking = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
      setLocationTracking(false);
      console.log('Location tracking stopped.');
    }
  };

  const analyzeForAnomalies = (location) => {
    // Simulate anomaly detection based on location patterns
    const anomalies = [];
    
    // Check for unusual speed
    if (location.speed && location.speed > 20) {
      anomalies.push({
        id: Date.now(),
        type: 'HIGH_SPEED',
        description: 'Unusually high speed detected',
        severity: 'MEDIUM',
        timestamp: new Date().toISOString(),
        location: location.address
      });
    }
    
    // Check for unusual location patterns
    if (locationHistory.length > 2) {
      const recentLocations = locationHistory.slice(-3);
      const distances = recentLocations.map((loc, i) => {
        if (i === 0) return 0;
        const prev = recentLocations[i-1];
        const distance = Math.sqrt(
          Math.pow(loc.latitude - prev.latitude, 2) + 
          Math.pow(loc.longitude - prev.longitude, 2)
        ) * 111000; // Convert to meters
        return distance;
      });
      
      const avgDistance = distances.slice(1).reduce((a, b) => a + b, 0) / (distances.length - 1);
      if (avgDistance > 1000) { // More than 1km in short time
        anomalies.push({
          id: Date.now(),
          type: 'RAPID_MOVEMENT',
          description: 'Rapid movement detected - possible transportation',
          severity: 'LOW',
          timestamp: new Date().toISOString(),
          location: location.address
        });
      }
    }
    
    // Check for off-hours activity
    const hour = new Date().getHours();
    if (hour < 6 || hour > 22) {
      anomalies.push({
        id: Date.now(),
        type: 'OFF_HOURS_ACTIVITY',
        description: 'Activity detected during off-hours',
        severity: 'LOW',
        timestamp: new Date().toISOString(),
        location: location.address
      });
    }
    
    if (anomalies.length > 0) {
      setAnomalies(prev => [...anomalies, ...prev]);
    }
  };

  const markAnomalyAsFalsePositive = (anomalyId) => {
    setAnomalies(prev => prev.filter(anomaly => anomaly.id !== anomalyId));
  };

  const triggerPanicAlert = async () => {
    if (!currentLocation) {
      alert('Location not available. Please enable location services.');
      return;
    }

    const description = prompt('Describe the emergency (optional):');
    
    try {
      // Simulate panic alert - in real app, use panicAlertAPI.create()
      const panicAlert = {
        id: Date.now(),
        alert_type: 'PANIC_BUTTON',
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        address: currentLocation.address || 'Unknown location',
        description: description || 'Panic button triggered',
        status: 'ACTIVE',
        triggered_at: new Date().toLocaleString()
      };

      setIsPanicMode(true);
      setSafetyAlerts(prev => [{
        id: Date.now(),
        type: "danger",
        message: "PANIC ALERT TRIGGERED! Emergency contacts and authorities have been notified.",
        timestamp: new Date().toLocaleString(),
        location: currentLocation.address || 'Unknown location'
      }, ...prev]);
      
      // Auto-hide panic mode after 10 seconds
      setTimeout(() => setIsPanicMode(false), 10000);
      
      alert('PANIC ALERT TRIGGERED! Emergency contacts and authorities have been notified.');
    } catch (error) {
      console.error('Error triggering panic alert:', error);
    }
  };

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Get user from localStorage
        const userData = localStorage.getItem("user");
        if (userData) {
          setUser(JSON.parse(userData));
        } else {
          navigate("/login");
          return;
        }

        // Load bookings
        const bookingsResponse = await bookingsAPI.getMyBookings();
        if (bookingsResponse.data.status === 'success') {
          setBookings(bookingsResponse.data.data.bookings);
        }

        // Load digital ID
        try {
          const digitalIdResponse = await digitalIdAPI.getMyId();
          if (digitalIdResponse.data.status === 'success') {
            setDigitalId(digitalIdResponse.data.data.digitalId.digital_id_hash);
          }
        } catch (error) {
          console.log('No digital ID found, will generate one when needed');
        }
        
        // Simulate safety alerts
        setSafetyAlerts([
          {
            id: 1,
            type: "info",
            message: "You are currently in a safe zone",
            timestamp: new Date().toLocaleString(),
            location: "Betla National Park"
          },
          {
            id: 2,
            type: "warning",
            message: "Weather alert: Light rain expected in 2 hours",
            timestamp: new Date().toLocaleString(),
            location: "Jharkhand Region"
          }
        ]);

        // Get current location (simulated)
        setCurrentLocation({
          lat: 23.6102,
          lng: 85.2799,
          address: "Betla National Park, Jharkhand"
        });

        setLoading(false);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [navigate]);

  const generateDigitalId = async () => {
    try {
      const response = await digitalIdAPI.generate();
      if (response.data.status === 'success') {
        setDigitalId(response.data.data.digitalId.digital_id_hash);
      }
    } catch (error) {
      console.error('Error generating digital ID:', error);
    }
  };

  const handleLogout = () => {
    // 💡 Important: Stop location tracking on logout
    stopLocationTracking(); 
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleIncidentSubmit = async (e) => {
    e.preventDefault();
    try {
      const incidentData = {
        ...incidentForm,
        touristId: user.id,
        location: incidentForm.location || currentLocation?.address || 'Unknown location'
      };

      // Simulate API call - in real app, use incidentsAPI.create(incidentData)
      const newIncident = {
        id: Date.now(),
        ...incidentData,
        status: 'REPORTED',
        reportedAt: new Date().toLocaleString(),
        assignedTo: 'Pending Assignment'
      };

      setIncidents(prev => [newIncident, ...prev]);
      setIncidentForm({
        type: '',
        description: '',
        location: '',
        severity: 'LOW'
      });
      setShowIncidentForm(false);
      alert('Incident reported successfully! Emergency contacts and authorities have been notified.');
    } catch (error) {
      console.error('Error submitting incident:', error);
      alert('Failed to submit incident report');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800";
      case "Upcoming": return "bg-blue-100 text-blue-800";
      case "Completed": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case "info": return "ℹ️";
      case "warning": return "⚠️";
      case "danger": return "🚨";
      default: return "ℹ️";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Panic Mode Overlay */}
      {isPanicMode && (
        <div className="fixed inset-0 bg-red-600 z-50 flex items-center justify-center">
          <div className="text-center text-white">
            <div className="text-6xl mb-4">🚨</div>
            <h2 className="text-3xl font-bold mb-2">PANIC ALERT TRIGGERED!</h2>
            <p className="text-xl">Emergency contacts have been notified</p>
            <p className="text-lg">Police have been notified</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-900">SafeTrip Guardian</h1>
              <span className="ml-2 text-sm text-gray-600">Tourist Portal</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-gray-600 hover:text-gray-900 transition duration-200"
              >
                Logout
              </button>
            </div>
          </div>
          </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            {[
              { id: "overview", name: "Overview" },
              { id: "bookings", name: "My Bookings" },
              { id: "safety", name: "Safety Alerts" },
              { id: "digital-id", name: "Digital ID" },
              { id: "incidents", name: "Report Incident" },
              { id: "anomalies", name: "Anomaly Detection" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <span className="text-2xl">📅</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Active Bookings</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {bookings.filter(b => b.status === "Active").length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <span className="text-2xl">✅</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Completed Trips</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {bookings.filter(b => b.status === "Completed").length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <span className="text-2xl">📍</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Current Location</p>
                    <p className="text-sm font-bold text-gray-900">
                      {currentLocation?.address || "Unknown"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <span className="text-2xl">🔐</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Digital ID</p>
                    <p className="text-sm font-bold text-gray-900">
                      {digitalId || "Generating..."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Location Tracking Controls */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Location Tracking</h3>
              <div className="flex items-center space-x-4">
                {!locationTracking ? (
                  <button
                    onClick={startLocationTracking}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
                  >
                    Start Location Tracking
                  </button>
                ) : (
                  <button
                    onClick={stopLocationTracking}
                    className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200"
                  >
                    Stop Location Tracking
                  </button>
                )}
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${locationTracking ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                  <span className="text-sm text-gray-600">
                    {locationTracking ? 'Location tracking is active' : 'Location tracking stopped'}
                  </span>
                </div>
              </div>
              
              {locationHistory.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium text-gray-900 mb-2">Recent Locations</h4>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {locationHistory.slice(-5).map((loc, index) => (
                      <div key={index} className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                        <span className="font-medium">{new Date(loc.timestamp).toLocaleTimeString()}</span>
                        <span className="ml-2">{loc.address}</span>
                        {loc.speed && <span className="ml-2">Speed: {loc.speed.toFixed(1)} m/s</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <button
                  onClick={() => setActiveTab("bookings")}
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition duration-200"
                >
                  <span className="text-2xl mb-2 block">📋</span>
                  <p className="font-medium">View Bookings</p>
                </button>
                <button
                  onClick={() => setActiveTab("safety")}
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition duration-200"
                >
                  <span className="text-2xl mb-2 block">🚨</span>
                  <p className="font-medium">Safety Alerts</p>
                </button>
                <button
                  onClick={() => setActiveTab("digital-id")}
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition duration-200"
                >
                  <span className="text-2xl mb-2 block">🔐</span>
                  <p className="font-medium">Digital ID</p>
                </button>
                <button
                  onClick={triggerPanicAlert}
                  className="p-4 border-2 border-dashed border-red-300 rounded-lg hover:border-red-500 hover:bg-red-50 transition duration-200"
                >
                  <span className="text-2xl mb-2 block">🚨</span>
                  <p className="font-medium">Panic Alert</p>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">My Bookings</h3>
              <button 
                onClick={() => navigate("/book-service")}
                className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200"
              >
                Book New Service
              </button>
            </div>

            <div className="space-y-4">
              {bookings.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No bookings found. Start by booking a service!</p>
                  <button 
                    onClick={() => navigate("/book-service")}
                    className="mt-4 px-6 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200"
                  >
                    Book a Service
                  </button>
                </div>
             ) : (
                bookings.map((booking) => (
                  <div key={booking.id} className="bg-white p-6 rounded-lg shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{booking.service?.name || 'Service'}</h4>
                        <p className="text-gray-600">{booking.destination}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Start Date</p>
                        <p className="text-gray-900">{new Date(booking.startDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">End Date</p>
                        <p className="text-gray-900">{new Date(booking.endDate).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {booking.assignedEmployee && (
                      <div className="border-t pt-4">
                        <h5 className="font-medium text-gray-900 mb-2">Assigned Guide</h5>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{booking.assignedEmployee.name}</p>
                              <p className="text-sm text-gray-600">{booking.assignedEmployee.experienceYears} years experience</p>
                              <p className="text-sm text-gray-600">{booking.assignedEmployee.email}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-gray-900">{booking.assignedEmployee.phone}</p>
                              <button 
                                onClick={() => {
                                  if (booking.assignedEmployee.phone) {
                                    alert(`Contacting ${booking.assignedEmployee.name} at ${booking.assignedEmployee.phone}`);
                                    // In a real app, this would initiate a call or send a message
                                  } else {
                                    alert(`No phone number available for ${booking.assignedEmployee.name}`);
                                  }
                                }}
                                className="mt-2 px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200 transition duration-200"
                              >
                                Contact
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Safety Alerts Tab */}
        {activeTab === "safety" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Safety Alerts & Monitoring</h3>

            <div className="bg-white p-6 rounded-lg shadow">
              <h4 className="font-medium text-gray-900 mb-4">Current Location Status</h4>
              <div className="flex items-center space-x-4">
                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                <span className="text-green-700 font-medium">You are in a safe zone</span>
                <span className="text-gray-500">•</span>
                <span className="text-gray-600">{currentLocation?.address}</span>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Recent Alerts</h4>
              {safetyAlerts.map((alert) => (
                <div key={alert.id} className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
                  <div className="flex items-start space-x-3">
                    <span className="text-xl">{getAlertIcon(alert.type)}</span>
                    <div className="flex-1">
                      <p className="text-gray-900">{alert.message}</p>
                      <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                        <span>{alert.timestamp}</span>
                        <span>•</span>
                        <span>{alert.location}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Digital ID Tab */}
        {activeTab === "digital-id" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Blockchain Digital ID</h3>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="text-center">
                <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🔐</span>
                  </div>
                <h4 className="text-xl font-semibold text-gray-900 mb-2">Your Digital Identity</h4>
                <p className="text-gray-600 mb-6">Secure, tamper-proof blockchain-based ID</p>
                
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <p className="text-sm text-gray-600 mb-2">Digital ID Hash</p>
                  <p className="text-2xl font-mono text-blue-900 break-all">{digitalId}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="text-center">
                    <p className="font-medium text-gray-900">Blockchain Verified</p>
                    <p className="text-green-600">✓ Confirmed</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-gray-900">Immutable</p>
                    <p className="text-green-600">✓ Secure</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-gray-900">Unique Identity</p>
                    <p className="text-green-600">✓ Verified</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Incident Reporting Tab */}
        {activeTab === "incidents" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Report Incident</h3>
              <button
                onClick={() => setShowIncidentForm(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200"
              >
                Report New Incident
              </button>
            </div>

            {/* Incident Form Modal */}
            {showIncidentForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Report Incident</h4>
                  <form onSubmit={handleIncidentSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Incident Type
                      </label>
                      <select
                        value={incidentForm.type}
                        onChange={(e) => setIncidentForm(prev => ({ ...prev, type: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        required
                      >
                        <option value="">Select incident type</option>
                        <option value="Theft">Theft</option>
                        <option value="Harassment">Harassment</option>
                        <option value="Lost Property">Lost Property</option>
                        <option value="Medical Emergency">Medical Emergency</option>
                        <option value="Transportation Issue">Transportation Issue</option>
                        <option value="Accommodation Problem">Accommodation Problem</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        value={incidentForm.description}
                        onChange={(e) => setIncidentForm(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        rows="3"
                        placeholder="Describe the incident in detail..."
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        value={incidentForm.location}
                        onChange={(e) => setIncidentForm(prev => ({ ...prev, location: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        placeholder={currentLocation?.address || "Enter location..."}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Severity
                      </label>
                      <select
                        value={incidentForm.severity}
                        onChange={(e) => setIncidentForm(prev => ({ ...prev, severity: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                    </div>

                    <div className="flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={() => setShowIncidentForm(false)}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 transition duration-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200"
                      >
                        Submit Report
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Incidents List */}
            <div className="space-y-4">
              {incidents.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">📋</span>
                  </div>
                  <p className="text-gray-500">No incidents reported</p>
                </div>
              ) : (
                incidents.map((incident) => (
                  <div key={incident.id} className="bg-white p-6 rounded-lg shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{incident.type}</h4>
                        <p className="text-gray-600">{incident.description}</p>
                        <p className="text-sm text-gray-500 mt-1">{incident.location}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          incident.status === 'REPORTED' ? 'bg-blue-100 text-blue-800' :
                          incident.status === 'IN_PROGRESS' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {incident.status}
                        </span>
                        <p className="text-sm text-gray-500 mt-1">
                          Severity: {incident.severity}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-medium text-gray-600">Reported At</p>
                        <p className="text-gray-900">{incident.reportedAt}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-600">Assigned To</p>
                        <p className="text-gray-900">{incident.assignedTo}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Anomaly Detection Tab */}
        {activeTab === "anomalies" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Anomaly Detection</h3>

            {anomalies.length === 0 ? (
              <div className="bg-white p-6 rounded-lg shadow text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">✅</span>
                </div>
                <p className="text-gray-600">No anomalies detected. Your behavior patterns are normal.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {anomalies.map((anomaly) => (
                  <div key={anomaly.id} className="bg-white p-4 rounded-lg shadow border-l-4 border-yellow-500">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{anomaly.type.replace(/_/g, ' ')}</p>
                        <p className="text-sm text-gray-600">{anomaly.description}</p>
                        <p className="text-sm text-gray-500">{new Date(anomaly.timestamp).toLocaleString()}</p>
                        <p className="text-sm text-gray-500">{anomaly.location}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          anomaly.severity === 'LOW' ? 'bg-green-100 text-green-800' :
                          anomaly.severity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                          anomaly.severity === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {anomaly.severity}
                        </span>
                        <div className="mt-2 space-x-2">
                          <button 
                            onClick={() => markAnomalyAsFalsePositive(anomaly.id)}
                            className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 transition duration-200"
                          >
                            Mark as False Positive
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}