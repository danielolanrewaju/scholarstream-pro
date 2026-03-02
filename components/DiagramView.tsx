
import React, { useEffect, useRef } from 'react';

interface DiagramViewProps {
  code: string;
}

const DiagramView: React.FC<DiagramViewProps> = ({ code }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current && code) {
      // @ts-ignore
      mermaid.initialize({ startOnLoad: true, theme: 'neutral', securityLevel: 'loose' });
      containerRef.current.removeAttribute('data-processed');
      // @ts-ignore
      mermaid.contentLoaded();
    }
  }, [code]);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-8 flex flex-col items-center justify-center overflow-auto animate-fade-in shadow-sm min-h-[500px]">
      <div className="flex items-center gap-3 mb-8 self-start">
        <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg">
          <i className="fas fa-project-diagram"></i>
        </div>
        <h3 className="text-lg font-bold text-slate-800 tracking-tight">Concept Map Visualization</h3>
      </div>
      
      <div ref={containerRef} className="mermaid w-full flex justify-center">
        {code}
      </div>

      <div className="mt-8 pt-6 border-t border-slate-100 w-full flex justify-between items-center text-slate-400">
        <span className="text-xs font-bold uppercase tracking-widest">Interactive Hierarchy</span>
        <div className="flex gap-2">
            <button className="text-xs font-bold bg-slate-100 px-3 py-1.5 rounded-lg hover:bg-slate-200 transition-all"><i className="fas fa-download mr-1"></i> Save as SVG</button>
        </div>
      </div>
    </div>
  );
};

export default DiagramView;
