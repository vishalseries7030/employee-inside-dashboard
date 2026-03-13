import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { fetchEmployees } from "../utils/api";
import { AuthContext } from "../context/AuthContext";
import VirtualizedTable from "../components/VirtualizedTable";

export default function EmployeeList() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployees()
      .then((res) => {
        console.log("API Response:", res);
        console.log("TABLE_DATA:", res?.TABLE_DATA);
        console.log("Data array:", res?.TABLE_DATA?.data);
        
        const employeeData = res?.TABLE_DATA?.data || [];
        console.log("Setting employees:", employeeData);
        console.log("First employee:", employeeData[0]);
        
        setEmployees(employeeData);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch employees:", err);
        setLoading(false);
      });
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Employee List</h2>
        <div className="space-x-4">
          <button
            onClick={() => navigate("/analytics")}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
          >
            View Analytics
          </button>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading employees...</div>
      ) : (
        <VirtualizedTable data={employees} />
      )}
    </div>
  );
}