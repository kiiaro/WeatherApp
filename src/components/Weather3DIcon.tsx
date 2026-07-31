import React from 'react';

interface Props {
  type: 'thunder' | 'sun' | 'sunCloud' | 'moonCloud' | 'rain' | 'snow' | 'wind';
  className?: string;
  size?: number;
}

export const Weather3DIcon: React.FC<Props> = ({ type, className = '', size = 120 }) => {
  // Render high quality vector graphics resembling 3D glossy weather illustrations
  if (type === 'thunder') {
    return (
      <div style={{ width: size, height: size }} className={`relative flex items-center justify-center filter drop-shadow-2xl ${className}`}>
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <defs>
            {/* Dark Cloud Gradient */}
            <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7B88A0" />
              <stop offset="50%" stopColor="#4A566E" />
              <stop offset="100%" stopColor="#2E3748" />
            </linearGradient>
            
            {/* Second Cloud Gradient */}
            <linearGradient id="cloudBackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>

            {/* Lightning Gold Gradient */}
            <linearGradient id="lightningGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE066" />
              <stop offset="50%" stopColor="#FFC800" />
              <stop offset="100%" stopColor="#E6B800" />
            </linearGradient>

            {/* Raindrop Blue Gradient */}
            <linearGradient id="rainGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
            
            <filter id="shadowGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#000000" floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Background White/Grey Cloud */}
          <path
            d="M50,95 C40,95 30,85 30,72 C30,59 40,50 52,50 C57,36 71,28 86,30 C100,22 118,26 128,38 C138,36 148,44 150,54 C160,56 168,66 168,78 C168,90 158,98 146,98 Z"
            fill="url(#cloudBackGrad)"
            opacity="0.9"
            filter="url(#shadowGlow)"
          />

          {/* Front Dark Storm Cloud */}
          <path
            d="M60,125 C45,125 35,112 35,96 C35,82 46,70 60,70 C66,54 82,44 100,46 C116,36 138,40 148,56 C160,56 172,66 172,80 C172,96 160,108 145,108 C145,125 130,125 120,125 Z"
            fill="url(#cloudGrad)"
            filter="url(#shadowGlow)"
          />

          {/* Raindrops */}
          <g fill="url(#rainGrad)">
            <path d="M52 135 Q48 145 48 150 A5 5 0 0 0 58 150 Q58 145 52 135" />
            <path d="M72 145 Q68 155 68 160 A5 5 0 0 0 78 160 Q78 155 72 145" opacity="0.8" />
            <path d="M60 162 Q56 172 56 177 A5 5 0 0 0 66 177 Q66 172 60 162" />
            <path d="M82 130 Q78 140 78 145 A5 5 0 0 0 88 145 Q88 140 82 130" opacity="0.9" />
            <path d="M98 142 Q94 152 94 157 A5 5 0 0 0 104 157 Q104 152 98 142" opacity="0.8" />
          </g>

          {/* 3D Yellow Lightning Bolt */}
          <path
            d="M125 90 L88 140 L115 140 L92 185 L150 128 L122 128 Z"
            fill="url(#lightningGrad)"
            filter="url(#shadowGlow)"
          />
        </svg>
      </div>
    );
  }

  if (type === 'sun') {
    return (
      <div style={{ width: size, height: size }} className={`relative flex items-center justify-center filter drop-shadow-xl ${className}`}>
        <svg viewBox="0 0 200 200" className="w-full h-full animate-spin-slow">
          <defs>
            <radialGradient id="sunSphere" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFF176" />
              <stop offset="50%" stopColor="#FBC02D" />
              <stop offset="100%" stopColor="#F57F17" />
            </radialGradient>
            <linearGradient id="rayGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE082" />
              <stop offset="100%" stopColor="#FFB300" />
            </linearGradient>
          </defs>

          {/* Sun Rays */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, idx) => (
            <rect
              key={idx}
              x="93"
              y="20"
              width="14"
              height="28"
              rx="7"
              fill="url(#rayGrad)"
              transform={`rotate(${angle} 100 100)`}
            />
          ))}

          {/* Main Glossy Sun Body */}
          <circle cx="100" cy="100" r="52" fill="url(#sunSphere)" />
        </svg>
      </div>
    );
  }

  if (type === 'sunCloud') {
    return (
      <div style={{ width: size, height: size }} className={`relative flex items-center justify-center filter drop-shadow-xl ${className}`}>
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <defs>
            <radialGradient id="sunGradSmall" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFE082" />
              <stop offset="100%" stopColor="#FF8F00" />
            </radialGradient>
            <linearGradient id="cloudWhite" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>

          {/* Sun in background */}
          <circle cx="75" cy="75" r="38" fill="url(#sunGradSmall)" />

          {/* White Glossy Cloud in foreground */}
          <path
            d="M60,140 C45,140 35,128 35,112 C35,98 46,86 60,86 C66,70 82,60 100,62 C116,52 138,56 148,72 C160,72 172,82 172,96 C172,112 160,124 145,124 Z"
            fill="url(#cloudWhite)"
          />
        </svg>
      </div>
    );
  }

  if (type === 'moonCloud') {
    return (
      <div style={{ width: size, height: size }} className={`relative flex items-center justify-center filter drop-shadow-xl ${className}`}>
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <defs>
            <radialGradient id="moonGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFF59D" />
              <stop offset="100%" stopColor="#FBC02D" />
            </radialGradient>
            <linearGradient id="nightCloud" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EDF2F7" />
              <stop offset="100%" stopColor="#A0AEC0" />
            </linearGradient>
          </defs>

          {/* Crescent Moon */}
          <path
            d="M120 40 C95 40 75 60 75 85 C75 110 95 130 120 130 C105 120 98 95 105 75 C110 60 120 50 135 45 C130 42 125 40 120 40 Z"
            fill="url(#moonGrad)"
          />

          {/* Stars */}
          <polygon points="60,45 63,52 70,53 65,58 66,65 60,61 54,65 55,58 50,53 57,52" fill="#FFE082" />
          <polygon points="140,30 142,35 147,36 143,40 144,45 140,42 136,45 137,40 133,36 138,35" fill="#FFE082" transform="scale(0.8)" />

          {/* Cloud */}
          <path
            d="M50,140 C38,140 28,128 28,114 C28,100 38,90 50,90 C56,76 70,68 86,70 C100,60 118,64 128,78 C138,78 148,86 148,98 C148,112 138,122 125,122 Z"
            fill="url(#nightCloud)"
          />
        </svg>
      </div>
    );
  }

  // Fallback / default rain
  return (
    <div style={{ width: size, height: size }} className={`relative flex items-center justify-center filter drop-shadow-xl ${className}`}>
      <svg viewBox="0 0 200 200" className="w-full h-full">
        <defs>
          <linearGradient id="cloudRainGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="dropGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>

        <path
          d="M50,110 C35,110 25,98 25,82 C25,68 36,56 50,56 C56,40 72,30 90,32 C106,22 128,26 138,42 C150,42 162,52 162,66 C162,82 150,94 135,94 Z"
          fill="url(#cloudRainGrad)"
        />

        <g fill="url(#dropGrad)">
          <path d="M60 120 Q56 132 56 138 A6 6 0 0 0 68 138 Q68 132 60 120" />
          <path d="M90 125 Q86 137 86 143 A6 6 0 0 0 98 143 Q98 137 90 125" />
          <path d="M120 120 Q116 132 116 138 A6 6 0 0 0 128 138 Q128 132 120 120" />
        </g>
      </svg>
    </div>
  );
};
