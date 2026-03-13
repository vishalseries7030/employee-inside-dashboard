import { useState, useRef, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const videoRef = useRef(null);
  const photoCanvasRef = useRef(null);
  const signatureCanvasRef = useRef(null);
  const streamRef = useRef(null);
  
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [mergedImage, setMergedImage] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraActive(true);
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      alert("Camera access is required for identity verification");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setCameraActive(false);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const capturePhoto = () => {
    const canvas = photoCanvasRef.current;
    const video = videoRef.current;
    
    if (canvas && video) {
      const ctx = canvas.getContext("2d");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);
      
      const photoDataUrl = canvas.toDataURL("image/png");
      setCapturedPhoto(photoDataUrl);
      stopCamera();
    }
  };

  const startDrawing = (e) => {
    setIsDrawing(true);
    const canvas = signatureCanvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    
    const canvas = signatureCanvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#000";
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = signatureCanvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const mergePhotoAndSignature = () => {
    if (!capturedPhoto) {
      alert("Please capture a photo first");
      return;
    }

    const photoCanvas = photoCanvasRef.current;
    const signatureCanvas = signatureCanvasRef.current;
    
    const mergeCanvas = document.createElement("canvas");
    mergeCanvas.width = photoCanvas.width;
    mergeCanvas.height = photoCanvas.height;
    const ctx = mergeCanvas.getContext("2d");
    
    // Draw photo
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0);
      
      // Draw signature overlay at bottom
      const sigWidth = 300;
      const sigHeight = 100;
      const x = (mergeCanvas.width - sigWidth) / 2;
      const y = mergeCanvas.height - sigHeight - 20;
      
      // Semi-transparent white background for signature
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.fillRect(x, y, sigWidth, sigHeight);
      
      // Draw signature
      ctx.drawImage(signatureCanvas, x, y, sigWidth, sigHeight);
      
      const mergedDataUrl = mergeCanvas.toDataURL("image/png");
      setMergedImage(mergedDataUrl);
      
      // Store in localStorage for analytics page
      localStorage.setItem("auditImage", mergedDataUrl);
    };
    img.src = capturedPhoto;
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Employee Identity Verification</h2>
        <button
          onClick={() => navigate("/list")}
          className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
        >
          Back to List
        </button>
      </div>

      <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
        <p className="text-lg mb-4">Employee ID: <span className="font-bold">{id}</span></p>
      </div>

      {/* Camera Section */}
      {!capturedPhoto && (
        <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
          <h3 className="text-xl font-bold mb-4">Step 1: Capture Photo</h3>
          <div className="flex flex-col items-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="border-4 border-blue-500 rounded-lg mb-4"
              style={{ width: "640px", height: "480px" }}
            />
            <button
              onClick={capturePhoto}
              disabled={!cameraActive}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg disabled:bg-gray-400"
            >
              Capture Photo
            </button>
          </div>
        </div>
      )}

      {/* Hidden canvas for photo capture */}
      <canvas ref={photoCanvasRef} style={{ display: "none" }} />

      {/* Signature Section */}
      {capturedPhoto && !mergedImage && (
        <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
          <h3 className="text-xl font-bold mb-4">Step 2: Sign Below</h3>
          <div className="flex flex-col items-center">
            <canvas
              ref={signatureCanvasRef}
              width={640}
              height={200}
              className="border-4 border-green-500 rounded-lg mb-4 cursor-crosshair"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
            />
            <div className="space-x-4">
              <button
                onClick={clearSignature}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded"
              >
                Clear Signature
              </button>
              <button
                onClick={mergePhotoAndSignature}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg"
              >
                Merge Photo & Signature
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Merged Result */}
      {mergedImage && (
        <div className="bg-white shadow-lg rounded-lg p-6">
          <h3 className="text-xl font-bold mb-4">✓ Audit Image Created</h3>
          <div className="flex flex-col items-center">
            <img
              src={mergedImage}
              alt="Merged audit"
              className="border-4 border-purple-500 rounded-lg mb-4"
              style={{ maxWidth: "640px" }}
            />
            <button
              onClick={() => navigate("/analytics")}
              className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-lg"
            >
              View Analytics Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}