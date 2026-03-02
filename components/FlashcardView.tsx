
import React, { useState } from 'react';
import { Flashcard } from '../types';
import { markFlashcardMastered, getProgress } from '../services/progressService';

interface FlashcardViewProps {
  cards: Flashcard[];
  onMastered?: () => void;
}

const FlashcardView: React.FC<FlashcardViewProps> = ({ cards, onMastered }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (cards.length === 0) {
    return (
      <div className="text-center py-20 bg-slate-50 rounded-[3rem] border border-slate-100">
        <i className="fas fa-clone text-4xl text-slate-300 mb-6 block"></i>
        <h3 className="text-xl font-bold text-slate-800">Training Lab Empty</h3>
        <p className="text-slate-500">Generate some insights first to start your flashcard training!</p>
      </div>
    );
  }

  const next = () => {
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((prev) => (prev + 1) % cards.length), 150);
  };

  const prev = () => {
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length), 150);
  };

  const handleMastery = () => {
    markFlashcardMastered(cards[currentIndex].question);
    if (onMastered) onMastered();
    next();
  };

  const isMastered = getProgress().flashcardsMastered.includes(cards[currentIndex].question);

  return (
    <div className="flex flex-col items-center py-10">
      <div 
        className="relative w-full max-w-md aspect-[4/3] cursor-pointer group perspective-1000"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className={`relative w-full h-full transition-all duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
          {/* Front */}
          <div className="absolute inset-0 bg-white rounded-[3rem] shadow-2xl border border-slate-100 flex flex-col items-center justify-center p-12 backface-hidden">
            {isMastered && (
              <div className="absolute top-6 right-6 bg-emerald-100 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                <i className="fas fa-check mr-1"></i> Mastered
              </div>
            )}
            <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] mb-6">Question</span>
            <p className="text-2xl font-black text-slate-800 text-center leading-relaxed">
              {cards[currentIndex].question}
            </p>
            <div className="absolute bottom-10 text-slate-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <i className="fas fa-redo text-[10px]"></i> Tap to flip
            </div>
          </div>
          
          {/* Back */}
          <div className="absolute inset-0 bg-blue-600 rounded-[3rem] shadow-2xl flex flex-col items-center justify-center p-12 backface-hidden rotate-y-180 text-white">
            <span className="text-[10px] font-black text-blue-200 uppercase tracking-[0.3em] mb-6">Discovery</span>
            <p className="text-xl font-bold text-center leading-relaxed">
              {cards[currentIndex].answer}
            </p>
            <div className="absolute bottom-10">
               <button 
                 onClick={(e) => { e.stopPropagation(); handleMastery(); }}
                 className="bg-white text-blue-600 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all shadow-xl"
               >
                 Mark as Mastered
               </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-8 mt-12">
        <button onClick={prev} className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-all shadow-sm active:scale-95">
          <i className="fas fa-chevron-left text-slate-600"></i>
        </button>
        <div className="flex flex-col items-center">
           <span className="text-slate-900 font-black text-lg">
            {currentIndex + 1} <span className="text-slate-300 mx-1">/</span> {cards.length}
           </span>
           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Deck</span>
        </div>
        <button onClick={next} className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-all shadow-sm active:scale-95">
          <i className="fas fa-chevron-right text-slate-600"></i>
        </button>
      </div>
    </div>
  );
};

export default FlashcardView;
