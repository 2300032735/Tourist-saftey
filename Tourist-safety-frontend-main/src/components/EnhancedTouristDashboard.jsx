import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { bookingsAPI, digitalIdAPI, panicAlertAPI, geoFencingAPI, anomalyDetectionAPI, incidentsAPI } from "../services/api";

export default function EnhancedTouristDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [digitalId, setDigitalId] = useState(null);
  const [safetyAlerts, setSafetyAlerts] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [panicAlerts, setPanicAlerts] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [safetyZones, setSafetyZones] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationTracking, setLocationTracking] = useState(false);
  const [safetyScore, setSafetyScore] = useState(100);
  const [riskLevel, setRiskLevel] = useState('LOW');
  const [qrCode, setQrCode] = useState(null);
  const [language, setLanguage] = useState('en');
  const [isPanicMode, setIsPanicMode] = useState(false);
  const [showIncidentForm, setShowIncidentForm] = useState(false);
  const [incidentForm, setIncidentForm] = useState({
    type: '',
    description: '',
    location: '',
    severity: 'LOW'
  });
  const [mapCenter, setMapCenter] = useState({ lat: 23.6102, lng: 85.2799 }); // Jharkhand center
  const [mapZoom, setMapZoom] = useState(10);
  const watchId = useRef(null);

  const languages = {
    en: 'English',
    hi: 'हिन्दी',
    bn: 'বাংলা',
    te: 'తెలుగు',
    mr: 'मराठी',
    ta: 'தமிழ்',
    gu: 'ગુજરાતી',
    kn: 'ಕನ್ನಡ',
    ml: 'മലയാളം',
    pa: 'ਪੰਜਾਬੀ',
    or: 'ଓଡ଼ିଆ'
  };

  const translations = {
    en: {
      title: 'SafeTrip Guardian',
      subtitle: 'Tourist Portal',
      welcome: 'Welcome',
      overview: 'Overview',
      bookings: 'My Bookings',
      safety: 'Safety Alerts',
      digitalId: 'Digital ID',
      panicButton: 'Panic Button',
      locationTracking: 'Location Tracking',
      anomalies: 'Anomaly Detection',
      incidents: 'Incident Report',
      geofencing: 'Geofencing Map',
      settings: 'Settings',
      logout: 'Logout',
      activeBookings: 'Active Bookings',
      completedTrips: 'Completed Trips',
      currentLocation: 'Current Location',
      safetyScore: 'Safety Score',
      riskLevel: 'Risk Level',
      generateDigitalId: 'Generate Digital ID',
      startLocationTracking: 'Start Location Tracking',
      stopLocationTracking: 'Stop Location Tracking',
      triggerPanicAlert: 'Trigger Panic Alert',
      youAreInSafeZone: 'You are in a safe zone',
      recentAlerts: 'Recent Alerts',
      blockchainVerified: 'Blockchain Verified',
      immutable: 'Immutable',
      uniqueIdentity: 'Unique Identity',
      confirmed: 'Confirmed',
      secure: 'Secure',
      verified: 'Verified',
      bookNewService: 'Book New Service',
      noBookingsFound: 'No bookings found. Start by booking a service!',
      bookAService: 'Book a Service',
      safetyAlertsMonitoring: 'Safety Alerts & Monitoring',
      currentLocationStatus: 'Current Location Status',
      blockchainDigitalId: 'Blockchain Digital ID',
      yourDigitalIdentity: 'Your Digital Identity',
      secureTamperProof: 'Secure, tamper-proof blockchain-based ID',
      digitalIdHash: 'Digital ID Hash',
      generateQRCode: 'Generate QR Code',
      viewHistory: 'View History',
      updateSafetyScore: 'Update Safety Score',
      panicAlertTriggered: 'Panic Alert Triggered!',
      emergencyContactsNotified: 'Emergency contacts have been notified',
      policeNotified: 'Police have been notified',
      locationTrackingActive: 'Location tracking is active',
      locationTrackingStopped: 'Location tracking stopped',
      anomalyDetected: 'Anomaly Detected',
      falsePositive: 'Mark as False Positive',
      viewDetails: 'View Details',
      language: 'Language',
      selectLanguage: 'Select Language',
      reportIncident: 'Report Incident',
      incidentType: 'Incident Type',
      incidentDescription: 'Description',
      incidentLocation: 'Location',
      incidentSeverity: 'Severity',
      submitIncident: 'Submit Report',
      cancelIncident: 'Cancel',
      incidentSubmitted: 'Incident reported successfully',
      myIncidents: 'My Incidents',
      noIncidentsFound: 'No incidents reported',
      incidentStatus: 'Status',
      reportedAt: 'Reported At',
      assignedTo: 'Assigned To',
      geofencingMap: 'Geofencing Map',
      safetyZones: 'Safety Zones',
      currentZone: 'Current Zone',
      zoneStatus: 'Zone Status',
      viewMap: 'View Map',
      hideMap: 'Hide Map'
    },
    hi: {
      title: 'सुरक्षित यात्रा गार्जियन',
      subtitle: 'पर्यटक पोर्टल',
      welcome: 'स्वागत है',
      overview: 'अवलोकन',
      bookings: 'मेरी बुकिंग',
      safety: 'सुरक्षा अलर्ट',
      digitalId: 'डिजिटल आईडी',
      panicButton: 'पैनिक बटन',
      locationTracking: 'लोकेशन ट्रैकिंग',
      anomalies: 'अनियमितता पहचान',
      settings: 'सेटिंग्स',
      logout: 'लॉगआउट',
      activeBookings: 'सक्रिय बुकिंग',
      completedTrips: 'पूर्ण यात्राएं',
      currentLocation: 'वर्तमान स्थान',
      safetyScore: 'सुरक्षा स्कोर',
      riskLevel: 'जोखिम स्तर',
      generateDigitalId: 'डिजिटल आईडी जेनरेट करें',
      startLocationTracking: 'लोकेशन ट्रैकिंग शुरू करें',
      stopLocationTracking: 'लोकेशन ट्रैकिंग रोकें',
      triggerPanicAlert: 'पैनिक अलर्ट ट्रिगर करें',
      youAreInSafeZone: 'आप सुरक्षित क्षेत्र में हैं',
      recentAlerts: 'हाल के अलर्ट',
      blockchainVerified: 'ब्लॉकचेन सत्यापित',
      immutable: 'अपरिवर्तनीय',
      uniqueIdentity: 'अद्वितीय पहचान',
      confirmed: 'पुष्टि की गई',
      secure: 'सुरक्षित',
      verified: 'सत्यापित',
      bookNewService: 'नई सेवा बुक करें',
      noBookingsFound: 'कोई बुकिंग नहीं मिली। सेवा बुक करके शुरू करें!',
      bookAService: 'एक सेवा बुक करें',
      safetyAlertsMonitoring: 'सुरक्षा अलर्ट और निगरानी',
      currentLocationStatus: 'वर्तमान स्थान स्थिति',
      blockchainDigitalId: 'ब्लॉकचेन डिजिटल आईडी',
      yourDigitalIdentity: 'आपकी डिजिटल पहचान',
      secureTamperProof: 'सुरक्षित, छेड़छाड़-प्रूफ ब्लॉकचेन-आधारित आईडी',
      digitalIdHash: 'डिजिटल आईडी हैश',
      generateQRCode: 'QR कोड जेनरेट करें',
      viewHistory: 'इतिहास देखें',
      updateSafetyScore: 'सुरक्षा स्कोर अपडेट करें',
      panicAlertTriggered: 'पैनिक अलर्ट ट्रिगर!',
      emergencyContactsNotified: 'आपातकालीन संपर्कों को सूचित किया गया',
      policeNotified: 'पुलिस को सूचित किया गया',
      locationTrackingActive: 'लोकेशन ट्रैकिंग सक्रिय है',
      locationTrackingStopped: 'लोकेशन ट्रैकिंग रोक दी गई',
      anomalyDetected: 'अनियमितता का पता चला',
      falsePositive: 'गलत सकारात्मक के रूप में चिह्नित करें',
      viewDetails: 'विवरण देखें',
      language: 'भाषा',
      selectLanguage: 'भाषा चुनें',
      reportIncident: 'घटना की रिपोर्ट करें',
      incidentType: 'घटना का प्रकार',
      incidentDescription: 'विवरण',
      incidentLocation: 'स्थान',
      incidentSeverity: 'गंभीरता',
      submitIncident: 'रिपोर्ट सबमिट करें',
      cancelIncident: 'रद्द करें',
      incidentSubmitted: 'घटना सफलतापूर्वक रिपोर्ट की गई',
      myIncidents: 'मेरी घटनाएं',
      noIncidentsFound: 'कोई घटना रिपोर्ट नहीं की गई',
      incidentStatus: 'स्थिति',
      reportedAt: 'रिपोर्ट की तारीख',
      assignedTo: 'निर्दिष्ट किया गया',
      geofencingMap: 'जियोफेंसिंग मैप',
      safetyZones: 'सुरक्षा क्षेत्र',
      currentZone: 'वर्तमान क्षेत्र',
      zoneStatus: 'क्षेत्र स्थिति',
      viewMap: 'मैप देखें',
      hideMap: 'मैप छुपाएं'
    }
  };

  const t = translations[language] || translations.en;

  const analyzeForAnomalies = async (location) => {
    try {
      const response = await anomalyDetectionAPI.analyze(location);
      if (response.data.status === 'success' && response.data.data.anomalies.length > 0) {
        setAnomalies(prev => [...response.data.data.anomalies, ...prev]);
      }
    } catch (error) {
      console.error('Error analyzing for anomalies:', error);
    }
  };

  const checkLocationSafety = async (location) => {
    try {
      const response = await geoFencingAPI.checkLocation(location);
      if (response.data.status === 'success') {
        const result = response.data.data;
        setSafetyScore(result.safetyScore);
        setRiskLevel(result.riskLevel);
        
        if (result.alerts && result.alerts.length > 0) {
          setSafetyAlerts(prev => [...result.alerts, ...prev]);
        }

        // Analyze for anomalies
        await analyzeForAnomalies(location);
      }
    } catch (error) {
      console.error('Error checking location safety:', error);
    }
  };

  const getCurrentLocation = useCallback(() => {
    if (navigator.geolocation) {
      // Request permission first
      navigator.permissions?.query({ name: 'geolocation' }).then((result) => {
        if (result.state === 'granted') {
          // Permission already granted, get location
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const location = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                altitude: position.coords.altitude,
                speed: position.coords.speed,
                heading: position.coords.heading,
                timestamp: new Date().toISOString()
              };
              setCurrentLocation(location);
              checkLocationSafety(location);
            },
            (error) => {
              console.error('Error getting location:', error);
              // Show user-friendly error message
              if (error.code === 1) {
                alert('Location access denied. Please enable location permissions to use safety features.');
              } else if (error.code === 2) {
                alert('Location unavailable. Please check your device settings.');
              } else if (error.code === 3) {
                alert('Location request timed out. Please try again.');
              }
            },
            {
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 300000
            }
          );
        } else if (result.state === 'prompt') {
          // Permission not yet requested, request it
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const location = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                altitude: position.coords.altitude,
                speed: position.coords.speed,
                heading: position.coords.heading,
                timestamp: new Date().toISOString()
              };
              setCurrentLocation(location);
              checkLocationSafety(location);
            },
            (error) => {
              console.error('Error getting location:', error);
              if (error.code === 1) {
                alert('Location access denied. Please enable location permissions to use safety features.');
              } else if (error.code === 2) {
                alert('Location unavailable. Please check your device settings.');
              } else if (error.code === 3) {
                alert('Location request timed out. Please try again.');
              }
            },
            {
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 300000
            }
          );
        } else {
          // Permission denied
          alert('Location access denied. Please enable location permissions in your browser settings to use safety features.');
        }
      }).catch(() => {
        // Fallback for browsers that don't support permissions API
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const location = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              altitude: position.coords.altitude,
              speed: position.coords.speed,
              heading: position.coords.heading,
              timestamp: new Date().toISOString()
            };
            setCurrentLocation(location);
            checkLocationSafety(location);
          },
          (error) => {
            console.error('Error getting location:', error);
            if (error.code === 1) {
              alert('Location access denied. Please enable location permissions to use safety features.');
            } else if (error.code === 2) {
              alert('Location unavailable. Please check your device settings.');
            } else if (error.code === 3) {
              alert('Location request timed out. Please try again.');
            }
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000
          }
        );
      });
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  }, [checkLocationSafety]);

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

        // Load all dashboard data
        await Promise.all([
          loadBookings(),
          loadDigitalId(),
          loadPanicAlerts(),
          loadAnomalies(),
          loadSafetyZones(),
          loadIncidents(),
          getCurrentLocation()
        ]);

        setLoading(false);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [navigate, getCurrentLocation]);

  const loadBookings = async () => {
    try {
      const response = await bookingsAPI.getMyBookings();
      if (response.data.status === 'success') {
        setBookings(response.data.data.bookings);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
  };

  const loadDigitalId = async () => {
    try {
      const response = await digitalIdAPI.getMyId();
      if (response.data.status === 'success') {
        setDigitalId(response.data.data.digitalId);
        setSafetyScore(response.data.data.digitalId.safety_score || 100);
        setRiskLevel(response.data.data.digitalId.risk_level || 'LOW');
      }
    } catch (error) {
      console.log('No digital ID found');
    }
  };

  const loadPanicAlerts = async () => {
    try {
      const response = await panicAlertAPI.getMyAlerts();
      if (response.data.status === 'success') {
        setPanicAlerts(response.data.data.alerts);
      }
    } catch (error) {
      console.error('Error loading panic alerts:', error);
    }
  };

  const loadAnomalies = async () => {
    try {
      const response = await anomalyDetectionAPI.getMyAnomalies(10);
      if (response.data.status === 'success') {
        setAnomalies(response.data.data.anomalies);
      }
    } catch (error) {
      console.error('Error loading anomalies:', error);
    }
  };

  const loadSafetyZones = async () => {
    try {
      const response = await geoFencingAPI.getZones();
      if (response.data.status === 'success') {
        setSafetyZones(response.data.data.zones);
      }
    } catch (error) {
      console.error('Error loading safety zones:', error);
    }
  };

  const loadIncidents = async () => {
    try {
      const response = await incidentsAPI.getAll();
      if (response.data.status === 'success') {
        setIncidents(response.data.data.incidents);
      }
    } catch (error) {
      console.error('Error loading incidents:', error);
    }
  };

  const startLocationTracking = () => {
    if (navigator.geolocation) {
      setLocationTracking(true);
      watchId.current = navigator.geolocation.watchPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            speed: position.coords.speed,
            heading: position.coords.heading,
            timestamp: new Date().toISOString(),
            battery_level: navigator.getBattery ? navigator.getBattery().then(battery => battery.level * 100) : null,
            is_charging: navigator.getBattery ? navigator.getBattery().then(battery => battery.charging) : null,
            is_moving: position.coords.speed > 0,
            activity_type: position.coords.speed > 5 ? 'DRIVING' : position.coords.speed > 1 ? 'WALKING' : 'STATIONARY'
          };
          setCurrentLocation(location);
          checkLocationSafety(location);
        },
        (error) => {
          console.error('Error tracking location:', error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    }
  };

  const stopLocationTracking = () => {
    if (watchId.current) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setLocationTracking(false);
  };

  const generateDigitalId = async () => {
    try {
      const kycData = {
        aadhaar: prompt('Enter Aadhaar number (optional):'),
        passport: prompt('Enter passport number (optional):')
      };

      const tripItinerary = {
        destinations: ['Jharkhand', 'Betla National Park'],
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      };

      const emergencyContacts = [
        { name: 'Emergency Contact 1', phone: '+91 98765 43210', relation: 'Family' },
        { name: 'Emergency Contact 2', phone: '+91 98765 43211', relation: 'Friend' }
      ];

      const response = await digitalIdAPI.generate({
        kyc_data: kycData,
        trip_itinerary: tripItinerary,
        emergency_contacts: emergencyContacts,
        validity_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      });

      if (response.data.status === 'success') {
        setDigitalId(response.data.data.digitalId);
        setSafetyScore(response.data.data.digitalId.safety_score);
        setRiskLevel(response.data.data.digitalId.risk_level);
      }
    } catch (error) {
      console.error('Error generating digital ID:', error);
    }
  };

  const generateQRCode = async () => {
    try {
      const response = await digitalIdAPI.generateQRCode();
      if (response.data.status === 'success') {
        setQrCode(response.data.data.qrData);
      }
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  const triggerPanicAlert = async () => {
    if (!currentLocation) {
      alert('Location not available. Please enable location services.');
      return;
    }

    const description = prompt('Describe the emergency (optional):');
    
    try {
      const response = await panicAlertAPI.create({
        alert_type: 'PANIC_BUTTON',
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        address: currentLocation.address || 'Unknown location',
        description: description || 'Panic button triggered',
        media_files: [],
        witness_contacts: []
      });

      if (response.data.status === 'success') {
        setIsPanicMode(true);
        setPanicAlerts(prev => [response.data.data.alert, ...prev]);
        
        // Auto-hide panic mode after 10 seconds
        setTimeout(() => setIsPanicMode(false), 10000);
      }
    } catch (error) {
      console.error('Error triggering panic alert:', error);
    }
  };

  const handleIncidentSubmit = async (e) => {
    e.preventDefault();
    try {
      const incidentData = {
        ...incidentForm,
        touristId: user.id,
        location: incidentForm.location || currentLocation?.address || 'Unknown location'
      };

      const response = await incidentsAPI.create(incidentData);
      if (response.data.status === 'success') {
        setIncidents(prev => [response.data.data.incident, ...prev]);
        setIncidentForm({
          type: '',
          description: '',
          location: '',
          severity: 'LOW'
        });
        setShowIncidentForm(false);
        alert(t.incidentSubmitted);
      }
    } catch (error) {
      console.error('Error submitting incident:', error);
      alert('Failed to submit incident report');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800";
      case "Upcoming": return "bg-blue-100 text-blue-800";
      case "Completed": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRiskLevelColor = (level) => {
    switch (level) {
      case "LOW": return "bg-green-100 text-green-800";
      case "MEDIUM": return "bg-yellow-100 text-yellow-800";
      case "HIGH": return "bg-orange-100 text-orange-800";
      case "CRITICAL": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case "info": return "ℹ️";
      case "warning": return "⚠️";
      case "danger": return "🚨";
      case "success": return "✅";
      default: return "ℹ️";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto mb-4"></div>
          <p className="text-gray-600">{t.loading || 'Loading dashboard...'}</p>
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
            <h2 className="text-3xl font-bold mb-2">{t.panicAlertTriggered}</h2>
            <p className="text-xl">{t.emergencyContactsNotified}</p>
            <p className="text-lg">{t.policeNotified}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-900">{t.title}</h1>
              <span className="ml-2 text-sm text-gray-600">{t.subtitle}</span>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                {Object.entries(languages).map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
              <span className="text-gray-700">{t.welcome}, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-gray-600 hover:text-gray-900 transition duration-200"
              >
                {t.logout}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8 overflow-x-auto">
            {[
              { id: "overview", name: t.overview },
              { id: "bookings", name: t.bookings },
              { id: "safety", name: t.safety },
              { id: "digital-id", name: t.digitalId },
              { id: "panic", name: t.panicButton },
              { id: "anomalies", name: t.anomalies },
              { id: "incidents", name: t.incidents },
              { id: "geofencing", name: t.geofencing },
              { id: "settings", name: t.settings }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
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
                    <p className="text-sm font-medium text-gray-600">{t.activeBookings}</p>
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
                    <p className="text-sm font-medium text-gray-600">{t.completedTrips}</p>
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
                    <p className="text-sm font-medium text-gray-600">{t.currentLocation}</p>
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
                    <p className="text-sm font-medium text-gray-600">{t.safetyScore}</p>
                    <p className="text-2xl font-bold text-gray-900">{safetyScore}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${getRiskLevelColor(riskLevel)}`}>
                      {riskLevel}
                    </span>
                  </div>
                </div>
              </div>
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
                  <p className="font-medium">{t.bookings}</p>
                </button>
                <button
                  onClick={() => setActiveTab("safety")}
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition duration-200"
                >
                  <span className="text-2xl mb-2 block">🚨</span>
                  <p className="font-medium">{t.safety}</p>
                </button>
                <button
                  onClick={() => setActiveTab("digital-id")}
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition duration-200"
                >
                  <span className="text-2xl mb-2 block">🔐</span>
                  <p className="font-medium">{t.digitalId}</p>
                </button>
                <button
                  onClick={triggerPanicAlert}
                  className="p-4 border-2 border-dashed border-red-300 rounded-lg hover:border-red-500 hover:bg-red-50 transition duration-200"
                >
                  <span className="text-2xl mb-2 block">🚨</span>
                  <p className="font-medium">{t.panicButton}</p>
                </button>
              </div>
            </div>

            {/* Location Tracking Controls */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t.locationTracking}</h3>
              <div className="flex items-center space-x-4">
                {!locationTracking ? (
                  <button
                    onClick={startLocationTracking}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
                  >
                    {t.startLocationTracking}
                  </button>
                ) : (
                  <button
                    onClick={stopLocationTracking}
                    className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200"
                  >
                    {t.stopLocationTracking}
                  </button>
                )}
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${locationTracking ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                  <span className="text-sm text-gray-600">
                    {locationTracking ? t.locationTrackingActive : t.locationTrackingStopped}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">{t.bookings}</h3>
              <button 
                onClick={() => navigate("/book-service")}
                className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200"
              >
                {t.bookNewService}
              </button>
            </div>

            <div className="space-y-4">
              {bookings.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">{t.noBookingsFound}</p>
                  <button 
                    onClick={() => navigate("/book-service")}
                    className="mt-4 px-6 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200"
                  >
                    {t.bookAService}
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
                              <button className="mt-2 px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200 transition duration-200">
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
            <h3 className="text-lg font-semibold text-gray-900">{t.safetyAlertsMonitoring}</h3>

            <div className="bg-white p-6 rounded-lg shadow">
              <h4 className="font-medium text-gray-900 mb-4">{t.currentLocationStatus}</h4>
              <div className="flex items-center space-x-4">
                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                <span className="text-green-700 font-medium">{t.youAreInSafeZone}</span>
                <span className="text-gray-500">•</span>
                <span className="text-gray-600">{currentLocation?.address || 'Unknown location'}</span>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">{t.recentAlerts}</h4>
              {safetyAlerts.length === 0 ? (
                <p className="text-gray-500">No recent alerts</p>
              ) : (
                safetyAlerts.map((alert, index) => (
                  <div key={index} className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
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
                ))
              )}
            </div>
          </div>
        )}

        {/* Digital ID Tab */}
        {activeTab === "digital-id" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">{t.blockchainDigitalId}</h3>

            {!digitalId ? (
              <div className="bg-white p-6 rounded-lg shadow text-center">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🔐</span>
                </div>
                <h4 className="text-xl font-semibold text-gray-900 mb-2">No Digital ID Found</h4>
                <p className="text-gray-600 mb-6">Generate your blockchain-based digital identity</p>
                <button
                  onClick={generateDigitalId}
                  className="px-6 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200"
                >
                  {t.generateDigitalId}
                </button>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-center">
                  <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">🔐</span>
                  </div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-2">{t.yourDigitalIdentity}</h4>
                  <p className="text-gray-600 mb-6">{t.secureTamperProof}</p>
                  
                  <div className="bg-gray-50 p-4 rounded-lg mb-6">
                    <p className="text-sm text-gray-600 mb-2">{t.digitalIdHash}</p>
                    <p className="text-2xl font-mono text-blue-900 break-all">{digitalId.digital_id_hash}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-6">
                    <div className="text-center">
                      <p className="font-medium text-gray-900">{t.blockchainVerified}</p>
                      <p className="text-green-600">{t.confirmed}</p>
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-gray-900">{t.immutable}</p>
                      <p className="text-green-600">{t.secure}</p>
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-gray-900">{t.uniqueIdentity}</p>
                      <p className="text-green-600">{t.verified}</p>
                    </div>
                  </div>

                  <div className="flex justify-center space-x-4">
                    <button
                      onClick={generateQRCode}
                      className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition duration-200"
                    >
                      {t.generateQRCode}
                    </button>
                    <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition duration-200">
                      {t.viewHistory}
                    </button>
                  </div>

                  {/* QR Code Display */}
                  {qrCode && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                      <h5 className="text-sm font-medium text-gray-900 mb-2">QR Code</h5>
                      <div className="flex justify-center">
                        <div className="p-4 bg-white rounded-lg border-2 border-gray-200">
                          <div className="w-32 h-32 bg-gray-100 rounded flex items-center justify-center">
                            <div className="text-center">
                              <div className="text-4xl mb-2">📱</div>
                              <div className="text-xs text-gray-600 break-all">{qrCode}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 text-center">
                        Scan this QR code to verify your digital identity
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Panic Button Tab */}
        {activeTab === "panic" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">{t.panicButton}</h3>

            <div className="bg-white p-6 rounded-lg shadow text-center">
              <div className="w-32 h-32 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-6xl">🚨</span>
              </div>
              <h4 className="text-2xl font-semibold text-gray-900 mb-4">Emergency Alert</h4>
              <p className="text-gray-600 mb-6">
                Press the button below to trigger an emergency alert. This will notify emergency contacts and authorities.
              </p>
              <button
                onClick={triggerPanicAlert}
                className="px-8 py-4 bg-red-600 text-white text-xl font-bold rounded-lg hover:bg-red-700 transition duration-200 transform hover:scale-105"
              >
                {t.triggerPanicAlert}
              </button>
            </div>

            {panicAlerts.length > 0 && (
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Recent Panic Alerts</h4>
                {panicAlerts.map((alert) => (
                  <div key={alert.id} className="bg-white p-4 rounded-lg shadow border-l-4 border-red-500">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">Alert #{alert.id}</p>
                        <p className="text-sm text-gray-600">{alert.description}</p>
                        <p className="text-sm text-gray-500">{new Date(alert.triggered_at).toLocaleString()}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        alert.status === 'ACTIVE' ? 'bg-red-100 text-red-800' :
                        alert.status === 'RESOLVED' ? 'bg-green-100 text-green-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {alert.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Anomalies Tab */}
        {activeTab === "anomalies" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">{t.anomalies}</h3>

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
                        <p className="font-medium text-gray-900">{anomaly.anomaly_type.replace(/_/g, ' ')}</p>
                        <p className="text-sm text-gray-600">{anomaly.description}</p>
                        <p className="text-sm text-gray-500">{new Date(anomaly.detected_at).toLocaleString()}</p>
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
                          <button className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200 transition duration-200">
                            {t.viewDetails}
                          </button>
                          <button className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 transition duration-200">
                            {t.falsePositive}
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

        {/* Incidents Tab */}
        {activeTab === "incidents" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">{t.myIncidents}</h3>
              <button
                onClick={() => setShowIncidentForm(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200"
              >
                {t.reportIncident}
              </button>
            </div>

            {/* Incident Form Modal */}
            {showIncidentForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">{t.reportIncident}</h4>
                  <form onSubmit={handleIncidentSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t.incidentType}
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
                        {t.incidentDescription}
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
                        {t.incidentLocation}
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
                        {t.incidentSeverity}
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
                        {t.cancelIncident}
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200"
                      >
                        {t.submitIncident}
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
                  <p className="text-gray-500">{t.noIncidentsFound}</p>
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
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(incident.status)}`}>
                          {incident.status}
                        </span>
                        <p className="text-sm text-gray-500 mt-1">
                          {t.severity}: {incident.severity}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-medium text-gray-600">{t.reportedAt}</p>
                        <p className="text-gray-900">{new Date(incident.reported_at).toLocaleString()}</p>
                      </div>
                      {incident.assignedEmployee && (
                        <div>
                          <p className="font-medium text-gray-600">{t.assignedTo}</p>
                          <p className="text-gray-900">{incident.assignedEmployee.name}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Geofencing Map Tab */}
        {activeTab === "geofencing" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">{t.geofencingMap}</h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => setMapCenter(currentLocation ? { lat: currentLocation.latitude, lng: currentLocation.longitude } : { lat: 23.6102, lng: 85.2799 })}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200"
                >
                  {t.viewMap}
                </button>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Zoom: {mapZoom}</span>
                  <button
                    onClick={() => setMapZoom(prev => Math.min(prev + 1, 15))}
                    className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                  >
                    +
                  </button>
                  <button
                    onClick={() => setMapZoom(prev => Math.max(prev - 1, 5))}
                    className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                  >
                    -
                  </button>
                </div>
              </div>
            </div>

            {/* Map Container */}
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="h-96 w-full bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden">
                {/* Simple Map Visualization */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100">
                  {/* Map Grid */}
                  <div className="absolute inset-0 opacity-20">
                    <div className="grid grid-cols-12 h-full">
                      {Array.from({ length: 144 }).map((_, i) => (
                        <div key={i} className="border border-gray-300"></div>
                      ))}
                    </div>
                  </div>

                  {/* Safety Zones */}
                  {safetyZones.map((zone, index) => {
                    const zoneX = ((zone.center_lng + 180) / 360) * 100;
                    const zoneY = ((90 - zone.center_lat) / 180) * 100;
                    const zoneSize = Math.min((zone.radius || 1000) / (10000 / mapZoom), 10);
                    
                    return (
                      <div
                        key={zone.id}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 rounded-full border-2 cursor-pointer hover:opacity-100 transition-all duration-300"
                        style={{
                          left: `${zoneX}%`,
                          top: `${zoneY}%`,
                          width: `${zoneSize}%`,
                          height: `${zoneSize}%`,
                          borderColor: zone.zone_type === 'SAFE' ? '#10B981' : 
                                      zone.zone_type === 'WARNING' ? '#F59E0B' : 
                                      zone.zone_type === 'DANGER' ? '#EF4444' : '#8B5CF6',
                          backgroundColor: zone.zone_type === 'SAFE' ? '#D1FAE5' : 
                                         zone.zone_type === 'WARNING' ? '#FEF3C7' : 
                                         zone.zone_type === 'DANGER' ? '#FEE2E2' : '#EDE9FE',
                          opacity: 0.7,
                          boxShadow: `0 0 ${zoneSize * 2}px ${zone.zone_type === 'SAFE' ? '#10B981' : 
                                                      zone.zone_type === 'WARNING' ? '#F59E0B' : 
                                                      zone.zone_type === 'DANGER' ? '#EF4444' : '#8B5CF6'}40`
                        }}
                        title={`${zone.name} (${zone.zone_type}) - Radius: ${zone.radius}m`}
                        onClick={() => {
                          setMapCenter({ lat: zone.center_lat, lng: zone.center_lng });
                          setMapZoom(12);
                        }}
                      >
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xs font-bold text-gray-800 bg-white px-1 rounded">
                            {zone.name}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Current Location Marker */}
                  {currentLocation && (
                    <div
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-blue-600 rounded-full border-2 border-white shadow-lg animate-pulse"
                      style={{
                        left: `${((currentLocation.longitude + 180) / 360) * 100}%`,
                        top: `${((90 - currentLocation.latitude) / 180) * 100}%`
                      }}
                      title={`Your Location: ${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)}`}
                    >
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs text-white font-bold">📍</span>
                      </div>
                    </div>
                  )}

                  {/* Map Center Marker */}
                  <div
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg"
                    style={{
                      left: `${((mapCenter.lng + 180) / 360) * 100}%`,
                      top: `${((90 - mapCenter.lat) / 180) * 100}%`
                    }}
                    title={`Map Center: ${mapCenter.lat.toFixed(4)}, ${mapCenter.lng.toFixed(4)}`}
                  />

                  {/* Safety Status Indicator */}
                  <div className="absolute top-4 left-4 bg-white p-3 rounded-lg shadow-lg">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${
                        riskLevel === 'LOW' ? 'bg-green-500' : 
                        riskLevel === 'MEDIUM' ? 'bg-yellow-500' : 
                        'bg-red-500'
                      }`}></div>
                      <span className="text-sm font-medium">
                        Safety Status: {riskLevel}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      Score: {safetyScore}/100
                    </div>
                  </div>

                  {/* Map Legend */}
                  <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-lg text-sm">
                    <h4 className="font-semibold mb-2">{t.safetyZones}</h4>
                    <div className="space-y-1">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                        <span>Safe Zone</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                        <span>Warning Zone</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                        <span>Danger Zone</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                        <span>Your Location</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Map Controls */}
                <div className="absolute bottom-4 left-4 flex space-x-2">
                  <button
                    onClick={() => setMapZoom(prev => Math.min(prev + 1, 15))}
                    className="px-3 py-2 bg-white rounded-lg shadow hover:bg-gray-50"
                  >
                    +
                  </button>
                  <button
                    onClick={() => setMapZoom(prev => Math.max(prev - 1, 5))}
                    className="px-3 py-2 bg-white rounded-lg shadow hover:bg-gray-50"
                  >
                    -
                  </button>
                </div>
              </div>

              {/* Zone Information */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {safetyZones.map((zone) => (
                  <div key={zone.id} className="p-4 border rounded-lg">
                    <div className="flex items-center mb-2">
                      <div className={`w-3 h-3 rounded-full mr-2 ${
                        zone.zone_type === 'SAFE' ? 'bg-green-500' : 
                        zone.zone_type === 'WARNING' ? 'bg-yellow-500' : 
                        zone.zone_type === 'DANGER' ? 'bg-red-500' : 'bg-purple-500'
                      }`}></div>
                      <h4 className="font-semibold">{zone.name}</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{zone.description}</p>
                    <div className="text-xs text-gray-500">
                      <p>Type: {zone.zone_type}</p>
                      <p>Risk: {zone.risk_level}</p>
                      <p>Radius: {zone.radius || 1000}m</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">{t.settings}</h3>

            <div className="bg-white p-6 rounded-lg shadow">
              <h4 className="font-medium text-gray-900 mb-4">{t.language}</h4>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {Object.entries(languages).map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h4 className="font-medium text-gray-900 mb-4">Location Tracking Settings</h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Enable Location Tracking</span>
                  <button
                    onClick={locationTracking ? stopLocationTracking : startLocationTracking}
                    className={`px-4 py-2 rounded-lg transition duration-200 ${
                      locationTracking 
                        ? 'bg-red-600 text-white hover:bg-red-700' 
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    {locationTracking ? 'Disable' : 'Enable'}
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span>Auto Safety Check</span>
                  <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex items-center justify-between">
                  <span>Anomaly Detection</span>
                  <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
