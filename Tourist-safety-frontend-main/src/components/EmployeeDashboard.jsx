import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("assigned-tourists");
  const [incidentForm, setIncidentForm] = useState({
    type: "",
    description: "",
    location: "",
    severity: "low",
    touristId: ""
  });

  // Mock data for assigned tourists
  const [assignedTourists] = useState([
    {
      id: 1,
      name: "John Tourist",
      email: "john@example.com",
      phone: "+91 98765 43210",
      service: "Jharkhand Wildlife Tour",
      startDate: "2025-01-15",
      endDate: "2025-01-18",
      status: "Active",
      location: "Betla National Park, Jharkhand",
      digitalId: "STG-ABC123XYZ",
      emergencyContact: "+91 98765 43211",
      specialRequirements: "Vegetarian meals, wheelchair accessible"
    },
    {
      id: 2,
      name: "Sarah Johnson",
      email: "sarah@example.com",
      phone: "+91 98765 43212",
      service: "City Heritage Walk",
      startDate: "2025-01-20",
      endDate: "2025-01-21",
      status: "Upcoming",
      location: "Ranchi, Jharkhand",
      digitalId: "STG-DEF456UVW",
      emergencyContact: "+91 98765 43213",
      specialRequirements: "English speaking guide"
    }
  ]);

  // Mock data for incidents
  const [incidents, setIncidents] = useState([
    {
      id: 1,
      touristId: 1,
      touristName: "John Tourist",
      type: "Medical Emergency",
      description: "Tourist feeling unwell during wildlife tour",
      location: "Betla National Park",
      severity: "high",
      status: "In Progress",
      reportedAt: "2025-01-15 14:30",
      assignedTo: "Rajesh Kumar"
    },
    {
      id: 2,
      touristId: 2,
      touristName: "Sarah Johnson",
      type: "Lost Item",
      description: "Tourist lost camera during heritage walk",
      location: "Ranchi Heritage Site",
      severity: "low",
      status: "Resolved",
      reportedAt: "2025-01-14 10:15",
      assignedTo: "Priya Sharma"
    }
  ]);

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // Redirect if not employee
      if (parsedUser.role !== "EMPLOYEE") {
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleIncidentSubmit = (e) => {
    e.preventDefault();
    
    const newIncident = {
      id: Date.now(),
      touristId: parseInt(incidentForm.touristId),
      touristName: assignedTourists.find(t => t.id === parseInt(incidentForm.touristId))?.name || "Unknown",
      type: incidentForm.type,
      description: incidentForm.description,
      location: incidentForm.location,
      severity: incidentForm.severity,
      status: "Reported",
      reportedAt: new Date().toLocaleString(),
      assignedTo: user?.name || "Current Employee"
    };

    setIncidents([newIncident, ...incidents]);
    setIncidentForm({
      type: "",
      description: "",
      location: "",
      severity: "low",
      touristId: ""
    });
    
    alert("Incident reported successfully!");
  };

  const updateIncidentStatus = (incidentId, newStatus) => {
    setIncidents(prev => 
      prev.map(incident => 
        incident.id === incidentId 
          ? { ...incident, status: newStatus }
          : incident
      )
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800";
      case "Upcoming": return "bg-blue-100 text-blue-800";
      case "Completed": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "low": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "high": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getIncidentStatusColor = (status) => {
    switch (status) {
      case "Reported": return "bg-blue-100 text-blue-800";
      case "In Progress": return "bg-yellow-100 text-yellow-800";
      case "Resolved": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-900">SafeTrip Guardian</h1>
              <span className="ml-2 text-sm text-gray-600">Employee Portal</span>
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
              { id: "assigned-tourists", name: "Assigned Tourists" },
              { id: "incidents", name: "Incident Management" },
              { id: "report-incident", name: "Report Incident" }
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

        {/* Assigned Tourists Tab */}
        {activeTab === "assigned-tourists" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Your Assigned Tourists</h3>
              <div className="text-sm text-gray-600">
                Total: {assignedTourists.length} tourists
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {assignedTourists.map((tourist) => (
                <div key={tourist.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{tourist.name}</h4>
                      <p className="text-gray-600">{tourist.service}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(tourist.status)}`}>
                      {tourist.status}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-500">📧</span>
                      <span className="text-sm">{tourist.email}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-500">📞</span>
                      <span className="text-sm">{tourist.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-500">📍</span>
                      <span className="text-sm">{tourist.location}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-500">🔐</span>
                      <span className="text-sm font-mono">{tourist.digitalId}</span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Start Date</p>
                        <p className="font-medium">{tourist.startDate}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">End Date</p>
                        <p className="font-medium">{tourist.endDate}</p>
                      </div>
                    </div>
                    
                    {tourist.specialRequirements && (
                      <div className="mt-3">
                        <p className="text-sm text-gray-600">Special Requirements:</p>
                        <p className="text-sm text-gray-800">{tourist.specialRequirements}</p>
                      </div>
                    )}

                    <div className="mt-4 flex space-x-2">
                      <button 
                        onClick={() => {
                          if (tourist.phone) {
                            alert(`Contacting ${tourist.name} at ${tourist.phone}`);
                            // In a real app, this would initiate a call or send a message
                          } else {
                            alert(`No phone number available for ${tourist.name}`);
                          }
                        }}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200 transition duration-200"
                      >
                        Contact
                      </button>
                      <button 
                        onClick={() => {
                          alert(`Tourist Details:\nName: ${tourist.name}\nEmail: ${tourist.email}\nPhone: ${tourist.phone}\nService: ${tourist.service}\nStatus: ${tourist.status}\nLocation: ${tourist.location}\nDigital ID: ${tourist.digitalId}\nEmergency Contact: ${tourist.emergencyContact}\nSpecial Requirements: ${tourist.specialRequirements}`);
                        }}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200 transition duration-200"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Incidents Tab */}
        {activeTab === "incidents" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Incident Management</h3>
              <div className="text-sm text-gray-600">
                Total: {incidents.length} incidents
              </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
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
                    {incidents.map((incident) => (
                      <tr key={incident.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{incident.touristName}</div>
                            <div className="text-sm text-gray-500">ID: {incident.touristId}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{incident.type}</div>
                          <div className="text-sm text-gray-500">{incident.description}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(incident.severity)}`}>
                            {incident.severity.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getIncidentStatusColor(incident.status)}`}>
                            {incident.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {incident.location}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <button
                            onClick={() => updateIncidentStatus(incident.id, "In Progress")}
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

        {/* Report Incident Tab */}
        {activeTab === "report-incident" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Report New Incident</h3>

            <div className="bg-white rounded-lg shadow p-6">
              <form onSubmit={handleIncidentSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tourist *
                    </label>
                    <select
                      name="touristId"
                      value={incidentForm.touristId}
                      onChange={(e) => setIncidentForm({...incidentForm, touristId: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select tourist</option>
                      {assignedTourists.map((tourist) => (
                        <option key={tourist.id} value={tourist.id}>
                          {tourist.name} - {tourist.service}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Incident Type *
                    </label>
                    <select
                      name="type"
                      value={incidentForm.type}
                      onChange={(e) => setIncidentForm({...incidentForm, type: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select type</option>
                      <option value="Medical Emergency">Medical Emergency</option>
                      <option value="Lost Item">Lost Item</option>
                      <option value="Safety Concern">Safety Concern</option>
                      <option value="Transportation Issue">Transportation Issue</option>
                      <option value="Accommodation Problem">Accommodation Problem</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={incidentForm.description}
                    onChange={(e) => setIncidentForm({...incidentForm, description: e.target.value})}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Provide detailed description of the incident..."
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location *
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={incidentForm.location}
                      onChange={(e) => setIncidentForm({...incidentForm, location: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Where did the incident occur?"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Severity *
                    </label>
                    <select
                      name="severity"
                      value={incidentForm.severity}
                      onChange={(e) => setIncidentForm({...incidentForm, severity: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="low">Low - Minor issue</option>
                      <option value="medium">Medium - Requires attention</option>
                      <option value="high">High - Urgent/Medical</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setIncidentForm({
                      type: "",
                      description: "",
                      location: "",
                      severity: "low",
                      touristId: ""
                    })}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-200"
                  >
                    Clear Form
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200"
                  >
                    Report Incident
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
