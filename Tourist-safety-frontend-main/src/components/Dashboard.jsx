import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { MapContainer, TileLayer, Marker, Circle, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import L from "leaflet";
import { authAPI, employeesAPI } from "../services/api";

// Fix leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
});

export default function AdminDashboard() {
  const [tourists, setTourists] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [zones, setZones] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  
  // Form states
  const [showTouristForm, setShowTouristForm] = useState(false);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [touristForm, setTouristForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    emergencyContact: ""
  });
  const [employeeForm, setEmployeeForm] = useState({
    name: "",
    email: "",
    phone: "",
    experience_years: 0,
    specializations: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Sample data for tourists
    setTourists([
      { 
        id: 1, 
        name: "John Tourist", 
        email: "john@example.com",
        phone: "+91 98765 43210",
        latitude: 23.6102, 
        longitude: 85.2799, 
        zone: "Safe",
        digitalId: "STG-ABC123XYZ",
        assignedEmployee: "Rajesh Kumar",
        service: "Jharkhand Wildlife Tour",
        status: "Active"
      },
      { 
        id: 2, 
        name: "Sarah Johnson", 
        email: "sarah@example.com",
        phone: "+91 98765 43212",
        latitude: 23.3500, 
        longitude: 85.3300, 
        zone: "Warning",
        digitalId: "STG-DEF456UVW",
        assignedEmployee: "Priya Sharma",
        service: "City Heritage Walk",
        status: "Upcoming"
      },
      { 
        id: 3, 
        name: "Mike Wilson", 
        email: "mike@example.com",
        phone: "+91 98765 43213",
        latitude: 23.8000, 
        longitude: 86.2000, 
        zone: "Danger",
        digitalId: "STG-GHI789RST",
        assignedEmployee: "Amit Singh",
        service: "Adventure Trekking",
        status: "Active"
      },
    ]);

    // Sample data for incidents
    setIncidents([
      { 
        id: 1, 
        type: "Medical Emergency", 
        status: "Reported", 
        location: "Betla National Park", 
        assignedTo: "Rajesh Kumar",
        touristName: "John Tourist",
        severity: "High",
        reportedAt: "2025-01-15 14:30"
      },
      { 
        id: 2, 
        type: "Lost Item", 
        status: "In-Progress", 
        location: "Ranchi Heritage Site", 
        assignedTo: "Priya Sharma",
        touristName: "Sarah Johnson",
        severity: "Low",
        reportedAt: "2025-01-14 10:15"
      },
      { 
        id: 3, 
        type: "Safety Concern", 
        status: "Resolved", 
        location: "Hazaribagh Trek", 
        assignedTo: "Amit Singh",
        touristName: "Mike Wilson",
        severity: "Medium",
        reportedAt: "2025-01-13 16:45"
      },
    ]);

    // Sample data for geo-fencing zones
    setZones([
      { id: 1, name: "Safe Zone - Betla", centerLat: 23.6102, centerLng: 85.2799, radius: 2000, color: "green" },
      { id: 2, name: "Warning Zone - Ranchi", centerLat: 23.3500, centerLng: 85.3300, radius: 1500, color: "yellow" },
      { id: 3, name: "Danger Zone - Hazaribagh", centerLat: 23.8000, centerLng: 86.2000, radius: 500, color: "red" },
    ]);

    // Sample data for employees
    setEmployees([
      {
        id: 1,
        name: "Rajesh Kumar",
        email: "rajesh@safetripguardian.com",
        phone: "+91 98765 43210",
        experience: "5 years",
        specializations: ["Wildlife", "Nature Photography"],
        activeCases: 2,
        totalCases: 45,
        rating: 4.8
      },
      {
        id: 2,
        name: "Priya Sharma",
        email: "priya@safetripguardian.com",
        phone: "+91 98765 43211",
        experience: "3 years",
        specializations: ["Heritage", "Cultural Tours"],
        activeCases: 1,
        totalCases: 32,
        rating: 4.6
      },
      {
        id: 3,
        name: "Amit Singh",
        email: "amit@safetripguardian.com",
        phone: "+91 98765 43212",
        experience: "7 years",
        specializations: ["Adventure", "Trekking"],
        activeCases: 1,
        totalCases: 58,
        rating: 4.9
      }
    ]);

    // Sample data for bookings
    setBookings([
      {
        id: 1,
        touristName: "John Tourist",
        service: "Jharkhand Wildlife Tour",
        startDate: "2025-01-15",
        endDate: "2025-01-18",
        status: "Active",
        assignedEmployee: "Rajesh Kumar",
        destination: "Betla National Park"
      },
      {
        id: 2,
        touristName: "Sarah Johnson",
        service: "City Heritage Walk",
        startDate: "2025-01-20",
        endDate: "2025-01-21",
        status: "Upcoming",
        assignedEmployee: "Priya Sharma",
        destination: "Ranchi, Jharkhand"
      },
      {
        id: 3,
        touristName: "Mike Wilson",
        service: "Adventure Trekking",
        startDate: "2025-01-10",
        endDate: "2025-01-12",
        status: "Completed",
        assignedEmployee: "Amit Singh",
        destination: "Hazaribagh, Jharkhand"
      }
    ]);
  }, []);

  // Incident stats
  const totalIncidents = incidents.length;
  const reported = incidents.filter(i => i.status === "Reported").length;
  const inProgress = incidents.filter(i => i.status === "In-Progress").length;
  const resolved = incidents.filter(i => i.status === "Resolved").length;

  // Analytics data
  const chartData = zones.map(z => ({
    name: z.name,
    incidents: incidents.filter(i => i.location.includes(z.name)).length
  }));

  // Handlers
  const updateIncidentStatus = (id, status) => {
    setIncidents(prev => prev.map(i => i.id === id ? { ...i, status } : i));
  };

  const updateZoneRadius = (id, radius) => {
    setZones(prev => prev.map(z => z.id === id ? { ...z, radius } : z));
  };

  const simulateAlert = (id) => {
    setTourists(prev => prev.map(t => t.id === id ? { ...t, zone: "Danger" } : t));
    alert(`Alert simulated for tourist ID: ${id}. Tourist has been moved to Danger zone.`);
  };

  const removeAlert = (id) => {
    setTourists(prev => prev.map(t => t.id === id ? { ...t, zone: "Safe" } : t));
    alert(`Alert removed for tourist ID: ${id}. Tourist has been moved back to Safe zone.`);
  };

  // Handle tourist form submission
  const handleTouristSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await authAPI.register({
        ...touristForm,
        role: "TOURIST"
      });

      if (response.data.status === 'success') {
        // Add new tourist to the list
        const newTourist = {
          id: tourists.length + 1,
          name: touristForm.name,
          email: touristForm.email,
          phone: touristForm.phone,
          latitude: 23.6102,
          longitude: 85.2799,
          zone: "Safe",
          digitalId: `STG-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          assignedEmployee: "Unassigned",
          service: "Pending",
          status: "New"
        };
        setTourists(prev => [...prev, newTourist]);
        setTouristForm({
          name: "",
          email: "",
          password: "",
          phone: "",
          emergencyContact: ""
        });
        setShowTouristForm(false);
        alert('Tourist added successfully!');
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add tourist");
    } finally {
      setLoading(false);
    }
  };

  // Handle employee form submission
  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await employeesAPI.create(employeeForm);

      if (response.data.status === 'success') {
        // Add new employee to the list
        const newEmployee = {
          id: employees.length + 1,
          name: employeeForm.name,
          email: employeeForm.email,
          phone: employeeForm.phone,
          experience: `${employeeForm.experience_years} years`,
          rating: 0,
          totalCases: 0,
          activeCases: 0,
          specializations: employeeForm.specializations
        };
        setEmployees(prev => [...prev, newEmployee]);
        setEmployeeForm({
          name: "",
          email: "",
          phone: "",
          experience_years: 0,
          specializations: []
        });
        setShowEmployeeForm(false);
        alert('Employee added successfully!');
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add employee");
    } finally {
      setLoading(false);
    }
  };

  // Tourist action handlers
  const handleViewTourist = (tourist) => {
    alert(`Tourist Details:\nName: ${tourist.name}\nEmail: ${tourist.email}\nPhone: ${tourist.phone}\nDigital ID: ${tourist.digitalId}\nStatus: ${tourist.status}\nZone: ${tourist.zone}\nAssigned Guide: ${tourist.assignedEmployee}`);
  };

  const handleContactTourist = (tourist) => {
    if (tourist.phone) {
      alert(`Contacting ${tourist.name} at ${tourist.phone}`);
      // In a real app, this would initiate a call or send a message
    } else {
      alert(`No phone number available for ${tourist.name}`);
    }
  };

  // Employee action handlers
  const handleViewEmployee = (employee) => {
    alert(`Employee Details:\nName: ${employee.name}\nEmail: ${employee.email}\nPhone: ${employee.phone}\nExperience: ${employee.experience}\nRating: ${employee.rating}\nActive Cases: ${employee.activeCases}\nTotal Cases: ${employee.totalCases}\nSpecializations: ${employee.specializations.join(', ')}`);
  };

  const handleAssignEmployee = (employee) => {
    alert(`Assigning ${employee.name} to a new case...`);
    // In a real app, this would open an assignment dialog
  };

  return (
    <div className="min-h-screen flex bg-gray-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <div className="p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <div className="text-sm text-gray-600">
              SafeTrip Guardian Control Center
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: "overview", name: "Overview" },
                { id: "tourists", name: "Tourist Management" },
                { id: "employees", name: "Employee Management" },
                { id: "incidents", name: "Incident Monitoring" },
                { id: "geo-fencing", name: "Geo-Fencing" }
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
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <span className="text-2xl">👥</span>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Active Tourists</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {tourists.filter(t => t.status === "Active").length}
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
                      <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                      <p className="text-2xl font-bold text-gray-900">{bookings.length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <span className="text-2xl">🚨</span>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Active Incidents</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {incidents.filter(i => i.status !== "Resolved").length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <span className="text-2xl">👨‍💼</span>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Active Employees</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {employees.filter(e => e.activeCases > 0).length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Incidents</h3>
                  <div className="space-y-3">
                    {incidents.slice(0, 3).map((incident) => (
                      <div key={incident.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{incident.type}</p>
                          <p className="text-sm text-gray-600">{incident.touristName} - {incident.location}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          incident.status === "Reported" ? "bg-blue-100 text-blue-800" :
                          incident.status === "In-Progress" ? "bg-yellow-100 text-yellow-800" :
                          "bg-green-100 text-green-800"
                        }`}>
                          {incident.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Performance</h3>
                  <div className="space-y-3">
                    {employees.map((employee) => (
                      <div key={employee.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{employee.name}</p>
                          <p className="text-sm text-gray-600">{employee.activeCases} active cases</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">⭐ {employee.rating}</p>
                          <p className="text-xs text-gray-600">{employee.totalCases} total</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tourist Management Tab */}
          {activeTab === "tourists" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Tourist Management</h3>
                <button 
                  onClick={() => setShowTouristForm(true)}
                  className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200"
                >
                  Add New Tourist
                </button>
              </div>

              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tourist</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Guide</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {tourists.map((tourist) => (
                        <tr key={tourist.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{tourist.name}</div>
                              <div className="text-sm text-gray-500">{tourist.email}</div>
                              <div className="text-xs text-gray-400">{tourist.digitalId}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{tourist.service}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              tourist.status === "Active" ? "bg-green-100 text-green-800" :
                              tourist.status === "Upcoming" ? "bg-blue-100 text-blue-800" :
                              "bg-gray-100 text-gray-800"
                            }`}>
                              {tourist.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{tourist.assignedEmployee}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              tourist.zone === "Safe" ? "bg-green-100 text-green-800" :
                              tourist.zone === "Warning" ? "bg-yellow-100 text-yellow-800" :
                              "bg-red-100 text-red-800"
                            }`}>
                              {tourist.zone}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                            <button 
                              onClick={() => handleViewTourist(tourist)}
                              className="text-blue-600 hover:text-blue-900 transition duration-200"
                            >
                              View
                            </button>
                            <button 
                              onClick={() => handleContactTourist(tourist)}
                              className="text-green-600 hover:text-green-900 transition duration-200"
                            >
                              Contact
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

          {/* Employee Management Tab */}
          {activeTab === "employees" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Employee Management</h3>
                <button 
                  onClick={() => setShowEmployeeForm(true)}
                  className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200"
                >
                  Add New Employee
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {employees.map((employee) => (
                  <div key={employee.id} className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{employee.name}</h4>
                        <p className="text-sm text-gray-600">{employee.experience} experience</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">⭐ {employee.rating}</p>
                        <p className="text-xs text-gray-600">{employee.totalCases} total cases</p>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-500">📧</span>
                        <span className="text-sm">{employee.email}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-500">📞</span>
                        <span className="text-sm">{employee.phone}</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-900 mb-2">Specializations:</p>
                      <div className="flex flex-wrap gap-1">
                        {employee.specializations.map((spec, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-600">
                        {employee.activeCases} active cases
                      </div>
                      <div className="space-x-2">
                        <button 
                          onClick={() => handleViewEmployee(employee)}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200 transition duration-200"
                        >
                          View
                        </button>
                        <button 
                          onClick={() => handleAssignEmployee(employee)}
                          className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200 transition duration-200"
                        >
                          Assign
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Incident Monitoring Tab */}
          {activeTab === "incidents" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Incident Monitoring</h3>
                <div className="text-sm text-gray-600">
                  Total: {totalIncidents} incidents
                </div>
              </div>

              {/* Incident Stats */}
              <div className="grid grid-cols-4 gap-6">
                <div className="bg-blue-100 p-4 rounded-lg shadow">
                  <h2 className="font-bold text-xl">Total Incidents</h2>
                  <p className="text-2xl">{totalIncidents}</p>
                </div>
                <div className="bg-red-100 p-4 rounded-lg shadow">
                  <h2 className="font-bold text-xl">Reported</h2>
                  <p className="text-2xl">{reported}</p>
                </div>
                <div className="bg-yellow-100 p-4 rounded-lg shadow">
                  <h2 className="font-bold text-xl">In-Progress</h2>
                  <p className="text-2xl">{inProgress}</p>
                </div>
                <div className="bg-green-100 p-4 rounded-lg shadow">
                  <h2 className="font-bold text-xl">Resolved</h2>
                  <p className="text-2xl">{resolved}</p>
                </div>
              </div>

              {/* Incident Management Table */}
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tourist</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {incidents.map((incident) => (
                        <tr key={incident.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{incident.touristName}</div>
                            <div className="text-sm text-gray-500">{incident.reportedAt}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{incident.type}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              incident.severity === "High" ? "bg-red-100 text-red-800" :
                              incident.severity === "Medium" ? "bg-yellow-100 text-yellow-800" :
                              "bg-green-100 text-green-800"
                            }`}>
                              {incident.severity}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              incident.status === "Reported" ? "bg-blue-100 text-blue-800" :
                              incident.status === "In-Progress" ? "bg-yellow-100 text-yellow-800" :
                              "bg-green-100 text-green-800"
                            }`}>
                              {incident.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{incident.location}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{incident.assignedTo}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                            <button 
                              onClick={() => updateIncidentStatus(incident.id, "In-Progress")} 
                              className="text-yellow-600 hover:text-yellow-900"
                            >
                              In Progress
                            </button>
                            <button 
                              onClick={() => updateIncidentStatus(incident.id, "Resolved")} 
                              className="text-green-600 hover:text-green-900"
                            >
                              Resolve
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

          {/* Geo-Fencing Tab */}
          {activeTab === "geo-fencing" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Geo-Fencing & Location Monitoring</h3>
                <button className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200">
                  Add New Zone
                </button>
              </div>

              {/* Map with zones */}
              <div className="bg-white rounded-lg shadow p-4 h-[500px]">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Real-time Location Monitoring</h4>
                <MapContainer center={[23.6102, 85.2799]} zoom={10} className="h-full w-full rounded-lg">
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  {zones.map(z => (
                    <Circle
                      key={z.id}
                      center={[z.centerLat, z.centerLng]}
                      radius={z.radius}
                      pathOptions={{ color: z.color, fillOpacity: 0.2 }}
                    />
                  ))}
                  {tourists.map(t => (
                    <Marker key={t.id} position={[t.latitude, t.longitude]}>
                      <Popup>
                        <div className="p-2">
                          <h4 className="font-semibold">{t.name}</h4>
                          <p>Status: <span className={`font-medium ${
                            t.zone === "Safe" ? "text-green-600" :
                            t.zone === "Warning" ? "text-yellow-600" :
                            "text-red-600"
                          }`}>{t.zone}</span></p>
                          <p>Service: {t.service}</p>
                          <p>Guide: {t.assignedEmployee}</p>
                          <div className="mt-2 space-x-2">
                            <button 
                              onClick={() => simulateAlert(t.id)} 
                              className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600 transition duration-200"
                            >
                              🚨 Simulate Alert
                            </button>
                            <button 
                              onClick={() => removeAlert(t.id)} 
                              className="bg-green-500 text-white px-2 py-1 rounded text-sm hover:bg-green-600 transition duration-200"
                            >
                              ✅ Remove Alert
                            </button>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>

              {/* Zone Management */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {zones.map(zone => (
                  <div key={zone.id} className={`p-4 rounded-lg shadow border-l-4 ${
                    zone.color === "green" ? "border-green-500 bg-green-50" :
                    zone.color === "yellow" ? "border-yellow-500 bg-yellow-50" :
                    "border-red-500 bg-red-50"
                  }`}>
                    <h4 className="font-semibold text-gray-900 mb-2">{zone.name}</h4>
                    <p className="text-sm text-gray-600 mb-2">
                      Radius: {zone.radius}m
                    </p>
                    <p className="text-sm text-gray-600 mb-3">
                      Tourists in zone: {tourists.filter(t => 
                        Math.sqrt(
                          Math.pow(t.latitude - zone.centerLat, 2) + 
                          Math.pow(t.longitude - zone.centerLng, 2)
                        ) * 111000 <= zone.radius
                      ).length}
                    </p>
                    <div className="flex space-x-2">
                      <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200 transition duration-200">
                        Edit
                      </button>
                      <button className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200 transition duration-200">
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tourist Status Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {tourists.map(t => (
                  <div key={t.id} className={`p-4 rounded-lg shadow ${
                    t.zone === "Danger" ? "bg-red-50 border-red-200" :
                    t.zone === "Warning" ? "bg-yellow-50 border-yellow-200" :
                    "bg-green-50 border-green-200"
                  } border`}>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-900">{t.name}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        t.zone === "Safe" ? "bg-green-100 text-green-800" :
                        t.zone === "Warning" ? "bg-yellow-100 text-yellow-800" :
                        "bg-red-100 text-red-800"
                      }`}>
                        {t.zone}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{t.service}</p>
                    <p className="text-xs text-gray-500 mb-3">
                      Lat: {t.latitude.toFixed(4)}, Lng: {t.longitude.toFixed(4)}
                    </p>
                    <button 
                      onClick={() => simulateAlert(t.id)} 
                      className="w-full bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition duration-200"
                    >
                      Simulate Alert
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Tourist Form Modal */}
      {showTouristForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Add New Tourist</h4>
            <form onSubmit={handleTouristSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={touristForm.name}
                  onChange={(e) => setTouristForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={touristForm.email}
                  onChange={(e) => setTouristForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  value={touristForm.password}
                  onChange={(e) => setTouristForm(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={touristForm.phone}
                  onChange={(e) => setTouristForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
                <input
                  type="tel"
                  value={touristForm.emergencyContact}
                  onChange={(e) => setTouristForm(prev => ({ ...prev, emergencyContact: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowTouristForm(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200 disabled:opacity-50"
                >
                  {loading ? "Adding..." : "Add Tourist"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee Form Modal */}
      {showEmployeeForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Add New Employee</h4>
            <form onSubmit={handleEmployeeSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={employeeForm.name}
                  onChange={(e) => setEmployeeForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={employeeForm.email}
                  onChange={(e) => setEmployeeForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={employeeForm.phone}
                  onChange={(e) => setEmployeeForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Experience (Years)</label>
                <input
                  type="number"
                  min="0"
                  value={employeeForm.experience_years}
                  onChange={(e) => setEmployeeForm(prev => ({ ...prev, experience_years: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Specializations (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g., Wildlife, Heritage, Adventure"
                  value={employeeForm.specializations.join(", ")}
                  onChange={(e) => setEmployeeForm(prev => ({ 
                    ...prev, 
                    specializations: e.target.value.split(",").map(s => s.trim()).filter(s => s) 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowEmployeeForm(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition duration-200 disabled:opacity-50"
                >
                  {loading ? "Adding..." : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
