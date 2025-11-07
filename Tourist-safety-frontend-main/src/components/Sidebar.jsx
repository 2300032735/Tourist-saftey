import { Link } from "react-router-dom";

export default function Sidebar({ activeTab, setActiveTab }) {
  const handleTabChange = (tabId) => {
    if (setActiveTab) {
      setActiveTab(tabId);
    }
  };

  return (
    <div className="w-64 bg-white shadow h-screen p-6 flex flex-col space-y-4">
      <button 
        onClick={() => handleTabChange("overview")}
        className={`text-left font-semibold hover:bg-blue-100 p-2 rounded transition duration-200 ${
          activeTab === "overview" ? "bg-blue-100 text-blue-800" : "text-blue-700"
        }`}
      >
        📊 Dashboard Overview
      </button>
      <button 
        onClick={() => handleTabChange("tourists")}
        className={`text-left font-semibold hover:bg-blue-100 p-2 rounded transition duration-200 ${
          activeTab === "tourists" ? "bg-blue-100 text-blue-800" : "text-blue-700"
        }`}
      >
        👥 Tourist Management
      </button>
      <button 
        onClick={() => handleTabChange("employees")}
        className={`text-left font-semibold hover:bg-blue-100 p-2 rounded transition duration-200 ${
          activeTab === "employees" ? "bg-blue-100 text-blue-800" : "text-blue-700"
        }`}
      >
        👨‍💼 Employee Management
      </button>
      <button 
        onClick={() => handleTabChange("incidents")}
        className={`text-left font-semibold hover:bg-blue-100 p-2 rounded transition duration-200 ${
          activeTab === "incidents" ? "bg-blue-100 text-blue-800" : "text-blue-700"
        }`}
      >
        🚨 Incident Monitoring
      </button>
      <button 
        onClick={() => handleTabChange("geo-fencing")}
        className={`text-left font-semibold hover:bg-blue-100 p-2 rounded transition duration-200 ${
          activeTab === "geo-fencing" ? "bg-blue-100 text-blue-800" : "text-blue-700"
        }`}
      >
        📍 Geo-Fencing
      </button>
      <div className="mt-8 pt-4 border-t border-gray-200">
        <Link to="/" className="text-gray-600 hover:text-gray-800 p-2 rounded hover:bg-gray-100 transition duration-200">
          🏠 Back to Home
        </Link>
      </div>
    </div>
  );
}
