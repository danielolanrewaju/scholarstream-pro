
import { GoogleGenAI, Type, Modality, LiveServerMessage } from "@google/genai";
import { GroundingChunk, Flashcard, QuizQuestion, RoadmapStep, GameData, TopicTheme } from "../types";

// Helper functions for audio encoding/decoding
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const getAI = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("Gemini API Key not found. Please set VITE_GEMINI_API_KEY in your environment.");
  }
  return new GoogleGenAI({ apiKey: apiKey as string });
};

// Generate educational imagery using gemini-3-pro-image-preview
export const generateConceptImage = async (prompt: string, aspectRatio: "1:1" | "16:9" | "9:16" = "1:1") => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: `A high-quality, scientifically accurate academic illustration or diagram of: ${prompt}. Professional lighting, 4k, educational style.` }],
      },
      config: {
        imageConfig: {
          aspectRatio,
          imageSize: "2K"
        },
        tools: [{ googleSearch: {} }],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated");
  } catch (error: any) {
    const errorMsg = typeof error === 'string' ? error : (error.message || JSON.stringify(error));
    if (errorMsg.includes("Requested entity was not found.") || errorMsg.includes("PERMISSION_DENIED") || errorMsg.includes("403")) {
      if ((window as any).aistudio?.openSelectKey) {
        await (window as any).aistudio.openSelectKey();
      }
    }
    console.error("Image Generation Error:", error);
    throw error;
  }
};

// Generate educational animations using veo-3.1-fast-generate-preview
export const generateConceptVideo = async (prompt: string, onProgress?: (msg: string) => void) => {
  const ai = getAI();
  try {
    onProgress?.("Initiating Veo Neural Engine...");
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: `Educational scientific animation showing: ${prompt}. Clean background, 3D medical/scientific style, 1080p.`,
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio: '16:9'
      }
    });

    const statusMessages = [
      "Optimizing light transport...",
      "Mapping semantic hierarchies...",
      "Rendering visual temporalities...",
      "Validating academic accuracy...",
      "Finalizing MP4 encoding..."
    ];
    let msgIndex = 0;

    while (!operation.done) {
      onProgress?.(statusMessages[msgIndex % statusMessages.length]);
      msgIndex++;
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed");
    
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error: any) {
    const errorMsg = typeof error === 'string' ? error : (error.message || JSON.stringify(error));
    if (errorMsg.includes("Requested entity was not found.") || errorMsg.includes("PERMISSION_DENIED") || errorMsg.includes("403")) {
      if ((window as any).aistudio?.openSelectKey) {
        await (window as any).aistudio.openSelectKey();
      }
    }
    console.error("Video Generation Error:", error);
    throw error;
  }
};

// Generate Mermaid.js code for structural visualization
export const generateDiagram = async (topic: string, content: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a Mermaid.js diagram code (flowchart TD or mindmap) that visualizes the relationship between concepts in the following text. 
      ONLY return the raw Mermaid code block contents, no markdown backticks, no explanatory text.
      Topic: ${topic}
      Content: ${content}`,
    });
    return (response.text?.replace(/```mermaid/g, '').replace(/```/g, '').trim()) || "graph TD\nNoViz[No visualization generated]";
  } catch (error) {
    console.error("Diagram Error:", error);
    return "graph TD\nError[Error generating visualization] --> Retry[Please try again]";
  }
};

// Suggest a visual theme based on the study topic
export const getTopicTheme = async (topic: string): Promise<TopicTheme> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Suggest a 2-color ambient theme (hex codes) for a focus session about: "${topic}". The colors should be calming and dark (appropriate for a dark mode study app).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            primary: { type: Type.STRING },
            secondary: { type: Type.STRING },
            mood: { type: Type.STRING }
          },
          required: ["primary", "secondary", "mood"]
        }
      }
    });
    return JSON.parse(response.text?.trim() || '{"primary": "#1e293b", "secondary": "#0f172a", "mood": "Calm"}');
  } catch (error) {
    return { primary: "#1e293b", secondary: "#0f172a", mood: "Calm" };
  }
};

// Extract metadata from source text using Google Search
export const extractMetadata = async (input: string): Promise<any> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find the academic source details for this search or URL: "${input}". 
      Return the metadata as a JSON-like structure within the text so it can be extracted.
      Required fields: title, authors, date, publisher, url, type (website, journal, or book).`,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });
    
    const text = response.text || "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch {
        return null;
      }
    }
    return null;
  } catch (error) {
    console.error("Extraction error:", error);
    return null;
  }
};

