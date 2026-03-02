
import React, { useState } from 'react';
import { RoadmapStep } from '../types';
import { getProgress, toggleRoadmapStage } from '../services/progressService';

interface RoadmapViewProps {
  roadmap: RoadmapStep[];
  topic: string;
  onProgressChange?: () => void;
}

const RoadmapView: React.FC<RoadmapViewProps> = ({ roadmap, topic, onProgressChange }) => {
  const [completedStages, setCompletedStages] = useState<number[]>(getProgress().roadmaps[topic] || []);

  const handleToggle = (idx: number) => {
    const newStages = toggleRoadmapStage(topic, idx);
    setCompletedStages(newStages);
    if (onProgressChange) onProgressChange();
  };

  const completionRate = roadmap.length > 0 ? Math.round((completedStages.length / roadmap.length) * 100) : 0;

  if (roadmap.length === 0) {
    return (
      <div className="text-center py-20 bg-slate-50 rounded-[3rem] border border-slate-100">
        <i className="fas fa-map text-4xl text-slate-300 mb-6 block"></i>
        <h3 className="text-xl font-bold text-slate-800">No Roadmap Found</h3>
        <p className="text-slate-500">Enter a learning topic to see your path to mastery.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 animate-fade-in pb-32">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Study Roadmap</h2>
        <p className="text-slate-500 mb-6">Your personalized learning path for <span className="text-blue-600 font-bold">{topic}</span></p>
        
        <div className="max-w-xs mx-auto">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Course Progress</span>
            <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{completionRate}% Done</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
             <div className="h-full bg-blue-600 transition-all duration-700" style={{ width: `${completionRate}%` }}></div>
          </div>
        </div>
      </div>

      <div className="relative border-l-2 border-blue-100 ml-4 space-y-12">
        {roadmap.map((step, idx) => {
          const isDone = completedStages.includes(idx);
          return (
            <div key={idx} className="relative pl-10">
              {/* Step Indicator */}
              <button 
                onClick={() => handleToggle(idx)}
                className={`absolute -left-[15px] top-0 w-8 h-8 rounded-full border-4 shadow-sm z-10 flex items-center justify-center transition-all ${
                  isDone ? 'bg-blue-600 border-blue-600' : 'bg-white border-blue-600'
                }`}
              >
                {isDone && <i className="fas fa-check text-white text-[10px]"></i>}
              </button>
              
              <div className={`bg-white rounded-3xl border p-8 shadow-sm transition-all group ${
                isDone ? 'border-blue-100 bg-blue-50/10' : 'border-slate-200 hover:shadow-md hover:border-blue-200'
              }`}>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <h3 className={`text-xl font-bold transition-colors ${isDone ? 'text-blue-600 line-through opacity-60' : 'text-slate-800'}`}>
                    Stage {idx + 1}: {step.title}
                  </h3>
                  <span className="bg-blue-50 text-blue-600 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                    <i className="far fa-clock mr-1"></i> {step.duration}
                  </span>
                </div>
                
                <p className={`text-slate-600 mb-6 leading-relaxed ${isDone ? 'opacity-40' : ''}`}>
                  {step.description}
                </p>

                <div className={isDone ? 'opacity-40' : ''}>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Key Concepts to Master</h4>
                  <div className="flex flex-wrap gap-2">
                    {step.concepts.map((concept, cIdx) => (
                      <span key={cIdx} className="bg-slate-50 text-slate-600 border border-slate-100 px-3 py-1 rounded-lg text-xs font-medium">
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => handleToggle(idx)}
                  className={`mt-8 w-full py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    isDone ? 'bg-slate-100 text-slate-500 hover:bg-slate-200' : 'bg-blue-600 text-white shadow-lg shadow-blue-100 hover:bg-blue-700'
                  }`}
                >
                  {isDone ? 'Mark as Incomplete' : 'Mark as Mastery'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {completionRate === 100 && (
        <div className="mt-16 bg-slate-900 rounded-3xl p-10 text-center text-white shadow-xl animate-slide-up">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-3">
            <i className="fas fa-flag-checkered text-2xl"></i>
          </div>
          <h3 className="text-2xl font-bold mb-4">Course Mastered!</h3>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">You've successfully completed every stage of this roadmap. Excellent dedication!</p>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth'})} className="bg-white text-slate-900 px-8 py-3 rounded-xl font-bold hover:bg-slate-100 transition-all">
            Review Roadmap
          </button>
        </div>
      )}
    </div>
  );
};

export default RoadmapView;
