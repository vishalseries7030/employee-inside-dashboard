import { useRef, useEffect } from "react";

export default function CameraCapture() {
  const videoRef = useRef();

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        videoRef.current.srcObject = stream;
      });
  }, []);

  return (
    <div>
      <video ref={videoRef} autoPlay width="300" />
    </div>
  );
}