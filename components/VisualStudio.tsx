
import React, { useState } from 'react';
import { generateConceptImage, generateConceptVideo } from '../services/geminiService';

const VisualStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [type, setType] = useState<'image' | 'video'>('image');
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16">("1:1");
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [loadingMsg, setLoadingMsg] = useState('');
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const checkAndGenerate = async () => {
    // Check for API key selection as required for Pro/Veo models
    // @ts-ignore
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      // Fix: Trigger selection and proceed immediately to app to avoid race condition as per guidelines
      // @ts-ignore
      window.aistudio.openSelectKey();
    }

    if (!prompt.trim()) return;
    setStatus('loading');
    setLoadingMsg(type === 'video' ? 'Initializing Neural Engine...' : 'Synthesizing Academic Illustration...');

    try {
      let url = '';
      if (type === 'image') {
        url = await generateConceptImage(prompt, aspectRatio);
      } else {
        url = await generateConceptVideo(prompt, (msg) => setLoadingMsg(msg));
      }
      setResultUrl(url);
      setStatus('success');
    } catch (error: any) {
      console.error(error);
      const errorMsg = typeof error === 'string' ? error : (error.message || JSON.stringify(error));
      // Fix: Reset key selection state and prompt again if requested entity was not found or permission denied
      if (errorMsg.includes("Requested entity was not found.") || errorMsg.includes("PERMISSION_DENIED") || errorMsg.includes("403")) {
         // @ts-ignore
         if (window.aistudio?.openSelectKey) {
           // @ts-ignore
           window.aistudio.openSelectKey();
         }
      }
      setStatus('error');
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-10 animate-slide-up space-y-12 pb-32">
      <div className="text-center space-y-4">
        <h2 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-dark-text tracking-tighter">Visual Concept Lab</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium max-w-2xl mx-auto">
          Transform complex theories into high-fidelity diagrams or educational animations using Gemini 3 & Veo.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-12 items-start">
        {/* Controls */}
        <div className="lg:col-span-5 bg-white dark:bg-dark-card p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-10">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
                <i className="fas fa-brain text-xs"></i>
              </div>
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Studio Config</h3>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Target Concept</label>
              <textarea 
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="e.g. The structure of a DNA double helix showing base pairs..."
                className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl p-5 font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600 h-32 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setType('image')}
                className={`py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${type === 'image' ? 'bg-blue-600 text-white shadow-xl' : 'bg-slate-50 dark:bg-slate-800 text-slate-400'}`}
              >
                <i className="fas fa-image mr-2"></i> Hi-Res Diagram
              </button>
              <button 
                onClick={() => setType('video')}
                className={`py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${type === 'video' ? 'bg-blue-600 text-white shadow-xl' : 'bg-slate-50 dark:bg-slate-800 text-slate-400'}`}
              >
                <i className="fas fa-video mr-2"></i> Explainer Video
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Aspect Ratio</label>
              <div className="flex gap-2">
                {(["1:1", "16:9", "9:16"] as const).map(ratio => (
                  <button 
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`flex-grow py-3 rounded-xl font-bold text-xs transition-all border-2 ${aspectRatio === ratio ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600' : 'border-slate-50 dark:border-slate-800 text-slate-400'}`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-50 dark:border-slate-800">
             <button 
               onClick={checkAndGenerate}
               disabled={status === 'loading' || !prompt.trim()}
               className="w-full bg-slate-900 dark:bg-slate-800 text-white py-6 rounded-[2rem] font-black tracking-[0.2em] shadow-2xl hover:bg-black dark:hover:bg-slate-700 transition-all disabled:opacity-50 flex items-center justify-center gap-4"
             >
               {status === 'loading' ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-sparkles"></i>}
               {status === 'loading' ? 'PROCESSING...' : 'GENERATE ASSET'}
             </button>
             <p className="mt-4 text-[9px] text-center text-slate-400 font-bold uppercase tracking-widest">
               Powered by Gemini 3 Pro & Veo 3.1
             </p>
          </div>
        </div>

        {/* Output Canvas */}
        <div className="lg:col-span-7 h-full">
           <div className={`relative w-full aspect-video rounded-[4rem] overflow-hidden border-8 border-white dark:border-dark-card shadow-3xl bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center ${status === 'loading' ? 'neural-scanning' : ''}`}>
              {status === 'idle' && (
                <div className="text-center space-y-6 max-w-sm px-8">
                   <div className="w-24 h-24 bg-white dark:bg-dark-card rounded-full flex items-center justify-center mx-auto text-slate-200 dark:text-slate-700 shadow-inner">
                      <i className="fas fa-layer-group text-4xl"></i>
                   </div>
                   <p className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-[10px]">Studio Canvas Ready</p>
                   <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">Input a concept to begin the neural synthesis of your academic visual assets.</p>
                </div>
              )}

              {status === 'loading' && (
                <div className="text-center space-y-12 animate-pulse">
                   <div className="relative w-32 h-32 mx-auto">
                      <div className="absolute inset-0 bg-blue-600/20 rounded-full animate-ping"></div>
                      <div className="relative bg-blue-600 w-32 h-32 rounded-full flex items-center justify-center text-white text-4xl shadow-2xl">
                         <i className={`fas ${type === 'video' ? 'fa-video' : 'fa-image'}`}></i>
                      </div>
                   </div>
                   <div className="space-y-4">
                      <h4 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{loadingMsg}</h4>
                      <p className="text-xs font-black text-blue-600 uppercase tracking-widest">Conceptualizing Visual Logic...</p>
                   </div>
                </div>
              )}

              {status === 'success' && resultUrl && (
                <div className="w-full h-full relative group">
                  {type === 'image' ? (
                    <img src={resultUrl} className="w-full h-full object-contain" alt="Generated Concept" />
                  ) : (
                    <video src={resultUrl} className="w-full h-full object-contain" controls autoPlay loop />
                  )}
                  <div className="absolute bottom-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                     <a 
                       href={resultUrl} 
                       download={`scholarstream-${type}-${Date.now()}`}
                       className="bg-white/10 backdrop-blur-xl text-white px-8 py-4 rounded-2xl border border-white/20 font-black text-xs tracking-widest hover:bg-white/20 transition-all flex items-center gap-3"
                     >
                       <i className="fas fa-download"></i> SAVE TO REPOSITORY
                     </a>
                  </div>
                </div>
              )}

              {status === 'error' && (
                <div className="text-center space-y-6">
                   <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto text-red-500">
                      <i className="fas fa-exclamation-triangle text-2xl"></i>
                   </div>
                   <p className="text-red-500 font-black text-xs uppercase tracking-widest">Generation Failed</p>
                   <button onClick={checkAndGenerate} className="text-blue-600 font-bold text-sm underline">Retry Connection</button>
                </div>
              )}
           </div>

           <div className="mt-8 flex gap-4">
              <div className="flex-grow bg-blue-50 dark:bg-blue-900/10 p-6 rounded-3xl border border-blue-100 dark:border-blue-900/30 flex items-center gap-6">
                 <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm">
                    <i className="fas fa-shield-halved"></i>
                 </div>
                 <div>
                    <h5 className="text-xs font-black text-blue-600 uppercase tracking-widest">Accuracy Grounding</h5>
                    <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-1">Cross-referencing search patterns to ensure visual structures align with current academic consensus.</p>
                 </div>
              </div>
           </div>
        </div>
      </div>

      <style>{`
        .neural-scanning {
          background-image: radial-gradient(circle at center, transparent 0%, rgba(59, 130, 246, 0.05) 100%);
          background-size: 20px 20px;
          animation: scan 2s linear infinite;
        }
        @keyframes scan {
          0% { background-position: 0 0; }
          100% { background-position: 20px 20px; }
        }
      `}</style>
    </div>
  );
};

export default VisualStudio;
