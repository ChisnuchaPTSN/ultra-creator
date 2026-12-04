import React, { useEffect, useRef, useState } from 'react';

interface FloatingLineButtonProps {
  lang?: string;
}

const LINE_OA_URL = 'https://lin.ee/oQsaWt1';

function getEdgeGap() {
  if (typeof window === 'undefined') return 28;
  return window.innerWidth <= 768 ? 20 : 28;
}

export default function FloatingLineButton({ lang = 'th' }: FloatingLineButtonProps) {
  // Chat bubble animation phase: 'typing' -> 'message' -> 'hidden' -> loop
  const [phase, setPhase] = useState<'typing' | 'message' | 'hidden'>('typing');
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef<{ x: number; y: number } | null>(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);

  const chatText =
    lang === 'en'
      ? 'Contact Line OA'
      : lang === 'zh'
      ? '联系 Line OA'
      : 'ติดต่อ Line OA';

  // Typing -> Message -> Brief pause cycle
  useEffect(() => {
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    let t3: ReturnType<typeof setTimeout>;
    let cancelled = false;

    const runCycle = () => {
      if (cancelled) return;
      setPhase('typing');

      t1 = setTimeout(() => {
        if (cancelled) return;
        setPhase('message');

        t2 = setTimeout(() => {
          if (cancelled) return;
          setPhase('hidden');

          t3 = setTimeout(() => {
            if (!cancelled) runCycle();
          }, 12000);
        }, 4800);
      }, 1600);
    };

    const initTimer = setTimeout(runCycle, 1000);

    return () => {
      cancelled = true;
      clearTimeout(initTimer);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  // Re-snap to nearest horizontal edge & clamp vertically on window resize
  useEffect(() => {
    const handleResize = () => {
      setPos((prev) => {
        if (!prev || !wrapperRef.current) return prev;
        const rect = wrapperRef.current.getBoundingClientRect();
        const gap = getEdgeGap();
        const maxX = Math.max(gap, window.innerWidth - rect.width - gap);
        const maxY = Math.max(gap, window.innerHeight - rect.height - gap);
        const centerX = prev.x + rect.width / 2;
        const snappedX = centerX < window.innerWidth / 2 ? gap : maxX;
        const next = {
          x: snappedX,
          y: Math.min(Math.max(gap, prev.y), maxY),
        };
        posRef.current = next;
        return next;
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Global pointer listeners while dragging + magnetic edge snap on release
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds.active || !wrapperRef.current) return;

      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      if (!ds.moved && Math.hypot(dx, dy) > 6) {
        ds.moved = true;
        suppressClickRef.current = true;
        setIsDragging(true);
      }

      if (ds.moved) {
        const rect = wrapperRef.current.getBoundingClientRect();
        const gap = getEdgeGap();
        const maxX = Math.max(gap, window.innerWidth - rect.width - gap);
        const maxY = Math.max(gap, window.innerHeight - rect.height - gap);
        const next = {
          x: Math.min(Math.max(gap, ds.origX + dx), maxX),
          y: Math.min(Math.max(gap, ds.origY + dy), maxY),
        };
        posRef.current = next;
        setPos(next);
      }
    };

    const handlePointerUp = () => {
      const ds = dragStateRef.current;
      if (!ds.active) return;
      ds.active = false;
      setIsDragging(false);

      if (ds.moved && wrapperRef.current) {
        const rect = wrapperRef.current.getBoundingClientRect();
        const gap = getEdgeGap();
        const current = posRef.current || { x: rect.left, y: rect.top };
        const maxX = Math.max(gap, window.innerWidth - rect.width - gap);
        const maxY = Math.max(gap, window.innerHeight - rect.height - gap);

        // Magnetic pull to the nearest edge (left or right, or top/bottom if very close)
        const distLeft = current.x;
        const distRight = window.innerWidth - (current.x + rect.width);
        const snappedX = distLeft <= distRight ? gap : maxX;
        const snappedY = Math.min(Math.max(gap, current.y), maxY);

        const next = { x: snappedX, y: snappedY };
        posRef.current = next;
        setPos(next);
      }

      setTimeout(() => {
        suppressClickRef.current = false;
      }, 80);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const initial = { x: rect.left, y: rect.top };
    posRef.current = initial;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
      moved: false,
    };
    suppressClickRef.current = false;
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  const alignLeft = pos ? pos.x < (typeof window !== 'undefined' ? window.innerWidth / 2 : 500) : false;
  const flipBelow = pos ? pos.y < 105 : false;

  const customStyle: React.CSSProperties = pos
    ? {
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        right: 'auto',
        bottom: 'auto',
      }
    : {};

  return (
    <div
      ref={wrapperRef}
      className={`floating-line-wrap ${isDragging ? 'is-dragging' : 'is-magnetic'} ${alignLeft ? 'align-left' : 'align-right'} ${flipBelow ? 'flip-below' : ''}`}
      style={customStyle}
      onPointerDown={handlePointerDown}
    >
      {/* Animated Floating Chat Speech Bubble */}
      <a
        href={LINE_OA_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        onDragStart={(e) => e.preventDefault()}
        className={`floating-chat-bubble ${phase !== 'hidden' && !isDragging ? 'is-visible' : ''} ${phase === 'typing' ? 'is-typing' : 'is-message'}`}
        aria-label={chatText}
      >
        {phase === 'typing' ? (
          <span className="chat-typing-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        ) : (
          <span className="chat-bubble-label">{chatText}</span>
        )}
        <span className="chat-bubble-tail" aria-hidden="true" />
      </a>

      {/* Circular LINE OA Button */}
      <a
        href={LINE_OA_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        onDragStart={(e) => e.preventDefault()}
        className="floating-line-circle"
        aria-label={chatText}
        title={chatText}
      >
        <span className="floating-line-ping" aria-hidden="true" />
        <svg viewBox="0 0 24 24" fill="currentColor" width="34" height="34" className="floating-line-svg" aria-hidden="true">
          <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
        </svg>
      </a>
    </div>
  );
}