// Format citations in standard academic styles
export const formatCitation = async (details: any): Promise<{apa: string, mla: string, chicago: string, ieee: string, harvard: string}> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate academic citations in APA, MLA, Chicago, IEEE, and Harvard styles for the following source:
      Title: ${details.title}
      Authors: ${details.authors}
      Date: ${details.date}
      Publisher: ${details.publisher}
      URL: ${details.url}
      Type: ${details.type}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            apa: { type: Type.STRING },
            mla: { type: Type.STRING },
            chicago: { type: Type.STRING },
            ieee: { type: Type.STRING },
            harvard: { type: Type.STRING }
          },
          required: ["apa", "mla", "chicago", "ieee", "harvard"]
        }
      }
    });
    return JSON.parse(response.text?.trim() || "{}");
  } catch (error) {
    console.error("Citation Formatting Error:", error);
    return { apa: "Error", mla: "Error", chicago: "Error", ieee: "Error", harvard: "Error" };
  }
};

// Analyze academic paper text for summaries and concepts
export const analyzeResearchPaper = async (text: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Analyze this research paper text. Provide a professional summary, identify exactly 5 key concepts, and suggest 3 related research areas or potential paper titles.
      Text Snippet: ${text.substring(0, 15000)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            keyConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
            relatedPapers: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["summary", "keyConcepts", "relatedPapers"]
        }
      }
    });
    return JSON.parse(response.text?.trim() || "{}");
  } catch (error: any) {
    const errorMsg = typeof error === 'string' ? error : (error.message || JSON.stringify(error));
    if (errorMsg.includes("Requested entity was not found.") || errorMsg.includes("PERMISSION_DENIED") || errorMsg.includes("403")) {
      if ((window as any).aistudio?.openSelectKey) {
        await (window as any).aistudio.openSelectKey();
      }
    }
    console.error("Paper Analysis Error:", error);
    throw error;
  }
};

// Get grounded answers from Google Search with citation URLs
export const getGroundedAnswer = async (prompt: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "No response generated.";
    const chunks: GroundingChunk[] = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || []) as GroundingChunk[];
    
    const sources = chunks
      .filter(chunk => chunk.web)
      .map(chunk => ({
        title: chunk.web?.title || "Untitled Source",
        url: chunk.web?.uri || "#"
      }));

    return {
      text,
      sources: Array.from(new Map(sources.map(item => [item.url, item])).values())
    };
  } catch (error) {
    console.error("Research Error:", error);
    throw error;
  }
};

// Simplify academic text for a younger audience
export const simplifyForKids = async (text: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Explain this like I'm 7 years old. Use very simple words and fun metaphors. Keep it under 100 words: ${text}`,
    });
    return response.text || "";
  } catch (error) {
    console.error("ELI7 Error:", error);
    throw error;
  }
};

// Generate an interactive fill-in-the-blanks game
export const generateGame = async (topic: string, eli7: boolean = false): Promise<GameData> => {
  const ai = getAI();
  try {
    const prompt = eli7 
      ? `Create a simple "Fill in the Blanks" story for a 7-year-old about: ${topic}.`
      : `Create an academic "Fill in the Blanks" exercise about: ${topic}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            paragraph: { type: Type.STRING },
            correctWords: { type: Type.ARRAY, items: { type: Type.STRING } },
            distractors: { type: Type.ARRAY, items: { type: Type.STRING } },
            explanation: { type: Type.STRING }
          },
          required: ["paragraph", "correctWords", "distractors", "explanation"]
        }
      }
    });
    return JSON.parse(response.text?.trim() || "{}");
  } catch (error) {
    console.error("Game Generation Error:", error);
    throw error;
  }
};

// Create a training deck of flashcards
export const generateFlashcards = async (topic: string, content: string): Promise<Flashcard[]> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate 8 academic flashcards based on the following topic and content.
      Topic: ${topic}
      Content: ${content}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { type: Type.STRING }
            },
            required: ["question", "answer"]
          }
        }
      }
    });
    return JSON.parse(response.text?.trim() || "[]");
  } catch (error) {
    console.error("Flashcard Generation Error:", error);
    return [];
  }
};

// Create an academic quiz based on provided content
export const generateQuiz = async (topic: string, content: string): Promise<QuizQuestion[]> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a 5-question multiple-choice quiz about: ${topic}.
      Content: ${content}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ["question", "options", "correctIndex", "explanation"]
          }
        }
      }
    });
    return JSON.parse(response.text?.trim() || "[]");
  } catch (error) {
    console.error("Quiz Generation Error:", error);
    return [];
  }
};

// Summarize text for quick mastery
export const summarizeContent = async (text: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Summarize the following text. Provide a 2-sentence summary and 3 bullet points.
      Text: ${text}`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Summary Error:", error);
    throw error;
  }
};

