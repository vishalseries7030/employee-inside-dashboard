import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchEmployees } from "../utils/api";

export default function Analytics() {
  const navigate = useNavigate();
  const [auditImage, setAuditImage] = useState(null);
  const [salaryByCity, setSalaryByCity] = useState([]);

  useEffect(() => {
    // Fetch employee data
    fetchEmployees()
      .then((res) => {
        const data = res?.TABLE_DATA?.data || [];
        
        // Calculate salary distribution by city
        // Data format: [name, position, city, id, date, salary]
        const cityMap = {};
        data.forEach((emp) => {
          const city = emp[2] || "Unknown"; // index 2 is city
          const salaryStr = emp[5] || "$0"; // index 5 is salary
          
          // Remove $ and commas, then parse
          const salary = parseFloat(salaryStr.replace(/[$,]/g, "")) || 0;
          
          if (!cityMap[city]) {
            cityMap[city] = { total: 0, count: 0 };
          }
          cityMap[city].total += salary;
          cityMap[city].count += 1;
        });
        
        const cityData = Object.entries(cityMap).map(([city, data]) => ({
          city,
          avgSalary: data.total / data.count,
          count: data.count
        }));
        
        setSalaryByCity(cityData.sort((a, b) => b.avgSalary - a.avgSalary));
      })
      .catch((err) => console.error("Failed to fetch data:", err));
  }, []);

  useEffect(() => {
    // Load audit image from localStorage
    const storedImage = localStorage.getItem("auditImage");
    if (storedImage) {
      setAuditImage(storedImage);
    }
  }, []);

  // City coordinates (approximate)
  const cityCoordinates = {
    "Mumbai": { lat: 19.0760, lng: 72.8777, x: 150, y: 250 },
    "Delhi": { lat: 28.7041, lng: 77.1025, x: 200, y: 100 },
    "Bangalore": { lat: 12.9716, lng: 77.5946, x: 180, y: 300 },
    "Pune": { lat: 18.5204, lng: 73.8567, x: 140, y: 260 },
    "Hyderabad": { lat: 17.3850, lng: 78.4867, x: 220, y: 280 },
    "Chennai": { lat: 13.0827, lng: 80.2707, x: 240, y: 320 },
    "Kolkata": { lat: 22.5726, lng: 88.3639, x: 300, y: 180 }
  };

  const maxSalary = Math.max(...salaryByCity.map(c => c.avgSalary), 1);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Analytics Dashboard</h2>
        <button
          onClick={() => navigate("/list")}
          className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
        >
          Back to List
        </button>
      </div>

      {/* Audit Image Section */}
      {auditImage && (
        <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
          <h3 className="text-2xl font-bold mb-4">Audit Image (Photo + Signature)</h3>
          <div className="flex justify-center">
            <img
              src={auditImage}
              alt="Audit verification"
              className="border-2 border-gray-300 rounded-lg"
              style={{ maxWidth: "500px" }}
            />
          </div>
        </div>
      )}

      {/* Salary Distribution Chart */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
        <h3 className="text-2xl font-bold mb-4">Average Salary Distribution by City</h3>
        <div className="overflow-x-auto">
          <svg width="800" height="400" className="mx-auto">
            {/* Y-axis */}
            <line x1="50" y1="20" x2="50" y2="320" stroke="#333" strokeWidth="2" />
            {/* X-axis */}
            <line x1="50" y1="320" x2="750" y2="320" stroke="#333" strokeWidth="2" />
            
            {/* Y-axis labels */}
            <text x="10" y="25" fontSize="12" fill="#666">₹{Math.round(maxSalary)}</text>
            <text x="10" y="170" fontSize="12" fill="#666">₹{Math.round(maxSalary / 2)}</text>
            <text x="10" y="325" fontSize="12" fill="#666">₹0</text>
            
            {/* Bars */}
            {salaryByCity.map((cityData, index) => {
              const barWidth = 60;
              const barHeight = (cityData.avgSalary / maxSalary) * 280;
              const x = 80 + index * 90;
              const y = 320 - barHeight;
              
              return (
                <g key={cityData.city}>
                  {/* Bar */}
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    fill="#3b82f6"
                    stroke="#1e40af"
                    strokeWidth="2"
                  />
                  {/* Value label */}
                  <text
                    x={x + barWidth / 2}
                    y={y - 5}
                    fontSize="12"
                    fill="#333"
                    textAnchor="middle"
                  >
                    ₹{Math.round(cityData.avgSalary)}
                  </text>
                  {/* City name */}
                  <text
                    x={x + barWidth / 2}
                    y={345}
                    fontSize="12"
                    fill="#666"
                    textAnchor="middle"
                    transform={`rotate(-15, ${x + barWidth / 2}, 345)`}
                  >
                    {cityData.city}
                  </text>
                  {/* Employee count */}
                  <text
                    x={x + barWidth / 2}
                    y={365}
                    fontSize="10"
                    fill="#999"
                    textAnchor="middle"
                  >
                    ({cityData.count} emp)
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Geospatial Map */}
      <div className="bg-white shadow-lg rounded-lg p-6">
        <h3 className="text-2xl font-bold mb-4">Employee Distribution Map (India)</h3>
        <p className="text-sm text-gray-600 mb-4">
          Simplified representation - Circle size represents employee count
        </p>
        <svg width="400" height="400" className="mx-auto border-2 border-gray-300 rounded">
          {/* India outline (simplified) */}
          <path
            d="M 200 50 L 250 100 L 280 150 L 300 200 L 290 250 L 270 300 L 240 340 L 200 360 L 160 340 L 130 300 L 110 250 L 100 200 L 120 150 L 150 100 Z"
            fill="#e5e7eb"
            stroke="#9ca3af"
            strokeWidth="2"
          />
          
          {/* City markers */}
          {salaryByCity.map((cityData) => {
            const coords = cityCoordinates[cityData.city];
            if (!coords) return null;
            
            const radius = Math.sqrt(cityData.count) * 5 + 5;
            
            return (
              <g key={cityData.city}>
                <circle
                  cx={coords.x}
                  cy={coords.y}
                  r={radius}
                  fill="#3b82f6"
                  fillOpacity="0.6"
                  stroke="#1e40af"
                  strokeWidth="2"
                />
                <text
                  x={coords.x}
                  y={coords.y + radius + 15}
                  fontSize="11"
                  fill="#333"
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  {cityData.city}
                </text>
                <text
                  x={coords.x}
                  y={coords.y + radius + 28}
                  fontSize="9"
                  fill="#666"
                  textAnchor="middle"
                >
                  {cityData.count} employees
                </text>
              </g>
            );
          })}
        </svg>
        <p className="text-xs text-gray-500 mt-4 text-center">
          Note: City coordinates are approximate. Circle size represents employee count.
        </p>
      </div>
    </div>
  );
}