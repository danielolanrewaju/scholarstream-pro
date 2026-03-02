
import React from 'react';

const Navbar: React.FC = () => {
  return (
    <nav className="sticky top-0 z-50 glass-effect border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <i className="fas fa-graduation-cap text-white text-xl"></i>
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              ScholarStream
            </span>
          </div>
          <div className="hidden md:flex items-center space-evenly gap-6">
            <a href="#" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Research</a>
            <a href="#" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Library</a>
            <a href="#" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Settings</a>
          </div>
          <div>
             <button className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 rounded-full text-sm font-semibold transition-all">
                v1.0 (BETA)
             </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
