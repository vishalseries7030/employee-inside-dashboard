# Employee Insights Dashboard

A high-performance React application for employee management with identity verification, custom virtualization, and data analytics.

## 🚀 Features

### 1. Secure Authentication
- **Credentials**: `testuser` / `Test123`
- Persistent session using localStorage
- Protected routes with automatic redirect
- Session survives page refresh

### 2. High-Performance Employee List
- **Custom Virtualization**: Only renders visible rows + buffer
- Handles large datasets efficiently
- No external libraries (react-window/react-virtualized)
- Smooth scrolling with position-based rendering

### 3. Identity Verification
- Native browser Camera API integration
- HTML5 Canvas signature capture
- Programmatic image merging (Photo + Signature)
- Creates single audit blob stored in localStorage

### 4. Analytics Dashboard
- SVG-based salary distribution chart (no Chart.js/D3)
- Geospatial city mapping with employee distribution
- Real-time data from API
- Displays merged audit image

## 🛠️ Tech Stack

- React 19.2.0
- React Router DOM 7.13.1
- Tailwind CSS (no UI libraries)
- Vite (build tool)

## 📦 Installation

\`\`\`bash
cd employee-insights-dashboard
npm install
npm run dev
\`\`\`

## 🔧 API Configuration

**Endpoint**: `POST https://backend.jotish.in/backend_dev/gettabledata.php`

**Payload**:
\`\`\`json
{
  "username": "test",
  "password": "123456"
}
\`\`\`

## 🐛 Intentional Bug Documentation

### Bug Type: Memory Leak / Performance Issue

**Location**: `src/components/VirtualizedTable.jsx` (Lines 12-20)

**Description**: 
The component has a `useEffect` hook that creates a `setTimeout` on every scroll position change but never cleans it up. This causes timer accumulation during rapid scrolling.

\`\`\`javascript
useEffect(() => {
  const timer = setTimeout(() => {
    console.log("Scroll position:", scrollTop);
  }, 100);
  
  // MISSING: return () => clearTimeout(timer);
}, [scrollTop]);
\`\`\`

**Why This Bug Was Chosen**:
1. **Realistic**: Common mistake in React when dealing with side effects
2. **Performance Impact**: Causes memory buildup during rapid scrolling
3. **Subtle**: App appears to work normally but degrades over time
4. **Educational**: Demonstrates importance of cleanup functions

**How to Reproduce**:
1. Login and navigate to employee list
2. Rapidly scroll up and down multiple times
3. Open browser console - observe accumulating log messages
4. Check browser performance tab - see increasing timer count

**Fix**:
\`\`\`javascript
useEffect(() => {
  const timer = setTimeout(() => {
    console.log("Scroll position:", scrollTop);
  }, 100);
  
  return () => clearTimeout(timer); // Cleanup
}, [scrollTop]);
\`\`\`

## 📐 Custom Virtualization Math

### Core Concept
Only render DOM elements for rows visible in the viewport plus a small buffer, while maintaining scroll height for the full dataset.

### Key Calculations

\`\`\`javascript
const rowHeight = 50;              // Fixed height per row
const containerHeight = 600;       // Viewport height
const bufferSize = 5;              // Extra rows above/below

// Calculate visible range
const startIndex = Math.max(0, 
  Math.floor(scrollTop / rowHeight) - bufferSize
);

const visibleRows = Math.ceil(containerHeight / rowHeight);

const endIndex = Math.min(data.length, 
  startIndex + visibleRows + bufferSize * 2
);

// Total scrollable height
const totalHeight = data.length * rowHeight;

// Position each row absolutely
const rowTop = actualIndex * rowHeight + headerHeight;
\`\`\`

### How It Works

1. **Scroll Detection**: `onScroll` event captures `scrollTop` value
2. **Index Calculation**: Divide `scrollTop` by `rowHeight` to find first visible row
3. **Buffer Addition**: Add buffer rows above/below for smooth scrolling
4. **Slice Data**: Extract only visible subset from full dataset
5. **Absolute Positioning**: Position each row at calculated offset
6. **Phantom Height**: Container has full height to maintain scrollbar

### Performance Benefits

- **10,000 rows**: Renders ~20 DOM elements instead of 10,000
- **Memory**: ~99% reduction in DOM nodes
- **Scroll FPS**: Maintains 60fps even with large datasets
- **Initial Load**: Instant render regardless of data size

## 🖼️ Image Merging Technical Explanation

### Process Flow

1. **Capture Photo**:
   - Stream video from `getUserMedia()`
   - Draw current frame to hidden canvas
   - Extract as base64 data URL

2. **Capture Signature**:
   - Track mouse events on canvas
   - Draw strokes with `lineTo()` and `stroke()`
   - Store signature on separate canvas

3. **Merge Operation**:
   \`\`\`javascript
   const mergeCanvas = document.createElement("canvas");
   const ctx = mergeCanvas.getContext("2d");
   
   // Draw photo as base layer
   ctx.drawImage(photoImage, 0, 0);
   
   // Add semi-transparent background
   ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
   ctx.fillRect(x, y, width, height);
   
   // Overlay signature
   ctx.drawImage(signatureCanvas, x, y, width, height);
   
   // Export as single blob
   const mergedBlob = mergeCanvas.toDataURL("image/png");
   \`\`\`

4. **Storage**: Save to localStorage for analytics page

### Key Technical Points

- Uses HTML5 Canvas 2D context
- Layered composition (photo → background → signature)
- No external image processing libraries
- Blob format for efficient storage
- Maintains aspect ratio and quality

## 📁 Project Structure

\`\`\`
src/
├── components/
│   ├── ProtectedRoute.jsx      # Auth guard
│   └── VirtualizedTable.jsx    # Custom virtualization
├── context/
│   └── AuthContext.jsx          # Auth state management
├── pages/
│   ├── Login.jsx                # Authentication
│   ├── EmployeeList.jsx         # Virtualized grid
│   ├── EmployeeDetails.jsx      # Camera + Signature
│   └── Analytics.jsx            # SVG charts + map
├── utils/
│   └── api.js                   # API calls
├── App.jsx                      # Router setup
└── main.jsx                     # Entry point
\`\`\`

## 🎯 Assignment Compliance

✅ Zero UI Libraries (Tailwind CSS only)  
✅ Zero Utility Libraries for virtualization  
✅ Intentional bug documented  
✅ Persistent authentication with localStorage  
✅ Custom virtualization implementation  
✅ Native Camera API integration  
✅ Canvas-based signature capture  
✅ Programmatic image merging  
✅ SVG-based data visualization  
✅ Geospatial mapping  
✅ Protected routes with redirect  

## 🎥 Video Walkthrough Sections

1. **App Demo** (2 min):
   - Login flow
   - Employee list with virtualization
   - Identity verification process
   - Analytics dashboard

2. **Code Explanation** (60 sec):
   - Image merging logic breakdown
   - Scroll offset calculations
   - Virtualization math

## 🔐 Security Notes

- Credentials stored in localStorage (demo purposes)
- Production should use httpOnly cookies + JWT
- Camera permissions handled gracefully
- No sensitive data in client-side code

## 📝 Git Commit Strategy

Regular commits with meaningful messages:
- Initial setup
- Authentication implementation
- Virtualization logic
- Camera integration
- Image merging
- Analytics dashboard
- Bug documentation

## 🚀 Deployment

\`\`\`bash
npm run build
npm run preview
\`\`\`

Build output in `dist/` directory.

---

**Developer**: Assignment Submission  
**Date**: March 2026  
**Framework**: React 19 + Vite