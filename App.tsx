import React, { useState, useEffect } from 'react';
// Note: Ensure these components exist in your /components folder
import Sidebar from './components/Sidebar';
import ResultCard from './components/ResultCard';
import FlashcardView from './components/FlashcardView';
import TutorView from './components/TutorView';
import QuizView from './components/QuizView';
import RoadmapView from './components/RoadmapView';
import GameView from './components/GameView';
import FocusTimer from './components/FocusTimer';
import CitationView from './components/CitationView';
import ResearchPaperMode from './components/ResearchPaperMode';
import VisualStudio from './components/VisualStudio';

import { getGroundedAnswer, getTopicTheme, generateFlashcards, generateQuiz, generateRoadmap } from './services/geminiService';
import { SearchResult, AppStatus, View, UserProgress, TopicTheme, Flashcard, QuizQuestion, RoadmapStep } from './types';
import { auth, db, storage, subscribeToAuth, saveUserContent, getUserContent } from './services/firebase';
import { getProgress } from './services/progressService';
import { User } from 'firebase/auth';

const App: React.FC = () => {
  const [view, setView] = useState<View>('research');
  const [prevView, setPrevView] = useState<View>('research');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [progress, setProgress] = useState<UserProgress>(getProgress());
  const [focusTheme, setFocusTheme] = useState<TopicTheme | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return document.documentElement.classList.contains('dark');
  });

  // Study Content State
  const [currentFlashcards, setCurrentFlashcards] = useState<Flashcard[]>([]);
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion[]>([]);
  const [currentRoadmap, setCurrentRoadmap] = useState<RoadmapStep[]>([]);
  const [activeTopic, setActiveTopic] = useState('');
  
  useEffect(() => {
    const unsubscribe = subscribeToAuth((currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        syncUserData(currentUser.uid);
      }
    });

    const handleStorageChange = () => setProgress(getProgress());
    window.addEventListener('storage', handleStorageChange);

    // Initialize Mermaid for Diagrams
    if ((window as any).mermaid) {
      (window as any).mermaid.initialize({
        startOnLoad: true,
        theme: isDarkMode ? 'dark' : 'neutral',
        securityLevel: 'loose',
        fontFamily: 'Plus Jakarta Sans'
      });
    }

    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Re-run Mermaid when results change
  useEffect(() => {
    if (results.length > 0 && (window as any).mermaid) {
      setTimeout(() => {
        (window as any).mermaid.contentLoaded();
      }, 100);
    }
  }, [results, view]);

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('scholarstream_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('scholarstream_theme', 'light');
    }
    if ((window as any).mermaid) {
      (window as any).mermaid.initialize({ theme: newMode ? 'dark' : 'neutral' });
      (window as any).mermaid.contentLoaded();
    }
  };

  const refreshProgress = () => setProgress(getProgress());

  const syncUserData = async (uid: string) => {
    try {
      const savedSearches = await getUserContent(uid, "searches");
      if (savedSearches && savedSearches.length > 0) {
         setResults(savedSearches as unknown as SearchResult[]);
      }
    } catch (error) {
      console.error("Firebase Sync Error:", error);
    }
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim() || status === AppStatus.LOADING) return;
    setStatus(AppStatus.LOADING);
    try {
      const response = await getGroundedAnswer(query);
      const newResult: SearchResult = {
        id: Date.now().toString(),
        query: query,
        answer: response.text,
        sources: response.sources,
        timestamp: Date.now()
      };
      setResults(prev => [newResult, ...prev]);
      if (user) await saveUserContent(user.uid, "searches", newResult);
      setQuery('');
      setStatus(AppStatus.SUCCESS);
    } catch (error) {
      setStatus(AppStatus.ERROR);
    }
  };

  const handleStudyAction = async (type: 'flashcards' | 'quiz' | 'roadmap', result: SearchResult) => {
    setStatus(AppStatus.LOADING);
    setActiveTopic(result.query);
    try {
      if (type === 'flashcards') {
        const cards = await generateFlashcards(result.query, result.answer);
        setCurrentFlashcards(cards);
        setView('flashcards');
      } else if (type === 'quiz') {
        const questions = await generateQuiz(result.query, result.answer);
        setCurrentQuiz(questions);
        setView('quiz');
      } else if (type === 'roadmap') {
        const steps = await generateRoadmap(result.query);
        setCurrentRoadmap(steps);
        setView('roadmap');
      }
      setStatus(AppStatus.SUCCESS);
    } catch (error) {
      console.error(error);
      setStatus(AppStatus.ERROR);
    }
  };

  const handleFocus = async (id: string) => {
    const result = results.find(r => r.id === id);
    if (result) {
      setFocusId(id);
      setPrevView(view);
      setView('focus');
      const theme = await getTopicTheme(result.query);
      setFocusTheme(theme);
    }
  };

  // State update helpers
  const handleUpdateResultSimplified = (id: string, simplified: string) => {
    setResults(prev => prev.map(res => res.id === id ? { ...res, simplifiedAnswer: simplified } : res));
  };

  const handleUpdateResultSummary = (id: string, summary: string) => {
    setResults(prev => prev.map(res => res.id === id ? { ...res, summary } : res));
  };

  const handleUpdateResultDiagram = (id: string, diagramCode: string) => {
    setResults(prev => prev.map(res => res.id === id ? { ...res, diagramCode } : res));
  };

  const handleFeedback = (id: string, feedback: 'up' | 'down') => {
    setResults(prev => prev.map(res => res.id === id ? { ...res, feedback } : res));
  };

  const focusedResult = results.find(r => r.id === focusId);
  const tutorContext = results.length > 0 
    ? results.slice(0, 5).map(r => `Query: ${r.query}\nAnswer: ${r.answer}`).join('\n---\n')
    : "The student is starting their session.";

  const latestTopic = activeTopic || results[0]?.query || "Academic Concept";

  return (
    <div 
      className={`flex h-screen overflow-hidden transition-all duration-1000 ${view === 'focus' ? '' : 'bg-[#fcfdfe] dark:bg-dark-bg text-slate-800 dark:text-dark-text'}`}
      style={view === 'focus' && focusTheme ? {
        background: `radial-gradient(circle at top right, ${focusTheme.primary}, ${focusTheme.secondary})`,
        animation: 'breathe 15s infinite alternate ease-in-out'
      } : {}}
    >
      {/* Sidebar - Desktop */}
      {view !== 'focus' && (
        <div className="hidden lg:block">
          <Sidebar currentView={view} setView={setView} user={user} progress={progress} />
        </div>
      )}

      {/* Navigation - Mobile */}
      {view !== 'focus' && (
        <nav className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] w-[90%] glass-card rounded-[2rem] px-6 py-4 flex justify-around shadow-2xl overflow-x-auto whitespace-nowrap scrollbar-hide">
          <button onClick={() => setView('research')} className={`p-3 rounded-2xl transition-all ${view === 'research' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
            <i className="fas fa-search"></i>
          </button>
          <button onClick={() => setView('visuals')} className={`p-3 rounded-2xl transition-all ${view === 'visuals' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
            <i className="fas fa-palette"></i>
          </button>
          <button onClick={() => setView('tutor')} className={`p-3 rounded-2xl transition-all ${view === 'tutor' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
            <i className="fas fa-headset"></i>
          </button>
        </nav>
      )}

      <main className="flex-grow flex flex-col relative overflow-hidden custom-scrollbar">
        {status === AppStatus.LOADING && (
          <div className="absolute top-0 left-0 right-0 h-1.5 z-[100] bg-blue-500/20">
            <div className="h-full bg-blue-600 animate-[loading_2s_infinite_linear]" style={{width: '30%'}}></div>
          </div>
        )}

        {view === 'focus' ? (
          <div className="flex-grow flex flex-col items-center justify-center p-6 lg:p-24 animate-slide-up relative overflow-y-auto">
            <button 
              onClick={() => { setView(prevView); setFocusTheme(null); }}
              className="absolute top-10 left-10 text-white/40 hover:text-white flex items-center gap-3 font-bold transition-all px-6 py-3 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10"
            >
              <i className="fas fa-chevron-left"></i> EXIT SANCTUARY
            </button>
            {focusedResult && (
              <div className="max-w-4xl w-full text-center space-y-16">
                <h2 className="text-5xl lg:text-8xl font-black text-white tracking-tighter drop-shadow-2xl">{focusedResult.query}</h2>
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                  <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[4rem] p-10 lg:p-16 text-left">
                    <p className="text-xl lg:text-3xl text-slate-100 leading-relaxed font-medium">
                      {focusedResult.simplifiedAnswer || focusedResult.answer}
                    </p>
                  </div>
                  <div className="bg-black/20 backdrop-blur-2xl rounded-[4rem] p-16 border border-white/5">
                    <FocusTimer />
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-grow flex flex-col h-full">
            <header className="h-20 flex-shrink-0 border-b border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-dark-bg/50 backdrop-blur-xl flex items-center justify-between px-6 lg:px-10 sticky top-0 z-50">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-black text-slate-800 dark:text-dark-text">ScholarStream Pro</h2>
              </div>
              <div className="flex items-center gap-4">
                <button onClick={toggleDarkMode} className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                  <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'}`}></i>
                </button>
                {user && <img src={user.photoURL || 'https://via.placeholder.com/40'} className="w-10 h-10 rounded-2xl border-2 border-white" alt="User" />}
              </div>
            </header>

            <div className="flex-grow overflow-y-auto p-6 lg:p-10 custom-scrollbar pb-32">
              <div className="max-w-4xl mx-auto w-full">
                {view === 'research' && (
                  <div className="space-y-8">
                    {results.length === 0 ? (
                      <div className="text-center py-24">
                        <h1 className="text-4xl lg:text-6xl font-black text-slate-900 dark:text-dark-text mb-6">What are we learning today?</h1>
                      </div>
                    ) : (
                      results.map(res => (
                        <ResultCard 
                          key={res.id} 
                          result={res} 
                          onSummarize={handleUpdateResultSummary} 
                          onSimplify={handleUpdateResultSimplified}
                          onVisualize={handleUpdateResultDiagram}
                          onFocus={handleFocus} 
                          onFeedback={handleFeedback} 
                          onStudyAction={handleStudyAction}
                        />
                      ))
                    )}
                  </div>
                )}
                {view === 'visuals' && <VisualStudio />}
                {view === 'games' && <GameView initialTopic={latestTopic} onWin={refreshProgress} />}
                {view === 'tutor' && <TutorView context={tutorContext} />}
                {view === 'roadmap' && <RoadmapView roadmap={currentRoadmap} topic={latestTopic} onProgressChange={refreshProgress} />}
                {view === 'flashcards' && <FlashcardView cards={currentFlashcards} onMastered={refreshProgress} />}
                {view === 'quiz' && <QuizView questions={currentQuiz} topic={latestTopic} onScoreUpdate={refreshProgress} />}
                {view === 'citations' && <CitationView />}
                {view === 'papers' && <ResearchPaperMode />}
              </div>
            </div>

            {view === 'research' && (
              <div className="fixed bottom-8 lg:bottom-12 left-1/2 -translate-x-1/2 w-full max-w-2xl px-6 z-[100]">
                <form onSubmit={handleSearch} className="bg-white/80 dark:bg-dark-card/80 backdrop-blur-2xl p-2.5 rounded-[2.5rem] shadow-3xl border border-white/50 dark:border-slate-700/50 flex gap-2.5">
                   <input 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ask anything..."
                    className="flex-grow bg-slate-50 dark:bg-slate-800 border-none rounded-[2rem] px-6 py-5 font-bold"
                   />
                   <button type="submit" className="bg-blue-600 text-white px-8 rounded-[2rem] font-black">
                     {status === AppStatus.LOADING ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-search"></i>}
                   </button>
                </form>
              </div>
            )}
          </div>
        )}
      </main>
      <style>{`
        @keyframes loading { 0% { transform: translateX(-100%); } 100% { transform: translateX(350%); } }
        @keyframes breathe { 0% { transform: scale(1); } 100% { transform: scale(1.05); } }
      `}</style>
    </div>
  );
};

export default App;