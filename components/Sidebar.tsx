import React, { useEffect, useState } from 'react';
import { View, UserProgress } from '../types';
import { signInWithGoogle, logOut } from '../services/firebase';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  user: any;
  progress: UserProgress;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, user, progress }) => {
  const [isDomainSafe, setIsDomainSafe] = useState(true);

  useEffect(() => {
    const host = window.location.hostname;
    const commonHosts = ['localhost', '127.0.0.1', 'web.app', 'firebaseapp.com'];
    const isStandard = commonHosts.some(h => host.includes(h));
    setIsDomainSafe(isStandard);
  }, []);

  const navItems: { id: View; icon: string; label: string }[] = [
    { id: 'research', icon: 'fa-compass', label: 'Explore' },
    { id: 'papers', icon: 'fa-flask', label: 'Academic Lab' },
    { id: 'visuals', icon: 'fa-palette', label: 'Visual Studio' },
    { id: 'roadmap', icon: 'fa-map-marked-alt', label: 'Roadmap' },
    { id: 'flashcards', icon: 'fa-clone', label: 'Training' },
    { id: 'quiz', icon: 'fa-bullseye', label: 'Challenges' },
    { id: 'tutor', icon: 'fa-headset', label: 'Live Mentor' },
  ];

  return (
    <aside className="w-72 bg-white dark:bg-dark-card h-full hidden lg:flex flex-col border-r border-slate-100 dark:border-slate-800">
      <div className="p-8">
        <h1 className="text-xl font-black">ScholarStream</h1>
      </div>
      
      <nav className="flex-grow px-6 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-bold transition-all ${
              currentView === item.id ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <i className={`fas ${item.icon}`}></i>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-8">
        {user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src={user.photoURL} className="w-10 h-10 rounded-full" alt="profile" />
              <p className="text-xs font-bold truncate">{user.displayName}</p>
            </div>
            <button onClick={() => logOut()} className="w-full py-2 text-xs font-bold text-red-500 bg-red-50 rounded-lg">
              Sign Out
            </button>
          </div>
        ) : (
          <button onClick={() => signInWithGoogle()} className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold">
            Connect Identity
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;