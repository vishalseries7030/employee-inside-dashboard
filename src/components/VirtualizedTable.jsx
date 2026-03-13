import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function VirtualizedTable({ data = [] }) {
  const rowHeight = 50;
  const containerHeight = 600;
  const bufferSize = 5;

  const [scrollTop, setScrollTop] = useState(0);
  const navigate = useNavigate();

  // Debug: Log data when component receives it
  useEffect(() => {
    console.log("VirtualizedTable received data:", data);
    console.log("Data length:", data.length);
    if (data.length > 0) {
      console.log("First item:", data[0]);
      console.log("Keys in first item:", Object.keys(data[0]));
    }
  }, [data]);

  // INTENTIONAL BUG: This effect has a missing cleanup function
  useEffect(() => {
    const timer = setTimeout(() => {
      console.log("Scroll position:", scrollTop);
    }, 100);
    
    // MISSING: return () => clearTimeout(timer);
    // This causes timers to accumulate during rapid scrolling
  }, [scrollTop]);

  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - bufferSize);
  const visibleRows = Math.ceil(containerHeight / rowHeight);
  const endIndex = Math.min(data.length, startIndex + visibleRows + bufferSize * 2);

  const visibleData = data.slice(startIndex, endIndex);

  console.log("Virtualization calc:", { startIndex, endIndex, visibleRows, visibleDataLength: visibleData.length });

  const handleScroll = (e) => {
    setScrollTop(e.target.scrollTop);
  };

  const totalHeight = data.length * rowHeight;

  // If no data, show message
  if (data.length === 0) {
    return (
      <div className="bg-white shadow-lg rounded-lg p-8 text-center">
        <p className="text-gray-500">No employee data available</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden">
      {/* Fixed Header - Outside scroll container */}
      <div className="flex font-bold bg-blue-600 text-white p-3 border-b-2 border-blue-700">
        <div className="w-1/4">Employee ID</div>
        <div className="w-1/4">Name</div>
        <div className="w-1/4">City</div>
        <div className="w-1/4">Salary</div>
      </div>

      {/* Scrollable Content */}
      <div
        style={{ 
          height: containerHeight, 
          overflowY: "auto", 
          position: "relative",
          border: "1px solid #e5e7eb",
          borderTop: "none"
        }}
        onScroll={handleScroll}
      >
        {/* Virtualized Content */}
        <div style={{ height: totalHeight, position: "relative" }}>
          {visibleData.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No visible data (check console for debugging)
            </div>
          ) : (
            visibleData.map((item, index) => {
              const actualIndex = startIndex + index;
              
              // Data is in array format: [name, position, city, id, date, salary]
              const employeeName = item[0] || "N/A";
              const position = item[1] || "N/A";
              const city = item[2] || "N/A";
              const employeeId = item[3] || actualIndex;
              const salary = item[5] || "$0";

              return (
                <div
                  key={employeeId}
                  className="flex border-b p-3 cursor-pointer hover:bg-blue-50 transition-colors bg-white"
                  style={{
                    position: "absolute",
                    top: actualIndex * rowHeight,
                    height: rowHeight,
                    width: "100%",
                    boxSizing: "border-box",
                    left: 0
                  }}
                  onClick={() => navigate(`/details/${employeeId}`)}
                >
                  <div className="w-1/4 truncate text-gray-800">{employeeId}</div>
                  <div className="w-1/4 truncate text-gray-800">{employeeName}</div>
                  <div className="w-1/4 truncate text-gray-800">{city}</div>
                  <div className="w-1/4 truncate text-gray-800">{salary}</div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="bg-gray-100 p-3 text-sm text-gray-600 border-t">
        Showing {visibleData.length} of {data.length} employees (Custom Virtualization)
      </div>
    </div>
  );
}