// Generate a learning roadmap for a new topic
export const generateRoadmap = async (topic: string): Promise<RoadmapStep[]> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create a step-by-step learning roadmap for: ${topic}. Break it down into 5 stages.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              duration: { type: Type.STRING },
              concepts: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["title", "description", "duration", "concepts"]
          }
        }
      }
    });
    return JSON.parse(response.text?.trim() || "[]");
  } catch (error) {
    console.error("Roadmap Error:", error);
    throw error;
  }
};

// Perform text-to-speech using gemini-2.5-flash-preview-tts
export const speakText = async (text: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Summarize for reading: ${text.substring(0, 500)}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const bytes = decode(base64Audio);
      const buffer = await decodeAudioData(bytes, audioCtx, 24000, 1);
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);
      source.start();
    }
  } catch (error) {
    console.error("TTS Error:", error);
  }
};

// Connect to the Live API for voice-based academic tutoring
export async function connectToTutor(onTranscription: (text: string, isModel: boolean) => void, onInterrupted: () => void, context: string) {
  const ai = getAI();
  let nextStartTime = 0;
  const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const sources = new Set<AudioBufferSourceNode>();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

  const sessionPromise = ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks: {
      onopen: () => {
        const source = inputAudioContext.createMediaStreamSource(stream);
        const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
        scriptProcessor.onaudioprocess = (e) => {
          const inputData = e.inputBuffer.getChannelData(0);
          const int16 = new Int16Array(inputData.length);
          for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
          const base64 = encode(new Uint8Array(int16.buffer));
          sessionPromise.then(session => {
            session.sendRealtimeInput({ media: { data: base64, mimeType: 'audio/pcm;rate=16000' } });
          });
        };
        source.connect(scriptProcessor);
        scriptProcessor.connect(inputAudioContext.destination);
      },
      onmessage: async (message: any) => {
        if (message.serverContent?.outputTranscription) onTranscription(message.serverContent.outputTranscription.text, true);
        else if (message.serverContent?.inputTranscription) onTranscription(message.serverContent.inputTranscription.text, false);

        const audioBase64 = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
        if (audioBase64) {
          nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
          const bytes = decode(audioBase64);
          const buffer = await decodeAudioData(bytes, outputAudioContext, 24000, 1);
          const source = outputAudioContext.createBufferSource();
          source.buffer = buffer;
          source.connect(outputAudioContext.destination);
          source.addEventListener('ended', () => sources.delete(source));
          source.start(nextStartTime);
          nextStartTime += buffer.duration;
          sources.add(source);
        }

        if (message.serverContent?.interrupted) {
          for (const source of sources.values()) source.stop();
          sources.clear();
          nextStartTime = 0;
          onInterrupted();
        }
      },
      onerror: (e: any) => console.debug('Live API Error:', e),
      onclose: (e: any) => console.debug('Live API Closed:', e),
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } },
      systemInstruction: `You are an AI Academic Tutor. Context: ${context}`,
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    }
  });

  return {
    stop: async () => {
      const session = await sessionPromise;
      session.close();
      stream.getTracks().forEach(t => t.stop());
      inputAudioContext.close();
      outputAudioContext.close();
    }
  };
}
