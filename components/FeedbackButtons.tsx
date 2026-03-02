import React from 'react';

interface FeedbackButtonsProps {
  feedback?: 'up' | 'down';
  onFeedback: (type: 'up' | 'down') => void;
  className?: string;
  size?: 'sm' | 'md';
}

const FeedbackButtons: React.FC<FeedbackButtonsProps> = ({ feedback, onFeedback, className = '', size = 'md' }) => {
  const btnClass = size === 'sm' ? 'p-1.5 text-[10px]' : 'p-2 text-xs';
  
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <button
        onClick={(e) => { e.stopPropagation(); onFeedback('up'); }}
        className={`${btnClass} rounded-lg transition-all ${
          feedback === 'up' 
            ? 'bg-blue-600 text-white' 
            : 'text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-dark-text'
        }`}
        title="Helpful"
      >
        <i className="fas fa-thumbs-up"></i>
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); onFeedback('down'); }}
        className={`${btnClass} rounded-lg transition-all ${
          feedback === 'down' 
            ? 'bg-red-500 text-white' 
            : 'text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-dark-text'
        }`}
        title="Not helpful"
      >
        <i className="fas fa-thumbs-down"></i>
      </button>
    </div>
  );
};

export default FeedbackButtons;