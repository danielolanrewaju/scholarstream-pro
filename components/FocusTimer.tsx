
import React, { useState, useEffect, useRef } from 'react';

const playZenChime = () => {
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
  masterGain.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + 0.1);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 3.0);
  masterGain.connect(audioCtx.destination);

  // Harmonious stack
  [440, 554.37, 659.25].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.connect(masterGain);
    osc.start();
    osc.stop(audioCtx.currentTime + 3.0);
  });
};

const FocusTimer: React.FC = () => {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive && (minutes > 0 || seconds > 0)) {
      timerRef.current = window.setInterval(() => {
        if (seconds > 0) {
          setSeconds(s => s - 1);
        } else if (minutes > 0) {
          setMinutes(m => m - 1);
          setSeconds(59);
        }
      }, 1000);
    } else if (minutes === 0 && seconds === 0 && isActive) {
      setIsActive(false);
      playZenChime();
    }

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isActive, minutes, seconds]);

  const toggle = () => {
    if (!isActive) playZenChime();
    setIsActive(!isActive);
  };

  const reset = (m: number) => {
    setIsActive(false);
    setMinutes(m);
    setSeconds(0);
    setTotalSeconds(m * 60);
  };

  const currentTotal = minutes * 60 + seconds;
  const progress = totalSeconds > 0 ? (currentTotal / totalSeconds) * 100 : 0;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col items-center space-y-8 animate-slide-up">
      {/* Timer Display */}
      <div className="relative flex items-center justify-center">
        <svg className="w-56 h-56 transform -rotate-90">
          <circle
            cx="112"
            cy="112"
            r={radius}
            stroke="currentColor"
            strokeWidth="4"
            fill="transparent"
            className="text-white/10"
          />
          <circle
            cx="112"
            cy="112"
            r={radius}
            stroke="currentColor"
            strokeWidth="4"
            fill="transparent"
            strokeDasharray={circumference}
            style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s linear' }}
            className="text-white/60"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-5xl font-black text-white font-mono tracking-tighter">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
          <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mt-2">
            {isActive ? 'Session in Progress' : 'Resting'}
          </p>
        </div>
      </div>

      {/* Preset Controls */}
      <div className="flex gap-3">
        {[25, 45, 60].map(m => (
          <button
            key={m}
            onClick={() => reset(m)}
            className={`px-5 py-2 rounded-2xl text-[10px] font-black transition-all ${
              totalSeconds === m * 60 
                ? 'bg-white text-slate-900 shadow-xl' 
                : 'bg-white/5 text-white/50 hover:bg-white/10'
            }`}
          >
            {m}M
          </button>
        ))}
      </div>

      {/* Main Controls */}
      <div className="flex items-center gap-6">
        <button
          onClick={toggle}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-2xl active:scale-95 ${
            isActive ? 'bg-white/10 text-white' : 'bg-white text-slate-900'
          }`}
        >
          <i className={`fas ${isActive ? 'fa-pause' : 'fa-play'} text-xl`}></i>
        </button>
        <button
          onClick={() => reset(minutes || 25)}
          className="w-12 h-12 rounded-full bg-white/5 text-white/40 flex items-center justify-center hover:bg-white/10 transition-all active:scale-95"
        >
          <i className="fas fa-redo-alt"></i>
        </button>
      </div>
    </div>
  );
};

export default FocusTimer;
