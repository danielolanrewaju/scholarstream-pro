
import React, { useState, useEffect } from 'react';
import { GameData } from '../types';
import { generateGame } from '../services/geminiService';
import { incrementGamesWon } from '../services/progressService';

interface GameViewProps {
  initialTopic: string;
  onWin?: () => void;
}

const GameView: React.FC<GameViewProps> = ({ initialTopic, onWin }) => {
  const [topic, setTopic] = useState(initialTopic);
  const [game, setGame] = useState<GameData | null>(null);
  const [loading, setLoading] = useState(false);
  const [eli7, setEli7] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  const startNewGame = async (t: string) => {
    setLoading(true);
    setGame(null);
    setUserAnswers({});
    setShowResults(false);
    setSelectedWord(null);
    try {
      const data = await generateGame(t, eli7);
      setGame(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTopic) startNewGame(initialTopic);
  }, []);

  const handleWordClick = (word: string) => {
    if (showResults) return;
    setSelectedWord(word === selectedWord ? null : word);
  };

  const handleSlotClick = (index: number) => {
    if (showResults) return;
    if (selectedWord) {
      setUserAnswers(prev => ({ ...prev, [index]: selectedWord }));
      setSelectedWord(null);
    } else if (userAnswers[index]) {
      const newAnswers = { ...userAnswers };
      delete newAnswers[index];
      setUserAnswers(newAnswers);
    }
  };

  const checkAnswers = () => {
    if (!game) return;
    let newScore = 0;
    game.correctWords.forEach((word, idx) => {
      if (userAnswers[idx] === word) newScore++;
    });
    setScore(newScore);
    setShowResults(true);
    
    if (newScore === game.correctWords.length) {
      incrementGamesWon();
      if (onWin) onWin();
    }
  };

  const allWords = game ? [...game.correctWords, ...game.distractors].sort(() => Math.random() - 0.5) : [];
  const usedWords = Object.values(userAnswers);

  return (
    <div className="max-w-4xl mx-auto py-10 animate-slide-up pb-32">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-12">
        <div>
           <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Word Explorer</h2>
           <p className="text-slate-500 font-medium">Fill in the missing magic words to master the topic!</p>
        </div>
        <div className="flex items-center gap-4 bg-white p-2 rounded-3xl border border-slate-100 shadow-sm">
           <button 
             onClick={() => { setEli7(!eli7); }}
             className={`px-6 py-2.5 rounded-2xl text-xs font-black transition-all ${eli7 ? 'bg-amber-100 text-amber-700 shadow-inner' : 'text-slate-400 hover:text-slate-600'}`}
           >
             <i className="fas fa-magic mr-2"></i> ELI7 MODE
           </button>
           <button 
             disabled={loading}
             onClick={() => startNewGame(topic)}
             className="bg-blue-600 text-white px-6 py-2.5 rounded-2xl text-xs font-black shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50"
           >
             {loading ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-redo"></i>}
             <span className="ml-2">RESTART</span>
           </button>
        </div>
      </div>

      {!game && !loading && (
        <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
           <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300 shadow-xl">
             <i className="fas fa-puzzle-piece text-2xl"></i>
           </div>
           <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Search for a topic first to play!</p>
        </div>
      )}

      {loading && (
        <div className="space-y-6">
           <div className="h-64 bg-slate-100 animate-pulse rounded-[3rem]"></div>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1,2,3,4].map(i => <div key={i} className="h-16 bg-slate-100 animate-pulse rounded-2xl"></div>)}
           </div>
        </div>
      )}

      {game && (
        <div className="space-y-12">
          {/* Game Text */}
          <div className="bg-white rounded-[3rem] p-10 lg:p-16 border border-slate-100 shadow-2xl shadow-slate-100/50 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-10 opacity-[0.03]">
                <i className="fas fa-graduation-cap text-[10rem] text-blue-900"></i>
             </div>
             
             <div className="prose prose-2xl max-w-none leading-[2.8] text-slate-700 font-medium text-center md:text-left">
                {game.paragraph.split(/(\[\d+\])/g).map((part, i) => {
                  const match = part.match(/\[(\d+)\]/);
                  if (match) {
                    const index = parseInt(match[1]);
                    const answer = userAnswers[index];
                    const isCorrect = showResults && answer === game.correctWords[index];
                    
                    return (
                      <button
                        key={i}
                        onClick={() => handleSlotClick(index)}
                        className={`inline-flex min-w-[140px] h-[58px] items-center justify-center mx-2 px-4 rounded-2xl border-2 border-dashed transition-all align-middle -mt-1
                          ${!answer ? 'bg-slate-50 border-slate-200 hover:bg-blue-50 hover:border-blue-300' : ''}
                          ${answer && !showResults ? 'bg-blue-600 border-blue-600 text-white shadow-lg text-lg scale-105' : ''}
                          ${showResults && isCorrect ? 'bg-emerald-500 border-emerald-500 text-white scale-100' : ''}
                          ${showResults && !isCorrect ? 'bg-red-500 border-red-500 text-white' : ''}
                        `}
                      >
                        {answer || <span className="text-slate-300 text-xl font-bold">?</span>}
                      </button>
                    );
                  }
                  return <span key={i}>{part}</span>;
                })}
             </div>
          </div>

          {/* Word Bank */}
          {!showResults && (
            <div className="bg-slate-50 rounded-[2.5rem] p-8 lg:p-10 border border-slate-100">
               <div className="flex items-center gap-4 mb-8">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Available Words</span>
                  <div className="flex-grow h-px bg-slate-200"></div>
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Select one, then click a gap</span>
               </div>
               <div className="flex flex-wrap justify-center gap-4">
                  {allWords.map((word, i) => {
                    const isUsed = usedWords.includes(word);
                    return (
                      <button
                        key={i}
                        disabled={isUsed}
                        onClick={() => handleWordClick(word)}
                        className={`px-8 py-4 rounded-2xl font-bold text-sm shadow-sm transition-all active:scale-95 border-2
                          ${selectedWord === word ? 'bg-blue-600 text-white border-blue-600 scale-110 shadow-xl' : 'bg-white text-slate-700 border-white hover:border-blue-200'}
                          ${isUsed ? 'opacity-20 pointer-events-none grayscale' : ''}
                        `}
                      >
                        {word}
                      </button>
                    );
                  })}
               </div>
            </div>
          )}

          {/* Results Feedback */}
          {showResults && (
            <div className="bg-white rounded-[4rem] p-10 border border-slate-100 shadow-3xl animate-bounce-in text-center">
               <div className="flex flex-col items-center">
                  <div className={`w-28 h-28 rounded-full flex items-center justify-center mb-8 text-white text-4xl shadow-2xl
                    ${score === game.correctWords.length ? 'bg-amber-500 shadow-amber-100' : 'bg-blue-600 shadow-blue-100'}
                  `}>
                    <i className={`fas ${score === game.correctWords.length ? 'fa-award' : 'fa-star'}`}></i>
                  </div>
                  <h3 className="text-4xl font-black text-slate-900 mb-4">
                    {score === game.correctWords.length ? "Master Scholar!" : `Result: ${score} / ${game.correctWords.length}`}
                  </h3>
                  <p className="text-slate-500 font-medium max-w-xl mb-12 leading-relaxed text-lg">
                    {game.explanation}
                  </p>
                  
                  <div className="flex flex-wrap justify-center gap-4">
                    <button 
                      onClick={() => startNewGame(topic)}
                      className="bg-slate-900 text-white px-12 py-5 rounded-3xl font-black tracking-widest hover:bg-black transition-all shadow-xl"
                    >
                      PLAY AGAIN
                    </button>
                  </div>
               </div>
            </div>
          )}

          {/* Submission Bar */}
          {!showResults && game && (
            <div className="flex justify-center">
               <button
                 disabled={Object.keys(userAnswers).length < game.correctWords.length}
                 onClick={checkAnswers}
                 className="bg-emerald-500 text-white px-16 py-6 rounded-[2.5rem] font-black text-xl shadow-[0_20px_60px_rgba(16,185,129,0.3)] hover:bg-emerald-600 hover:-translate-y-1 transition-all disabled:opacity-30 disabled:grayscale disabled:scale-95"
               >
                 SUBMIT ANSWERS
               </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GameView;
