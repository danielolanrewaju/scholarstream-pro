
import React, { useState } from 'react';
import { SearchResult } from '../types';
import { summarizeContent, simplifyForKids, generateDiagram } from '../services/geminiService';
import FeedbackButtons from './FeedbackButtons';

interface ResultCardProps {
  result: SearchResult;
  onSummarize?: (id: string, summary: string) => void;
  onSimplify?: (id: string, simplified: string) => void;
  onVisualize?: (id: string, code: string) => void;
  onFocus?: (id: string) => void;
  onFeedback?: (id: string, feedback: 'up' | 'down') => void;
  onStudyAction?: (type: 'flashcards' | 'quiz' | 'roadmap', result: SearchResult) => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ result, onSummarize, onSimplify, onVisualize, onFocus, onFeedback, onStudyAction }) => {
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [isVisualizing, setIsVisualizing] = useState(false);

  const handleSummarize = async () => {
    if (result.summary || isSummarizing) return;
    setIsSummarizing(true);
    try {
      const summary = await summarizeContent(result.answer);
      if (onSummarize) onSummarize(result.id, summary);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleSimplify = async () => {
    if (result.simplifiedAnswer || isSimplifying) return;
    setIsSimplifying(true);
    try {
      const simplified = await simplifyForKids(result.answer);
      if (onSimplify) onSimplify(result.id, simplified);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSimplifying(false);
    }
  };

  const handleVisualize = async () => {
    if (result.diagramCode || isVisualizing) return;
    setIsVisualizing(true);
    try {
      const code = await generateDiagram(result.query, result.answer);
      if (onVisualize) onVisualize(result.id, code);
    } catch (error) {
      console.error(error);
    } finally {
      setIsVisualizing(false);
    }
  };

  return (
    <div className="bg-white dark:bg-dark-card rounded-[3rem] shadow-[0_4px_30px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_30px_rgba(0,0,0,0.2)] border border-slate-100 dark:border-slate-800 p-8 lg:p-10 mb-8 transition-all hover:shadow-2xl hover:-translate-y-1 group animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
            <div className="bg-blue-600/10 dark:bg-blue-600/20 w-14 h-14 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-inner">
              <i className="fas fa-book-open text-xl"></i>
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-800 dark:text-dark-text tracking-tight leading-tight">{result.query}</h3>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">Research Entry</p>
            </div>
        </div>
        <div className="flex items-center gap-3">
            <FeedbackButtons 
              feedback={result.feedback} 
              onFeedback={(f) => onFeedback?.(result.id, f)} 
              className="mr-2"
            />
            <div className="flex gap-2.5">
                {!result.simplifiedAnswer && (
                  <button 
                    onClick={handleSimplify}
                    disabled={isSimplifying}
                    className="text-xs font-black bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 px-5 py-3 rounded-2xl hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-all flex items-center gap-2.5 disabled:opacity-50 ring-4 ring-amber-50/50 dark:ring-amber-900/10"
                  >
                    {isSimplifying ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-wand-magic-sparkles"></i>}
                    ELI7
                  </button>
                )}
                <button 
                    onClick={() => onFocus?.(result.id)}
                    className="text-xs font-black bg-slate-900 dark:bg-slate-700 text-white px-5 py-3 rounded-2xl hover:bg-slate-800 dark:hover:bg-slate-600 transition-all flex items-center gap-2.5 shadow-lg shadow-slate-200 dark:shadow-none"
                >
                    <i className="fas fa-expand-alt"></i>
                    Focus
                </button>
            </div>
        </div>
      </div>
      
      {result.simplifiedAnswer && (
        <div className="mb-10 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/10 dark:to-orange-900/10 border border-amber-100 dark:border-amber-900/30 rounded-[2.5rem] p-8 animate-slide-up relative overflow-hidden group/eli">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] rotate-12 transition-transform group-hover/eli:rotate-0">
                <i className="fas fa-child-reaching text-9xl text-amber-900 dark:text-amber-100"></i>
            </div>
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-amber-500 w-2 h-2 rounded-full animate-pulse"></div>
                <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-[0.2em]">Story Mode Active</span>
            </div>
            <p className="text-amber-950 dark:text-amber-100 font-bold text-xl leading-relaxed relative z-10">
                {result.simplifiedAnswer}
            </p>
        </div>
      )}

      {result.summary && (
        <div className="mb-10 bg-blue-50/40 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-[2rem] p-8 animate-slide-up">
            <div className="flex items-center gap-2.5 mb-4">
                <i className="fas fa-star text-blue-500 text-xs"></i>
                <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">Mastery Notes</span>
            </div>
            <div className="prose prose-sm text-slate-700 dark:text-slate-300 font-semibold whitespace-pre-wrap leading-relaxed">
                {result.summary}
            </div>
        </div>
      )}

      <div className="prose prose-slate dark:prose-invert max-w-none mb-10">
        <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed whitespace-pre-wrap font-medium">
          {result.answer}
        </p>
      </div>

      {result.diagramCode && (
         <div className="mb-10 bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-[2rem] p-8">
            <div className="flex items-center justify-between mb-6">
               <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Concept Map</span>
               <button onClick={() => window.open(`https://mermaid.live/edit#base64:${btoa(result.diagramCode || '')}`, '_blank')} className="text-[10px] font-bold text-slate-400 hover:text-indigo-500 transition-colors">Open in Mermaid Live</button>
            </div>
            <div className="mermaid flex justify-center overflow-auto max-h-[400px]">
               {result.diagramCode}
            </div>
         </div>
      )}

      {/* Study Actions Row */}
      <div className="flex flex-wrap gap-4 mb-8 pt-6 border-t border-slate-50 dark:border-slate-800">
        <button 
          onClick={() => onStudyAction?.('flashcards', result)}
          className="flex-grow sm:flex-grow-0 px-6 py-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-all flex items-center justify-center gap-2.5"
        >
          <i className="fas fa-clone"></i> Generate Training Deck
        </button>
        <button 
          onClick={() => onStudyAction?.('quiz', result)}
          className="flex-grow sm:flex-grow-0 px-6 py-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-all flex items-center justify-center gap-2.5"
        >
          <i className="fas fa-bullseye"></i> Start Knowledge Quiz
        </button>
        <button 
          onClick={() => onStudyAction?.('roadmap', result)}
          className="flex-grow sm:flex-grow-0 px-6 py-3 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-2.5"
        >
          <i className="fas fa-map-marked-alt"></i> Mastery Roadmap
        </button>
        {!result.diagramCode && (
          <button 
            onClick={handleVisualize}
            disabled={isVisualizing}
            className="flex-grow sm:flex-grow-0 px-6 py-3 bg-fuchsia-50 dark:bg-fuchsia-900/20 text-fuchsia-600 dark:text-fuchsia-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-fuchsia-100 dark:hover:bg-fuchsia-900/30 transition-all flex items-center justify-center gap-2.5 disabled:opacity-50"
          >
            {isVisualizing ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-project-diagram"></i>}
            Visualize Concepts
          </button>
        )}
      </div>

      {result.sources.length > 0 && (
        <div className="pt-8 border-t border-slate-50 dark:border-slate-800 flex flex-col gap-6">
          <div className="flex items-center gap-3">
             <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Validated Sources</span>
             <div className="flex-grow h-[1px] bg-slate-50 dark:bg-slate-800"></div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {result.sources.map((source, idx) => (
              <a
                key={idx}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-slate-50 dark:bg-slate-800 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white px-5 py-3 rounded-2xl text-[10px] font-black border border-slate-100 dark:border-slate-700 transition-all hover:shadow-xl hover:-translate-y-0.5"
              >
                <i className="fab fa-google opacity-50"></i>
                {source.title.length > 35 ? source.title.substring(0, 35) + '...' : source.title}
                <i className="fas fa-chevron-right text-[8px] opacity-30"></i>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultCard;
