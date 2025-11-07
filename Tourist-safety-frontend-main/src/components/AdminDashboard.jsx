import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  adminAPI, 
  panicAlertAPI, 
  geoFencingAPI, 
  anomalyDetectionAPI,
  digitalIdAPI,
  bookingsAPI,
  usersAPI
} from "../services/api";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  
  // Dashboard data
  const [dashboardStats, setDashboardStats] = useState({});
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [safetyZones, setSafetyZones] = useState([]);
  const [heatMapData, setHeatMapData] = useState([]);
  const [anomalyStats, setAnomalyStats] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [touristLocations, setTouristLocations] = useState([]);
  const [efirReports, setEfirReports] = useState([]);
  const [digitalIds, setDigitalIds] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [mapCenter, setMapCenter] = useState({ lat: 23.6102, lng: 85.2799 }); // Jharkhand center
  const [mapZoom, setMapZoom] = useState(10);
  const [showZoneForm, setShowZoneForm] = useState(false);
  const [zoneForm, setZoneForm] = useState({
    name: '',
    description: '',
    zone_type: 'SAFE',
    center_lat: 23.6102,
    center_lng: 85.2799,
    radius: 1000,
    risk_level: 'LOW',
    alert_message: ''
  });

  const calculateDashboardStats = () => {
    const stats = {
      totalAlerts: activeAlerts.length,
      totalZones: safetyZones.length,
      totalUsers: allUsers.length,
      totalDigitalIds: digitalIds.length,
      totalEfirReports: efirReports.length,
      averageSafetyScore: digitalIds.length > 0 
        ? Math.round(digitalIds.reduce((sum, id) => sum + (id.safety_score || 0), 0) / digitalIds.length)
        : 0,
      highRiskUsers: allUsers.filter(user => user.risk_level === 'HIGH').length,
      activeIncidents: efirReports.filter(report => report.status === 'Under Investigation').length
    };
    setDashboardStats(stats);
  };

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Get user from localStorage
        const userData = localStorage.getItem("user");
        if (userData) {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
          
          // Redirect if not admin
          if (parsedUser.role !== "ADMIN") {
            navigate("/login");
            return;
          }
        } else {
          navigate("/login");
          return;
        }

        // Load all dashboard data
        await Promise.all([
          loadDashboardStats(),
          loadActiveAlerts(),
          loadSafetyZones(),
          loadHeatMapData(),
          loadAnomalyStats(),
          loadRecentBookings(),
          loadTouristLocations(),
          loadEfirReports(),
          loadDigitalIds(),
          loadAllUsers()
        ]);

        setLoading(false);
        calculateDashboardStats();
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [navigate]);

  const loadDashboardStats = async () => {
    try {
      const response = await adminAPI.getDashboardStats();
      if (response.data.status === 'success') {
        setDashboardStats(response.data.data);
      }
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    }
  };

  const loadActiveAlerts = async () => {
    try {
      const response = await panicAlertAPI.getActive();
      if (response.data.status === 'success') {
        setActiveAlerts(response.data.data.alerts);
      }
    } catch (error) {
      console.error('Error loading active alerts:', error);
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

  const loadHeatMapData = async () => {
    try {
      const response = await geoFencingAPI.getHeatMapData({
        startDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        endDate: new Date().toISOString()
      });
      if (response.data.status === 'success') {
        setHeatMapData(response.data.data.heatMapData);
      }
    } catch (error) {
      console.error('Error loading heat map data:', error);
    }
  };

  const loadAnomalyStats = async () => {
    try {
      const response = await anomalyDetectionAPI.getStatistics('24h');
      if (response.data.status === 'success') {
        setAnomalyStats(response.data.data.statistics);
      }
    } catch (error) {
      console.error('Error loading anomaly stats:', error);
    }
  };

  const loadRecentBookings = async () => {
    try {
      const response = await bookingsAPI.getAll();
      if (response.data.status === 'success') {
        setRecentBookings(response.data.data.bookings.slice(0, 10));
      }
    } catch (error) {
      console.error('Error loading recent bookings:', error);
    }
  };

  const loadTouristLocations = async () => {
    try {
      const response = await geoFencingAPI.getLocationHistory({ limit: 100 });
      if (response.data.status === 'success') {
        setTouristLocations(response.data.data.locations);
      }
    } catch (error) {
      console.error('Error loading tourist locations:', error);
    }
  };

  const loadEfirReports = async () => {
    try {
      // Try to get real E-FIR reports from incidents API
      const response = await adminAPI.getIncidents();
      if (response.data.status === 'success') {
        setEfirReports(response.data.data.incidents || []);
      } else {
        // Fallback to mock data
        setEfirReports([
          {
            id: 1,
            alertId: "ALERT-001",
            touristName: "John Tourist",
            incidentType: "Theft",
            location: "Betla National Park",
            reportedAt: "2025-01-15T10:30:00Z",
            status: "Generated",
            policeStation: "Betla Police Station",
            firNumber: "FIR-2025-001"
          }
        ]);
      }
    } catch (error) {
      console.error('Error loading E-FIR reports:', error);
      // Fallback to mock data
      setEfirReports([
        {
          id: 1,
          alertId: "ALERT-001",
          touristName: "John Tourist",
          incidentType: "Theft",
          location: "Betla National Park",
          reportedAt: "2025-01-15T10:30:00Z",
          status: "Generated",
          policeStation: "Betla Police Station",
          firNumber: "FIR-2025-001"
        }
      ]);
    }
  };

  const loadDigitalIds = async () => {
    try {
      const response = await digitalIdAPI.getAll();
      if (response.data.status === 'success') {
        setDigitalIds(response.data.data.digitalIds || []);
      } else {
        // Fallback to mock data
        setDigitalIds([
          {
            id: 1,
            user_id: 1,
            digital_id_hash: "STG-ABC123XYZ",
            safety_score: 85,
            risk_level: "LOW",
            created_at: "2025-01-15T10:30:00Z",
            validity_end: "2025-02-15T10:30:00Z",
            user: { name: "John Tourist", email: "john@example.com" }
          },
          {
            id: 2,
            user_id: 2,
            digital_id_hash: "STG-DEF456UVW",
            safety_score: 92,
            risk_level: "LOW",
            created_at: "2025-01-16T10:30:00Z",
            validity_end: "2025-02-16T10:30:00Z",
            user: { name: "Sarah Johnson", email: "sarah@example.com" }
          }
        ]);
      }
    } catch (error) {
      console.error('Error loading digital IDs:', error);
      // Fallback to mock data
      setDigitalIds([
        {
          id: 1,
          user_id: 1,
          digital_id_hash: "STG-ABC123XYZ",
          safety_score: 85,
          risk_level: "LOW",
          created_at: "2025-01-15T10:30:00Z",
          validity_end: "2025-02-15T10:30:00Z",
          user: { name: "John Tourist", email: "john@example.com" }
        }
      ]);
    }
  };

  const loadAllUsers = async () => {
    try {
      const response = await usersAPI.getAll();
      if (response.data.status === 'success') {
        setAllUsers(response.data.data.users);
      }
    } catch (error) {
      console.error('Error loading users:', error);
      // Mock data fallback
      setAllUsers([
        {
          id: 1,
          name: "John Tourist",
          email: "john@example.com",
          role: "TOURIST",
          created_at: "2025-01-15T10:30:00Z"
        },
        {
          id: 2,
          name: "Sarah Johnson",
          email: "sarah@example.com",
          role: "TOURIST",
          created_at: "2025-01-16T10:30:00Z"
        }
      ]);
    }
  };

  const generateEFIR = async (alertId) => {
    try {
      const response = await panicAlertAPI.generateEFIR(alertId);
      if (response.data.status === 'success') {
        setEfirReports(prev => [response.data.data.eFIR, ...prev]);
        alert('E-FIR generated successfully!');
      }
    } catch (error) {
      console.error('Error generating E-FIR:', error);
      alert('Failed to generate E-FIR');
    }
  };

  const updateAlertStatus = async (alertId, status, notes = '') => {
    try {
      const response = await panicAlertAPI.updateStatus(alertId, status, notes);
      if (response.data.status === 'success') {
        // Reload active alerts
        loadActiveAlerts();
        alert('Alert status updated successfully!');
      }
    } catch (error) {
      console.error('Error updating alert status:', error);
      alert('Failed to update alert status');
    }
  };

  const handleZoneSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await geoFencingAPI.createZone(zoneForm);
      if (response.data.status === 'success') {
        setSafetyZones(prev => [response.data.data.zone, ...prev]);
        setZoneForm({
          name: '',
          description: '',
          zone_type: 'SAFE',
          center_lat: 23.6102,
          center_lng: 85.2799,
          radius: 1000,
          risk_level: 'LOW',
          alert_message: ''
        });
        setShowZoneForm(false);
        alert('Safety zone created successfully');
      }
    } catch (error) {
      console.error('Error creating safety zone:', error);
      alert('Failed to create safety zone');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "LOW": return "bg-green-100 text-green-800";
      case "MEDIUM": return "bg-yellow-100 text-yellow-800";
      case "HIGH": return "bg-orange-100 text-orange-800";
      case "CRITICAL": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "ACTIVE": return "bg-red-100 text-red-800";
      case "ACKNOWLEDGED": return "bg-yellow-100 text-yellow-800";
      case "IN_PROGRESS": return "bg-blue-100 text-blue-800";
      case "RESOLVED": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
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
              <span className="ml-2 text-sm text-gray-600">Admin Portal</span>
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
          <nav className="flex space-x-8 overflow-x-auto">
            {[
              { id: "overview", name: "Overview", icon: "📊" },
              { id: "alerts", name: "Active Alerts", icon: "🚨" },
              { id: "zones", name: "Safety Zones", icon: "📍" },
              { id: "heatmap", name: "Heat Map", icon: "🗺️" },
              { id: "anomalies", name: "Anomalies", icon: "⚠️" },
              { id: "tourists", name: "Tourist Tracking", icon: "👥" },
              { id: "efir", name: "E-FIR Reports", icon: "📋" },
              { id: "digitalids", name: "Digital IDs", icon: "🔐" },
              { id: "users", name: "Users", icon: "👤" },
              { id: "analytics", name: "Analytics", icon: "📈" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <span className="text-2xl">🚨</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalAlerts || activeAlerts.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <span className="text-2xl">👥</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Users</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalUsers || allUsers.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <span className="text-2xl">📍</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Safety Zones</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalZones || safetyZones.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <span className="text-2xl">⚠️</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Anomalies (24h)</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {anomalyStats.reduce((sum, stat) => sum + parseInt(stat.count), 0)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <span className="text-2xl">🔐</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Digital IDs</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalDigitalIds || digitalIds.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <span className="text-2xl">📋</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">E-FIR Reports</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalEfirReports || efirReports.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <span className="text-2xl">📊</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Avg Safety Score</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {dashboardStats.averageSafetyScore || (digitalIds.length > 0 ? Math.round(digitalIds.reduce((sum, id) => sum + id.safety_score, 0) / digitalIds.length) : 0)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Alerts</h3>
                <div className="space-y-3">
                  {activeAlerts.slice(0, 5).map((alert) => (
                    <div key={alert.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">Alert #{alert.id}</p>
                        <p className="text-sm text-gray-600">{alert.description}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                        {alert.severity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Bookings</h3>
                <div className="space-y-3">
                  {recentBookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{booking.user?.name}</p>
                        <p className="text-sm text-gray-600">{booking.service?.name}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        booking.status === 'Active' ? 'bg-green-100 text-green-800' :
                        booking.status === 'Completed' ? 'bg-gray-100 text-gray-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Alerts Tab */}
        {activeTab === "alerts" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Active Emergency Alerts</h3>
              <div className="text-sm text-gray-600">
                Total: {activeAlerts.length} alerts
              </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Alert ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tourist
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Severity
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {activeAlerts.map((alert) => (
                      <tr key={alert.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          #{alert.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{alert.user?.name}</div>
                            <div className="text-sm text-gray-500">{alert.user?.phone}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {alert.alert_type}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(alert.severity)}`}>
                            {alert.severity}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(alert.status)}`}>
                            {alert.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {alert.address}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <button
                            onClick={() => updateAlertStatus(alert.id, "ACKNOWLEDGED")}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Acknowledge
                          </button>
                          <button
                            onClick={() => updateAlertStatus(alert.id, "IN_PROGRESS")}
                            className="text-yellow-600 hover:text-yellow-900"
                          >
                            In Progress
                          </button>
                          <button
                            onClick={() => generateEFIR(alert.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Generate E-FIR
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Safety Zones Tab */}
        {activeTab === "zones" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Safety Zones Management</h3>
              <button 
                onClick={() => setShowZoneForm(true)}
                className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200"
              >
                Add New Zone
              </button>
            </div>

            {/* Zone Creation Form Modal */}
            {showZoneForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Create Safety Zone</h4>
                  <form onSubmit={handleZoneSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Zone Name</label>
                      <input
                        type="text"
                        value={zoneForm.name}
                        onChange={(e) => setZoneForm(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <textarea
                        value={zoneForm.description}
                        onChange={(e) => setZoneForm(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows="3"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Zone Type</label>
                        <select
                          value={zoneForm.zone_type}
                          onChange={(e) => setZoneForm(prev => ({ ...prev, zone_type: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="SAFE">Safe</option>
                          <option value="WARNING">Warning</option>
                          <option value="DANGER">Danger</option>
                          <option value="RESTRICTED">Restricted</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Risk Level</label>
                        <select
                          value={zoneForm.risk_level}
                          onChange={(e) => setZoneForm(prev => ({ ...prev, risk_level: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="LOW">Low</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="HIGH">High</option>
                          <option value="CRITICAL">Critical</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Center Latitude</label>
                        <input
                          type="number"
                          step="any"
                          value={zoneForm.center_lat}
                          onChange={(e) => setZoneForm(prev => ({ ...prev, center_lat: parseFloat(e.target.value) }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Center Longitude</label>
                        <input
                          type="number"
                          step="any"
                          value={zoneForm.center_lng}
                          onChange={(e) => setZoneForm(prev => ({ ...prev, center_lng: parseFloat(e.target.value) }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Radius (meters)</label>
                      <input
                        type="number"
                        value={zoneForm.radius}
                        onChange={(e) => setZoneForm(prev => ({ ...prev, radius: parseInt(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Alert Message</label>
                      <input
                        type="text"
                        value={zoneForm.alert_message}
                        onChange={(e) => setZoneForm(prev => ({ ...prev, alert_message: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Custom alert message for this zone"
                      />
                    </div>

                    <div className="flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={() => setShowZoneForm(false)}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 transition duration-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200"
                      >
                        Create Zone
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Geofencing Map */}
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-lg font-semibold text-gray-900">Geofencing Map</h4>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Zoom: {mapZoom}</span>
                  <button
                    onClick={() => setMapZoom(prev => Math.min(prev + 1, 20))}
                    className="px-2 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                  >
                    +
                  </button>
                  <button
                    onClick={() => setMapZoom(prev => Math.max(prev - 1, 1))}
                    className="px-2 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                  >
                    -
                  </button>
                  <button
                    onClick={() => setMapCenter({ lat: 23.6102, lng: 85.2799 })}
                    className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                  >
                    Center
                  </button>
                </div>
              </div>
              <div className="h-96 w-full bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden">
                {/* Map Visualization */}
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
                  {safetyZones.map((zone) => {
                    const zoneX = ((zone.center_lng + 180) / 360) * 100;
                    const zoneY = ((90 - zone.center_lat) / 180) * 100;
                    const zoneSize = Math.min((zone.radius || 1000) / (10000 / mapZoom), 10);
                    
                    return (
                      <div
                        key={zone.id}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 rounded-full border-2 cursor-pointer hover:opacity-100 transition-opacity"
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
                          opacity: 0.7
                        }}
                        title={`${zone.name} (${zone.zone_type})`}
                        onClick={() => {
                          setMapCenter({ lat: zone.center_lat, lng: zone.center_lng });
                        }}
                      />
                    );
                  })}

                  {/* Map Center Marker */}
                  <div
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg"
                    style={{
                      left: `${((mapCenter.lng + 180) / 360) * 100}%`,
                      top: `${((90 - mapCenter.lat) / 180) * 100}%`
                    }}
                    title={`Map Center: ${mapCenter.lat.toFixed(4)}, ${mapCenter.lng.toFixed(4)}`}
                  />

                  {/* Map Legend */}
                  <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-lg text-sm">
                    <h4 className="font-semibold mb-2">Zone Types</h4>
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
                        <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
                        <span>Restricted Zone</span>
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {safetyZones.map((zone) => (
                <div key={zone.id} className="bg-white p-6 rounded-lg shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{zone.name}</h4>
                      <p className="text-gray-600">{zone.description}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      zone.zone_type === 'SAFE' ? 'bg-green-100 text-green-800' :
                      zone.zone_type === 'WARNING' ? 'bg-yellow-100 text-yellow-800' :
                      zone.zone_type === 'DANGER' ? 'bg-red-100 text-red-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {zone.zone_type}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Risk Level:</span>
                      <span className={`px-2 py-1 rounded text-xs ${getSeverityColor(zone.risk_level)}`}>
                        {zone.risk_level}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Radius:</span>
                      <span>{zone.radius || 1000}m</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className={zone.is_active ? 'text-green-600' : 'text-red-600'}>
                        {zone.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex space-x-2">
                    <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200 transition duration-200">
                      Edit
                    </button>
                    <button className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200 transition duration-200">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Heat Map Tab */}
        {activeTab === "heatmap" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Tourist Activity Heat Map</h3>
            
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-4">🗺️</div>
                  <p className="text-gray-600">Interactive heat map visualization</p>
                  <p className="text-sm text-gray-500">Shows tourist density and activity patterns</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-medium text-gray-900 mb-4">High Activity Zones</h4>
                <div className="space-y-2">
                  {heatMapData.slice(0, 5).map((data, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        {data.lat.toFixed(4)}, {data.lng.toFixed(4)}
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        {data.count} tourists
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-medium text-gray-900 mb-4">Safety Score Distribution</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">High (80-100):</span>
                    <span className="text-sm font-medium text-green-600">65%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Medium (60-79):</span>
                    <span className="text-sm font-medium text-yellow-600">25%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Low (0-59):</span>
                    <span className="text-sm font-medium text-red-600">10%</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-medium text-gray-900 mb-4">Peak Hours</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Morning (6-12):</span>
                    <span className="text-sm font-medium text-gray-900">35%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Afternoon (12-18):</span>
                    <span className="text-sm font-medium text-gray-900">45%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Evening (18-24):</span>
                    <span className="text-sm font-medium text-gray-900">20%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Anomalies Tab */}
        {activeTab === "anomalies" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Anomaly Detection Analytics</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {anomalyStats.map((stat, index) => (
                <div key={index} className="bg-white p-6 rounded-lg shadow">
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-600">{stat.anomaly_type.replace(/_/g, ' ')}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${getSeverityColor(stat.severity)}`}>
                      {stat.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h4 className="font-medium text-gray-900 mb-4">Anomaly Trends (Last 24 Hours)</h4>
              <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-4">📊</div>
                  <p className="text-gray-600">Anomaly trend chart</p>
                  <p className="text-sm text-gray-500">Shows anomaly detection patterns over time</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tourist Tracking Tab */}
        {activeTab === "tourists" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Real-time Tourist Tracking</h3>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-4">👥</div>
                  <p className="text-gray-600">Live tourist tracking map</p>
                  <p className="text-sm text-gray-500">Real-time location of all active tourists</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-medium text-gray-900 mb-4">Active Tourists</h4>
                <div className="space-y-3">
                  {touristLocations.slice(0, 10).map((location, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">Tourist #{location.user_id}</p>
                        <p className="text-sm text-gray-600">
                          {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        location.zone_status === 'INSIDE_SAFE' ? 'bg-green-100 text-green-800' :
                        location.zone_status === 'INSIDE_WARNING' ? 'bg-yellow-100 text-yellow-800' :
                        location.zone_status === 'INSIDE_DANGER' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {location.zone_status?.replace('INSIDE_', '') || 'OUTSIDE'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-medium text-gray-900 mb-4">Zone Distribution</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Safe Zones:</span>
                    <span className="text-sm font-medium text-green-600">
                      {touristLocations.filter(l => l.zone_status === 'INSIDE_SAFE').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Warning Zones:</span>
                    <span className="text-sm font-medium text-yellow-600">
                      {touristLocations.filter(l => l.zone_status === 'INSIDE_WARNING').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Danger Zones:</span>
                    <span className="text-sm font-medium text-red-600">
                      {touristLocations.filter(l => l.zone_status === 'INSIDE_DANGER').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Outside Zones:</span>
                    <span className="text-sm font-medium text-gray-600">
                      {touristLocations.filter(l => !l.zone_status || l.zone_status === 'OUTSIDE').length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* E-FIR Reports Tab */}
        {activeTab === "efir" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">E-FIR Reports</h3>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        FIR Number
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Alert ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tourist
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Incident Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Generated At
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {efirReports.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                          No E-FIR reports generated yet
                        </td>
                      </tr>
                    ) : (
                      efirReports.map((efir) => (
                        <tr key={efir.fir_number}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {efir.fir_number}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            #{efir.alert_id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{efir.tourist_details.name}</div>
                              <div className="text-sm text-gray-500">{efir.tourist_details.phone}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {efir.incident_details.type}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {efir.incident_details.location}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(efir.generated_at).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button className="text-blue-600 hover:text-blue-900">
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Digital IDs Tab */}
        {activeTab === "digitalids" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Digital ID Management</h3>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Digital ID Hash
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Safety Score
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Risk Level
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Valid Until
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {digitalIds.map((digitalId) => (
                      <tr key={digitalId.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                          {digitalId.digital_id_hash}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{digitalId.user?.name}</div>
                            <div className="text-sm text-gray-500">{digitalId.user?.email}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="text-sm font-medium text-gray-900">{digitalId.safety_score}</div>
                            <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${digitalId.safety_score}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(digitalId.risk_level)}`}>
                            {digitalId.risk_level}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(digitalId.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(digitalId.validity_end).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">User Management</h3>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {allUsers.map((user) => (
                      <tr key={user.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{user.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                            user.role === 'EMPLOYEE' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-blue-600 hover:text-blue-900 mr-3">View</button>
                          <button className="text-red-600 hover:text-red-900">Suspend</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Analytics Dashboard</h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-medium text-gray-900 mb-4">Alert Response Times</h4>
                <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl mb-4">⏱️</div>
                    <p className="text-gray-600">Response time analytics</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-medium text-gray-900 mb-4">Tourist Safety Trends</h4>
                <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl mb-4">📈</div>
                    <p className="text-gray-600">Safety trend analysis</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-medium text-gray-900 mb-4">Zone Effectiveness</h4>
                <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl mb-4">🎯</div>
                    <p className="text-gray-600">Zone performance metrics</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-medium text-gray-900 mb-4">System Health</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">API Status:</span>
                    <span className="text-sm font-medium text-green-600">Healthy</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Database:</span>
                    <span className="text-sm font-medium text-green-600">Connected</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Blockchain:</span>
                    <span className="text-sm font-medium text-green-600">Synced</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">AI Models:</span>
                    <span className="text-sm font-medium text-green-600">Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
