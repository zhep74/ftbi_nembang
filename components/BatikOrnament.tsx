import React from 'react';

// Mega Mendung style cloud vector
export const BatikCloud: React.FC<{ className?: string }> = ({ className = "w-24 h-12 text-amber-500" }) => (
  <svg viewBox="0 0 100 50" fill="currentColor" className={className}>
    <path d="M10,35 C15,30 25,30 30,35 C35,25 50,25 55,35 C60,20 80,20 85,35 C90,30 95,35 95,40 C95,45 80,45 50,45 C20,45 5,45 5,40 C5,35 8,35 10,35 Z" />
    <path d="M20,25 C25,20 32,20 37,25 C41,18 52,18 56,25 C60,15 75,15 80,25 C84,22 88,25 88,28 C88,32 75,32 50,32 C25,32 12,32 12,28 C12,25 16,25 20,25 Z" opacity="0.7" />
    <path d="M30,15 C33,12 38,12 41,15 C44,10 52,10 55,15 C58,8 68,8 71,15 C74,13 77,15 77,17 C77,20 65,20 50,20 C35,20 23,20 23,17 C23,15 26,15 30,15 Z" opacity="0.4" />
  </svg>
);

// Traditional Sundanese geometric border/divider pattern
export const BatikBorder: React.FC<{ className?: string }> = ({ className = "w-full h-4 text-amber-500" }) => (
  <div className={`overflow-hidden select-none ${className}`}>
    <svg viewBox="0 0 400 20" fill="currentColor" className="w-full h-full" preserveAspectRatio="none">
      <pattern id="batik-pattern" width="40" height="20" patternUnits="userSpaceOnUse">
        {/* Repeating Sundanese Diamond & Leaf Motif */}
        <polygon points="20,0 40,10 20,20 0,10" className="fill-amber-500" opacity="0.2" />
        <circle cx="20" cy="10" r="4" className="fill-blue-900" />
        <circle cx="20" cy="10" r="2" className="fill-amber-500" />
        
        <path d="M0,10 Q10,0 20,10 T40,10" fill="none" stroke="currentColor" strokeWidth="1" className="text-amber-500/60" />
        <path d="M0,10 Q10,20 20,10 T40,10" fill="none" stroke="currentColor" strokeWidth="1" className="text-amber-500/60" />
        
        <circle cx="0" cy="10" r="1.5" className="fill-amber-500" />
        <circle cx="40" cy="10" r="1.5" className="fill-amber-500" />
      </pattern>
      <rect width="100%" height="20" fill="url(#batik-pattern)" />
    </svg>
  </div>
);

// High-end Corner frame element for Piagam (Certificates)
export const BatikCorner: React.FC<{ className?: string; position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' }> = ({ className = "w-16 h-16 text-amber-500", position }) => {
  const getRotationClass = () => {
    switch (position) {
      case 'top-right': return 'rotate-90';
      case 'bottom-right': return 'rotate-180';
      case 'bottom-left': return 'rotate-270';
      default: return '';
    }
  };

  return (
    <svg viewBox="0 0 100 100" fill="currentColor" className={`${className} ${getRotationClass()}`}>
      {/* Ornate corner leaf and cloud */}
      <path d="M0,0 L100,0 L100,10 L30,10 C20,10 10,20 10,30 L10,100 L0,100 Z" />
      <path d="M20,20 L80,20 L80,26 L36,26 C30,26 26,30 26,36 L26,80 L20,80 Z" opacity="0.7" />
      <circle cx="15" cy="15" r="4" />
      <path d="M35,35 Q45,25 60,35 T85,35" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.8" />
      <circle cx="50" cy="35" r="2" />
    </svg>
  );
};
