import { useRef, useState } from "react";

export default function SignatureCanvas() {
  const canvasRef = useRef();
  const [isDrawing, setIsDrawing] = useState(false);

  const startDraw = (e) => {
    setIsDrawing(true);
    const ctx = canvasRef.current.getContext("2d");
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const stopDraw = () => {
    setIsDrawing(false);
  };

  const draw = (e) => {
    if (!isDrawing) return;

    const ctx = canvasRef.current.getContext("2d");
    const rect = canvasRef.current.getBoundingClientRect();

    ctx.lineWidth = 2;
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  return (
    <canvas
      ref={canvasRef}
      width="300"
      height="150"
      className="border"
      onMouseDown={startDraw}
      onMouseUp={stopDraw}
      onMouseMove={draw}
      onMouseLeave={stopDraw}
    />
  );
}