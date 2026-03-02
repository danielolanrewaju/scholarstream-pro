
import React, { useState, useEffect, useRef } from 'react';
import { PaperAnalysis } from '../types';
import { analyzeResearchPaper } from '../services/geminiService';
import FeedbackButtons from './FeedbackButtons';

const ResearchPaperMode: React.FC = () => {
  const [analyzedPapers, setAnalyzedPapers] = useState<PaperAnalysis[]>(() => {
    const stored = localStorage.getItem('scholarstream_papers');
    return stored ? JSON.parse(stored) : [];
  });
  const [activePaper, setActivePaper] = useState<PaperAnalysis | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('scholarstream_papers', JSON.stringify(analyzedPapers));
  }, [analyzedPapers]);

  const extractTextFromPDF = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    // @ts-ignore
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    
    // Scan first 15 pages maximum for efficiency
    const numPages = Math.min(pdf.numPages, 15);
    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(" ");
      fullText += pageText + "\n";
      setUploadProgress(Math.round((i / numPages) * 100));
    }
    return fullText;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const text = await extractTextFromPDF(file);
      const analysis = await analyzeResearchPaper(text);
      
      const newAnalysis: PaperAnalysis = {
        id: Date.now().toString(),
        fileName: file.name,
        summary: analysis.summary,
        keyConcepts: analysis.keyConcepts,
        relatedPapers: analysis.relatedPapers,
        timestamp: Date.now()
      };
      
      setAnalyzedPapers(prev => [newAnalysis, ...prev]);
      setActivePaper(newAnalysis);
    } catch (error) {
      alert("Error processing paper. Ensure it is a valid PDF.");
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  const handlePaperFeedback = (feedback: 'up' | 'down') => {
    if (!activePaper) return;
    const updated = { ...activePaper, feedback };
    setActivePaper(updated);
    setAnalyzedPapers(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  return (
    <div className="max-w-6xl mx-auto py-10 animate-slide-up pb-32">
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
        <div>
           <h2 className="text-4xl font-black text-slate-900 mb-2">Academic Lab</h2>
           <p className="text-slate-500 font-medium">Deep AI analysis of research papers and journals.</p>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="bg-blue-600 text-white px-10 py-5 rounded-3xl font-black tracking-widest shadow-2xl shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-4 disabled:opacity-50"
        >
          {isUploading ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-cloud-upload-alt"></i>}
          SCAN RESEARCH PDF
        </button>
        <input type="file" accept=".pdf" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
      </div>

      {isUploading && (
        <div className="mb-12 bg-white rounded-[3rem] p-12 border border-blue-100 neural-glow text-center">
           <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-8 text-3xl">
              <i className="fas fa-microchip animate-pulse"></i>
           </div>
           <h3 className="text-2xl font-black text-slate-900 mb-4">Neural Scanning Active</h3>
           <p className="text-slate-500 mb-8">Extracting semantic meaning and key concepts from your document...</p>
           <div className="max-w-md mx-auto h-3 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
           </div>
           <p className="mt-4 text-[10px] font-black text-blue-600 uppercase tracking-widest">{uploadProgress}% COMPLETE</p>
        </div>
      )}

      {!activePaper && !isUploading && (
        <div className="grid md:grid-cols-3 gap-8">
           {analyzedPapers.length === 0 ? (
             <div className="col-span-3 text-center py-32 bg-slate-50 rounded-[4rem] border-2 border-dashed border-slate-200">
                <i className="fas fa-flask text-5xl text-slate-200 mb-8 block"></i>
                <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No documents in the lab yet</p>
             </div>
           ) : (
             analyzedPapers.map(paper => (
               <button 
                 key={paper.id} 
                 onClick={() => setActivePaper(paper)}
                 className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left group"
               >
                 <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <i className="fas fa-file-alt"></i>
                 </div>
                 <h4 className="text-lg font-black text-slate-800 line-clamp-2 mb-2">{paper.fileName}</h4>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(paper.timestamp).toLocaleDateString()}</p>
                 <div className="mt-6 flex flex-wrap gap-2">
                    {paper.keyConcepts.slice(0, 2).map((c, i) => (
                      <span key={i} className="text-[9px] font-black bg-slate-50 px-2.5 py-1 rounded-lg text-slate-500 uppercase">{c}</span>
                    ))}
                 </div>
               </button>
             ))
           )}
        </div>
      )}

      {activePaper && !isUploading && (
        <div className="space-y-12 animate-slide-up">
           <button 
             onClick={() => setActivePaper(null)}
             className="flex items-center gap-3 text-slate-400 hover:text-blue-600 font-black text-xs uppercase tracking-widest transition-all"
           >
             <i className="fas fa-arrow-left"></i> Back to Archive
           </button>

           <div className="grid lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-10">
                 <div className="bg-white p-12 rounded-[4rem] border border-slate-100 shadow-2xl shadow-slate-200/50 relative">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-4">
                         <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                         <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Executive Summary</span>
                      </div>
                      <FeedbackButtons 
                        feedback={activePaper.feedback} 
                        onFeedback={handlePaperFeedback} 
                        size="sm"
                      />
                    </div>
                    <p className="text-xl text-slate-700 font-medium leading-[1.8] whitespace-pre-wrap">
                       {activePaper.summary}
                    </p>
                 </div>

                 <div className="bg-slate-900 p-12 rounded-[4rem] text-white">
                    <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-10">Neural Map: Key Concepts</h4>
                    <div className="grid sm:grid-cols-2 gap-6">
                       {activePaper.keyConcepts.map((concept, i) => (
                         <div key={i} className="flex items-start gap-4 bg-white/5 p-6 rounded-[2rem] border border-white/10">
                            <span className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-[10px] font-black flex-shrink-0">{i+1}</span>
                            <p className="text-sm font-bold pt-1">{concept}</p>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>

              <div className="space-y-10">
                 <div className="bg-blue-50 p-10 rounded-[3rem] border border-blue-100">
                    <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-8">Related Research Paths</h4>
                    <div className="space-y-4">
                       {activePaper.relatedPapers.map((paper, i) => (
                         <div key={i} className="bg-white p-6 rounded-2xl border border-blue-100 shadow-sm hover:shadow-md transition-all group cursor-pointer">
                            <p className="text-sm font-bold text-slate-800 mb-2 leading-snug group-hover:text-blue-600">{paper}</p>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest"><i className="fas fa-search-plus mr-1"></i> Suggested Inquiry</span>
                         </div>
                       ))}
                    </div>
                 </div>

                 <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm text-center">
                    <i className="fas fa-print text-slate-200 text-3xl mb-4 block"></i>
                    <p className="text-xs font-bold text-slate-500 mb-6">Export this analysis as an academic report.</p>
                    <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] tracking-widest uppercase hover:bg-black transition-all">
                       GENERATE PDF REPORT
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default ResearchPaperMode;
