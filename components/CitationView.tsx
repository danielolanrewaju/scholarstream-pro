
import React, { useState, useEffect } from 'react';
import { Citation } from '../types';
import { formatCitation, extractMetadata } from '../services/geminiService';

const CitationView: React.FC = () => {
  const [smartInput, setSmartInput] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  
  const [form, setForm] = useState<Omit<Citation, 'id' | 'timestamp'>>({
    title: '',
    authors: '',
    date: '',
    publisher: '',
    url: '',
    type: 'website'
  });

  const [savedCitations, setSavedCitations] = useState<Citation[]>(() => {
    const stored = localStorage.getItem('scholarstream_citations');
    // Fix: Explicitly cast JSON.parse result to Citation[] to avoid unknown type issues
    return (stored ? JSON.parse(stored) : []) as Citation[];
  });
  const [previews, setPreviews] = useState<{ apa: string; mla: string; chicago: string; ieee: string; harvard: string } | null>(null);
  const [isFormatting, setIsFormatting] = useState(false);

  useEffect(() => {
    localStorage.setItem('scholarstream_citations', JSON.stringify(savedCitations));
  }, [savedCitations]);

  const handleSmartCite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!smartInput.trim() || isExtracting) return;
    setIsExtracting(true);
    const metadata = await extractMetadata(smartInput);
    if (metadata) {
      setForm({
        title: metadata.title || '',
        authors: metadata.authors || '',
        date: metadata.date || '',
        publisher: metadata.publisher || '',
        url: metadata.url || smartInput,
        type: metadata.type || 'website'
      });
    }
    setIsExtracting(false);
    setSmartInput('');
  };

  const handleFormat = async () => {
    if (!form.title) return;
    setIsFormatting(true);
    const result = await formatCitation(form);
    setPreviews(result);
    setIsFormatting(false);
  };

  const handleSave = () => {
    const newCitation: Citation = {
      ...form,
      id: Date.now().toString(),
      timestamp: Date.now()
    };
    setSavedCitations(prev => [newCitation, ...prev]);
    // Optionally keep form to allow further formatting
  };

  const copyToClipboard = (text: string, key: string) => {
    // Fix: Ensure text is treated as a string for clipboard operations
    navigator.clipboard.writeText(String(text));
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto py-10 animate-slide-up space-y-12 pb-32">
      <div className="text-center space-y-4">
         <h2 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-dark-text tracking-tighter">Citation Engine</h2>
         <p className="text-slate-500 dark:text-slate-400 font-medium max-w-2xl mx-auto">
           Paste a URL or a paper title below. Our AI will automatically extract the metadata and format your citations in seconds.
         </p>
      </div>

      {/* Smart Search Bar */}
      <div className="max-w-3xl mx-auto">
        <form onSubmit={handleSmartCite} className="relative group">
           <div className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-500">
             <i className={`fas ${isExtracting ? 'fa-circle-notch animate-spin' : 'fa-wand-magic-sparkles'} text-xl`}></i>
           </div>
           <input 
             value={smartInput}
             onChange={e => setSmartInput(e.target.value)}
             placeholder="Paste URL or Source Title for Auto-Citation..."
             className="w-full bg-white dark:bg-dark-card border-2 border-slate-100 dark:border-slate-800 rounded-[2.5rem] pl-16 pr-4 py-6 font-bold text-slate-700 dark:text-slate-200 shadow-2xl shadow-slate-200/50 dark:shadow-none focus:border-blue-500 focus:ring-0 transition-all text-lg"
           />
           <button 
             type="submit"
             disabled={isExtracting || !smartInput.trim()}
             className="absolute right-3 top-3 bottom-3 bg-blue-600 text-white px-8 rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all disabled:opacity-50"
           >
             AUTO-CITE
           </button>
        </form>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 items-start">
        {/* Manual Input Form */}
        <div className="bg-white dark:bg-dark-card p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
               <i className="fas fa-edit text-xs"></i>
             </div>
             <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Source Details</h3>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 block">Source Title</label>
              <input 
                value={form.title} 
                onChange={e => setForm({...form, title: e.target.value})}
                placeholder="The Impact of AI on Modern Education"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl px-5 py-4 font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 block">Authors</label>
              <input 
                value={form.authors} 
                onChange={e => setForm({...form, authors: e.target.value})}
                placeholder="Jane Doe, John Smith"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl px-5 py-4 font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 block">Year/Date</label>
              <input 
                value={form.date} 
                onChange={e => setForm({...form, date: e.target.value})}
                placeholder="2024"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl px-5 py-4 font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 block">Publisher/Journal</label>
              <input 
                value={form.publisher} 
                onChange={e => setForm({...form, publisher: e.target.value})}
                placeholder="Oxford University Press"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl px-5 py-4 font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 block">Source Type</label>
              <select 
                value={form.type} 
                onChange={e => setForm({...form, type: e.target.value as any})}
                className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl px-5 py-4 font-bold text-slate-700 dark:text-slate-200 appearance-none"
              >
                <option value="website">Website</option>
                <option value="journal">Journal</option>
                <option value="book">Book</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 block">URL</label>
              <input 
                value={form.url} 
                onChange={e => setForm({...form, url: e.target.value})}
                placeholder="https://example.com/paper"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl px-5 py-4 font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600"
              />
            </div>
          </div>
          
          <div className="flex gap-4">
             <button 
               onClick={handleFormat}
               disabled={!form.title || isFormatting}
               className="flex-grow bg-slate-900 dark:bg-slate-800 text-white py-5 rounded-2xl font-black tracking-widest shadow-xl hover:bg-black dark:hover:bg-slate-700 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
             >
               {isFormatting ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-magic"></i>}
               GENERATE FORMATS
             </button>
             <button 
               onClick={handleSave}
               disabled={!form.title}
               className="bg-emerald-500 text-white px-6 rounded-2xl font-black hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100 dark:shadow-none"
               title="Save to Library"
             >
               <i className="fas fa-bookmark"></i>
             </button>
          </div>
        </div>

        {/* Previews & Output */}
        <div className="space-y-8">
          {previews ? (
            <div className="bg-slate-900 rounded-[3rem] p-10 text-white space-y-8 animate-slide-up border-4 border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black tracking-tight">AI Generated Previews</h3>
                <span className="bg-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Valid Formats</span>
              </div>
              
              <div className="space-y-6 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
                {Object.entries(previews).map(([style, text]) => (
                  <div key={style} className="space-y-3 group">
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">{(style as string).toUpperCase()} Style</span>
                       <button 
                        onClick={() => copyToClipboard(text as string, style as string)} 
                        className={`text-[10px] font-black uppercase transition-all flex items-center gap-2 ${copiedKey === style ? 'text-emerald-400' : 'text-blue-400 hover:text-white opacity-0 group-hover:opacity-100'}`}
                       >
                         {copiedKey === style ? <><i className="fas fa-check"></i> Copied!</> : <><i className="fas fa-copy"></i> Copy</>}
                       </button>
                    </div>
                    <p className="bg-white/5 p-5 rounded-2xl text-sm font-medium border border-white/10 leading-relaxed italic transition-colors hover:bg-white/10">
                      {text as string}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-16 bg-slate-50 dark:bg-dark-card rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800 text-center space-y-4">
               <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-200 dark:text-slate-700 shadow-inner">
                 <i className="fas fa-quote-right text-3xl"></i>
               </div>
               <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest text-[10px]">Preview Area</p>
               <p className="text-slate-400 dark:text-slate-500 text-sm font-medium max-w-xs">Your academic citations will appear here after you input or auto-extract metadata.</p>
            </div>
          )}

          {/* History / Library */}
          {savedCitations.length > 0 && (
            <div className="space-y-4">
               <div className="flex items-center justify-between">
                  <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Recent Library ({savedCitations.length})</h4>
                  <button 
                    onClick={() => setSavedCitations([])}
                    className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors"
                  >
                    Clear All
                  </button>
               </div>
               <div className="grid sm:grid-cols-1 gap-3">
                 {savedCitations.slice(0, 5).map(cite => (
                   <button 
                    key={cite.id as string} 
                    onClick={() => {
                      // Fix: Destructure to ensure the state update matches the Omit type precisely
                      const { id, timestamp, ...rest } = cite;
                      setForm(rest);
                    }}
                    className="bg-white dark:bg-dark-card p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-left hover:shadow-lg hover:border-blue-200 dark:hover:border-blue-900 transition-all group"
                   >
                     <div className="flex items-center gap-4 overflow-hidden">
                        <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-all flex-shrink-0">
                           <i className={`fas ${cite.type === 'book' ? 'fa-book' : cite.type === 'journal' ? 'fa-flask' : 'fa-globe'} text-xs`}></i>
                        </div>
                        <div className="truncate">
                          <p className="text-xs font-black text-slate-800 dark:text-dark-text truncate leading-tight">{cite.title}</p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">{cite.authors} • {cite.date}</p>
                        </div>
                     </div>
                     <i className="fas fa-chevron-right text-[10px] text-slate-200 group-hover:text-blue-500 transition-all ml-4"></i>
                   </button>
                 ))}
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CitationView;
