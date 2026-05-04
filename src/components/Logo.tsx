import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

export default function Logo({ className = '', size = 'md', showText = true }: LogoProps) {
  const sizes = {
    sm: 'h-6',
    md: 'h-10',
    lg: 'h-16',
    xl: 'h-24'
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg 
        viewBox="0 0 100 100" 
        className={sizes[size]} 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Abstract "A" + Neurodiversity Path */}
        <path 
          d="M30 80L50 20L70 80" 
          stroke="currentColor" 
          className="text-rojo"
          strokeWidth="12" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
        <path 
          d="M40 60H60" 
          stroke="currentColor" 
          className="text-blue-500"
          strokeWidth="12" 
          strokeLinecap="round" 
        />
        {/* Dynamic Spark / Idea */}
        <circle cx="85" cy="15" r="8" fill="currentColor" className="text-yellow-400" />
        <circle cx="15" cy="85" r="6" fill="currentColor" className="text-purple-400" />
        <circle cx="80" cy="80" r="5" fill="currentColor" className="text-green-400" />
      </svg>
      {showText && (
        <span className={`font-fredoka tracking-tighter text-slate-900 ${
          size === 'sm' ? 'text-lg' : 
          size === 'md' ? 'text-2xl' : 
          size === 'lg' ? 'text-4xl' : 'text-5xl'
        }`}>
          ACELERADOS
        </span>
      )}
    </div>
  );
}
