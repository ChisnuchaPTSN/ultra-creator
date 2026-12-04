import React, { useEffect, useState, useRef } from 'react';

const base = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/').replace(/\/$/, '');
const asset = (p: string) => {
  if (!p) return '';
  if (p.startsWith('http://') || p.startsWith('https://') || p.startsWith('data:')) return p;
  if (base && p.startsWith(base)) return p;
  return `${base}${p.startsWith('/') ? p : '/' + p}`;
};

interface PreloaderProps {
  onComplete?: () => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const progressRef = useRef(0);

  useEffect(() => {
    let isMounted = true;
    let targetProgress = 0;
    const startTime = performance.now();
    const MIN_DURATION = 650;

    // 1. Task: Fonts ready
    const fontPromise = (document as any).fonts ? (document as any).fonts.ready : Promise.resolve();

    // 2. Task: Preload critical logo image
    const logoPromise = new Promise<void>((resolve) => {
      const img = new Image();
      img.src = asset('/brand/uc-logo-white.png');
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });

    // 3. Task: Preload intro poster image (fast first paint even on slow networks)
    const posterPromise = new Promise<void>((resolve) => {
      const img = new Image();
      img.src = 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/130837c4-0244-4f37-9c61-8d801d93fd29.jpg';
      img.onload = () => resolve();
      img.onerror = () => resolve();
      setTimeout(() => resolve(), 1500);
    });

    fontPromise.then(() => {
      if (isMounted) targetProgress = Math.max(targetProgress, 40);
    });

    logoPromise.then(() => {
      if (isMounted) targetProgress = Math.max(targetProgress, 70);
    });

    posterPromise.then(() => {
      if (isMounted) targetProgress = Math.max(targetProgress, 96);
    });

    const interval = setInterval(() => {
      if (!isMounted) return;
      const elapsed = performance.now() - startTime;
      const timeRatio = Math.min(1, elapsed / MIN_DURATION);
      const currentTarget = Math.max(targetProgress, Math.floor(timeRatio * 92));

      if (progressRef.current < currentTarget) {
        progressRef.current = Math.min(
          currentTarget,
          progressRef.current + Math.ceil((currentTarget - progressRef.current) * 0.2) + 1
        );
        setProgress(progressRef.current);
      }

      if (elapsed >= MIN_DURATION && progressRef.current >= 90) {
        progressRef.current = 100;
        setProgress(100);
        clearInterval(interval);

        setTimeout(() => {
          if (!isMounted) return;
          setIsFading(true);
          if (onComplete) onComplete();

          setTimeout(() => {
            if (isMounted) setIsDone(true);
          }, 800);
        }, 180);
      }
    }, 24);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [onComplete]);

  if (isDone) return null;

  const size = 112;
  const strokeWidth = 2;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress / 100);

  return (
    <div
      className="preloader-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        background: '#070109',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: isFading ? 0 : 1,
        transform: isFading ? 'scale(1.04)' : 'scale(1)',
        pointerEvents: isFading ? 'none' : 'auto',
        transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        overflow: 'hidden',
        userSelect: 'none',
      }}
      aria-label="Loading Ultra Creator"
      role="status"
    >
      {/* Ambient radial glow */}
      <div
        style={{
          position: 'absolute',
          width: '420px',
          height: '420px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(192, 132, 252, 0.2) 0%, rgba(130, 24, 180, 0.08) 45%, transparent 70%)',
          pointerEvents: 'none',
          animation: 'preloader-pulse 2.8s ease-in-out infinite alternate',
        }}
      />

      {/* Minimal Ring + Brand Icon Only (No Text) */}
      <div
        style={{
          position: 'relative',
          width: `${size}px`,
          height: `${size}px`,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {/* SVG Progress Ring */}
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{
            position: 'absolute',
            inset: 0,
            transform: 'rotate(-90deg)',
            filter: 'drop-shadow(0 0 10px rgba(232, 121, 249, 0.45))',
          }}
        >
          <defs>
            <linearGradient id="preloader-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9333ea" />
              <stop offset="55%" stopColor="#e879f9" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(240, 215, 255, 0.1)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#preloader-ring-grad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.12s ease-out' }}
          />
        </svg>

        {/* Subtle Inner Spinning Orbit Ring */}
        <div
          style={{
            position: 'absolute',
            inset: '8px',
            borderRadius: '50%',
            border: '1px solid transparent',
            borderTopColor: 'rgba(232, 121, 249, 0.65)',
            borderRightColor: 'rgba(192, 132, 252, 0.18)',
            animation: 'preloader-spin 1.8s linear infinite',
          }}
        />

        {/* Brand Icon */}
        <img
          src={asset('/brand/uc-logo-white.png')}
          alt="Ultra Creator"
          style={{
            width: '50px',
            height: '50px',
            objectFit: 'contain',
            filter: 'drop-shadow(0 0 22px rgba(232, 121, 249, 0.65))',
            animation: 'preloader-icon-breathe 2.4s ease-in-out infinite alternate',
          }}
        />
      </div>

      <style>{`
        @keyframes preloader-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes preloader-pulse {
          0% { transform: scale(0.92); opacity: 0.55; }
          100% { transform: scale(1.08); opacity: 1; }
        }
        @keyframes preloader-icon-breathe {
          0% { transform: scale(0.96); opacity: 0.88; }
          100% { transform: scale(1.03); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
