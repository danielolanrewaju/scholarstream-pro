
import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { updateQuizScore, getProgress } from '../services/progressService';

interface QuizViewProps {
  questions: QuizQuestion[];
  topic: string;
  onScoreUpdate?: () => void;
}

const QuizView: React.FC<QuizViewProps> = ({ questions, topic, onScoreUpdate }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const handleSelect = (idx: number) => {
    if (isRevealed) return;
    setSelectedIdx(idx);
    setIsRevealed(true);
    if (idx === questions[currentIdx].correctIndex) {
      setScore(prev => prev + 1);
    }
  };

  const next = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
      setSelectedIdx(null);
      setIsRevealed(false);
    } else {
      updateQuizScore(topic, score, questions.length);
      setIsFinished(true);
      if (onScoreUpdate) onScoreUpdate();
    }
  };

  if (questions.length === 0) {
    return (
      <div className="text-center py-20 bg-slate-50 rounded-[3rem] border border-slate-100">
        <i className="fas fa-search text-4xl text-slate-300 mb-6 block"></i>
        <h3 className="text-xl font-bold text-slate-800">No Quiz Generated</h3>
        <p className="text-slate-500">Ask a question first to generate a challenge!</p>
      </div>
    );
  }

  const highScore = getProgress().quizzes[topic]?.highScore || 0;

  if (isFinished) {
    return (
      <div className="text-center py-12 animate-fade-in">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
          <i className="fas fa-trophy"></i>
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Quiz Complete!</h2>
        <p className="text-slate-500 mb-2 text-xl">You scored {score} out of {questions.length}</p>
        {score > highScore && <p className="text-amber-600 font-black text-sm uppercase tracking-widest mb-8">New High Score!</p>}
        <button 
          onClick={() => window.location.reload()}
          className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg active:scale-95"
        >
          Try Another Topic
        </button>
      </div>
    );
  }

  const q = questions[currentIdx];

  return (
    <div className="max-w-2xl mx-auto py-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question {currentIdx + 1} of {questions.length}</span>
          {highScore > 0 && <span className="text-[10px] font-black text-amber-600 uppercase">Best: {highScore}/{questions.length}</span>}
        </div>
        <span className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">Topic: {topic}</span>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-8 leading-relaxed">{q.question}</h3>
        
        <div className="space-y-3">
          {q.options.map((opt, idx) => {
            const isCorrect = idx === q.correctIndex;
            const isSelected = idx === selectedIdx;
            let btnClass = "w-full text-left p-5 rounded-2xl border-2 transition-all font-medium flex justify-between items-center ";
            
            if (!isRevealed) {
              btnClass += "border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 text-slate-700";
            } else {
              if (isCorrect) {
                btnClass += "border-green-500 bg-green-50 text-green-800";
              } else if (isSelected) {
                btnClass += "border-red-500 bg-red-50 text-red-800";
              } else {
                btnClass += "border-slate-100 text-slate-400 opacity-50";
              }
            }

            return (
              <button key={idx} onClick={() => handleSelect(idx)} className={btnClass}>
                <span>{opt}</span>
                {isRevealed && isCorrect && <i className="fas fa-check-circle text-green-600"></i>}
                {isRevealed && isSelected && !isCorrect && <i className="fas fa-times-circle text-red-600"></i>}
              </button>
            );
          })}
        </div>

        {isRevealed && (
          <div className="mt-8 p-6 bg-slate-50 rounded-2xl border border-slate-100 animate-fade-in">
            <h4 className="text-sm font-bold text-slate-800 mb-2">Expert Explanation:</h4>
            <p className="text-slate-600 text-sm leading-relaxed">{q.explanation}</p>
            <button 
              onClick={next}
              className="mt-6 w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-md flex items-center justify-center gap-2"
            >
              {currentIdx + 1 < questions.length ? 'Next Question' : 'Finish Quiz'} <i className="fas fa-arrow-right"></i>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizView;
