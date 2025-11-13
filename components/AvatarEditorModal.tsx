import React, { useRef, useState, useEffect, useCallback } from 'react';

interface AvatarEditorModalProps {
  imageSrc: string;
  onSave: (croppedImage: string) => void;
  onClose: () => void;
}

const AvatarEditorModal: React.FC<AvatarEditorModalProps> = ({ imageSrc, onSave, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLImageElement>(new Image());

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const image = imageRef.current;
    if (!canvas || !ctx || !image.src) return;

    const canvasSize = 300;
    canvas.width = canvasSize;
    canvas.height = canvasSize;

    // Clear canvas
    ctx.fillStyle = '#f1f5f9'; // bg-slate-100
    ctx.fillRect(0, 0, canvasSize, canvasSize);

    // Calculate image dimensions and position
    const scaledWidth = image.width * scale;
    const scaledHeight = image.height * scale;
    
    // Clamp offset to keep image within bounds
    const minX = canvasSize - scaledWidth;
    const minY = canvasSize - scaledHeight;
    const clampedX = Math.max(minX, Math.min(0, offset.x));
    const clampedY = Math.max(minY, Math.min(0, offset.y));
    setOffset({ x: clampedX, y: clampedY });
    
    ctx.drawImage(image, clampedX, clampedY, scaledWidth, scaledHeight);

    // Draw circular overlay
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    ctx.arc(canvasSize / 2, canvasSize / 2, canvasSize / 2, 0, 2 * Math.PI);
    ctx.fill();

    // Draw circular border
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 4;
    ctx.stroke();

  }, [scale, offset]);

  useEffect(() => {
    const image = imageRef.current;
    image.crossOrigin = 'anonymous';
    image.src = imageSrc;
    image.onload = () => {
        // Set initial scale to fit the image
        const canvasSize = 300;
        const scaleX = canvasSize / image.width;
        const scaleY = canvasSize / image.height;
        const initialScale = Math.max(scaleX, scaleY);
        setScale(initialScale);
        
        // Center the image
        const initialX = (canvasSize - image.width * initialScale) / 2;
        const initialY = (canvasSize - image.height * initialScale) / 2;
        setOffset({ x: initialX, y: initialY });
    };
  }, [imageSrc]);

  useEffect(() => {
    draw();
  }, [draw]);


  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      setOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const scaleAmount = -e.deltaY * 0.001;
    setScale(prev => Math.max(0.1, prev + scaleAmount));
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      onSave(canvas.toDataURL('image/png'));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Edit Avatar</h2>
          <canvas
            ref={canvasRef}
            className="w-[300px] h-[300px] rounded-full mx-auto cursor-grab active:cursor-grabbing"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
          />
          <div className="my-4">
            <label htmlFor="zoom" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Zoom
            </label>
            <input
              id="zoom"
              type="range"
              min="0.1"
              max="3"
              step="0.01"
              value={scale}
              onChange={(e) => setScale(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-600 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 text-sm font-medium text-white bg-violet-600 rounded-lg shadow-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500"
            >
              Save Avatar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvatarEditorModal;
