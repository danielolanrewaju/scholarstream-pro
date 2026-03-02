
import React, { useState, useEffect, useRef } from 'react';
import { connectToTutor } from '../services/geminiService';
import FeedbackButtons from './FeedbackButtons';

interface TutorViewProps {
  context: string;
}

const TutorView: React.FC<TutorViewProps> = ({ context }) => {
  const [isActive, setIsActive] = useState(false);
  const [transcript, setTranscript] = useState<{ text: string; isModel: boolean; feedback?: 'up' | 'down' }[]>([]);
  const stopFn = useRef<(() => void) | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const handleToggle = async () => {
    if (isActive) {
      stopFn.current?.();
      setIsActive(false);
    } else {
      setIsActive(true);
      const session = await connectToTutor(
        (text, isModel) => {
          setTranscript(prev => {
            const last = prev[prev.length - 1];
            if (last && last.isModel === isModel) {
              return [...prev.slice(0, -1), { ...last, text: last.text + text }];
            }
            return [...prev, { text, isModel }];
          });
        },
        () => console.log('Interrupted'),
        context
      );
      stopFn.current = session.stop;
    }
  };

  const handleMessageFeedback = (idx: number, feedback: 'up' | 'down') => {
    setTranscript(prev => prev.map((msg, i) => i === idx ? { ...msg, feedback } : msg));
  };

  return (
    <div className="flex flex-col h-full animate-fade-in">
      <div className="flex-grow overflow-y-auto space-y-4 px-4 pb-4">
        {transcript.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-20">
            <div className={`w-32 h-32 rounded-full border-4 flex items-center justify-center transition-all duration-1000 ${isActive ? 'border-blue-500 animate-pulse bg-blue-50' : 'border-slate-200 bg-white'}`}>
              <i className={`fas fa-microphone text-4xl ${isActive ? 'text-blue-600' : 'text-slate-300'}`}></i>
            </div>
            <h3 className="mt-8 text-2xl font-bold text-slate-800">Your Personal Tutor</h3>
            <p className="mt-2 text-slate-500 max-w-sm">Tap the button to start a live session. Talk naturally about your research or ask for complex topics to be simplified.</p>
          </div>
        ) : (
          transcript.map((msg, i) => (
            <div key={i} className={`flex ${msg.isModel ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[80%] rounded-2xl p-4 relative group ${msg.isModel ? 'bg-white border border-slate-200 text-slate-800' : 'bg-blue-600 text-white'}`}>
                <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                {msg.isModel && (
                  <FeedbackButtons 
                    feedback={msg.feedback} 
                    onFeedback={(f) => handleMessageFeedback(i, f)} 
                    size="sm"
                    className="absolute -right-12 top-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                )}
              </div>
            </div>
          ))
        )}
        <div ref={scrollRef} />
      </div>

      <div className="p-8 border-t border-slate-200 bg-white/50 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-4">
          <button
            onClick={handleToggle}
            className={`group relative flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg transition-all shadow-xl active:scale-95 ${
              isActive ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isActive && <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-400 rounded-full animate-ping"></span>}
            <i className={`fas ${isActive ? 'fa-stop-circle' : 'fa-microphone'}`}></i>
            {isActive ? 'End Session' : 'Start Tutoring'}
          </button>
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500' : 'bg-slate-300'}`}></span>
            {isActive ? 'Live Audio Connected' : 'Microphone Ready'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TutorView;
