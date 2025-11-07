import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <nav className="bg-white shadow p-4 flex justify-between items-center">
      <h1 className="text-xl font-bold text-blue-700">Smart Tourist Dashboard</h1>
      <button 
        onClick={handleLogout}
        className="bg-blue-700 text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition"
      >
        Logout
      </button>
    </nav>
  );
}
