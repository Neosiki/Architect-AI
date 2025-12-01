import React, { useState } from 'react';

interface ComparisonViewProps {
  originalImage: string;
  generatedImage: string;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ originalImage, generatedImage }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = (e: React.MouseEvent | React.TouchEvent) => {
    // Only track if dragging or if it's a direct click to jump
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const container = e.currentTarget as HTMLDivElement;
    const rect = container.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percentage = (x / rect.width) * 100;
    setSliderPosition(percentage);
  };

  return (
    <div className="relative w-full aspect-video rounded-lg overflow-hidden border-2 border-white/20 shadow-2xl group select-none">
      {/* Background: Generated Image (Blueprint) */}
      <img 
        src={generatedImage} 
        alt="Blueprint Version" 
        className="absolute inset-0 w-full h-full object-cover"
      />
      
      {/* Foreground: Original Image, clipped */}
      <div 
        className="absolute inset-0 w-full h-full overflow-hidden"
        style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
      >
        <img 
          src={originalImage} 
          alt="Original" 
          className="absolute inset-0 w-full h-full object-cover" 
        />
        
        {/* Label for Original */}
        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur text-white text-xs font-mono px-2 py-1 rounded border border-white/20">
          ORIGINAL
        </div>
      </div>

       {/* Label for Generated */}
       <div className="absolute top-4 right-4 bg-blueprint-900/80 backdrop-blur text-white text-xs font-mono px-2 py-1 rounded border border-blueprint-500/50">
          BLUEPRINT
        </div>

      {/* Slider Handle */}
      <div 
        className="absolute inset-y-0 w-1 bg-white cursor-ew-resize z-10 hover:shadow-[0_0_10px_rgba(255,255,255,0.5)]"
        style={{ left: `${sliderPosition}%` }}
        onMouseDown={() => setIsDragging(true)}
        onTouchStart={() => setIsDragging(true)}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg text-blueprint-900">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
          </svg>
        </div>
      </div>
      
      {/* Interaction Layer */}
      <div
        className="absolute inset-0 cursor-ew-resize"
        onMouseMove={(e) => isDragging && handleDrag(e)}
        onTouchMove={(e) => isDragging && handleDrag(e)}
        onMouseUp={() => setIsDragging(false)}
        onTouchEnd={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onClick={(e) => handleDrag(e)}
      />
    </div>
  );
};