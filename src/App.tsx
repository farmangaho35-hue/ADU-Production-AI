import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Film, Clapperboard, MonitorPlay, Sparkles, MessageSquare, Download, ChevronRight, Loader2, Play, ImageIcon, X, Lightbulb, Box } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { generateFilmOutput, type FilmOutput } from './services/ai';

const MODES = [
  { id: 'cinematic', label: 'Cinematic Movie Mode', icon: Film, description: 'Hollywood & Netflix style' },
  { id: 'commercial', label: 'Commercial Ad Mode', icon: MonitorPlay, description: 'Apple, Nike style' },
  { id: 'viral', label: 'Viral Short Form Mode', icon: Sparkles, description: 'TikTok & Reels optimized' },
  { id: 'game', label: 'Game Trailer Mode', icon: Play, description: 'Epic action, fast cuts' },
  { id: 'anime', label: 'Anime Cinematic Mode', icon: Clapperboard, description: 'Realistic anime film style' },
  { id: 'apple', label: 'Minimal Apple UI Ads', icon: MonitorPlay, description: 'Clean, premium, modern' },
  { id: '3d-animation', label: '3D Animation Mode', icon: Box, description: 'Pixar, DreamWorks style' },
];

const TABS = [
  { id: 'script', label: 'Script' },
  { id: 'shotList', label: 'Shot List' },
  { id: 'aiPrompt', label: 'AI Prompt' },
  { id: 'commercialVersion', label: 'Commercial Version' },
];

const TIPS = [
  "A minimalist ad for a levitating coffee cup set in a brutalist concrete room, showcasing the morning light...",
  "A fast-paced sports drink commercial featuring a runner racing against a neon-lit bullet train...",
  "A suspenseful cinematic scene where a detective finds a glowing artifact in a rain-soaked alley...",
  "A viral short showing a time-lapse of a messy desk transforming into an aesthetic workspace in 3 seconds...",
  "An anime-style realistic shot of a street food vendor cooking under a giant paper lantern in a cyberpunk city...",
  "A high-end car commercial sweeping over a mountainous landscape at twilight..."
];

const GENRES = [
  "Surprise Me / Any",
  "Action & Adventure",
  "Love Story / Romance",
  "Horror / Thriller",
  "Sci-Fi / Cyberpunk",
  "Comedy / Entertaining",
  "Drama / Emotional",
  "Mystery / Suspense"
];

export default function App() {
  const [idea, setIdea] = useState("");
  const [mode, setMode] = useState(MODES[0].id);
  const [genre, setGenre] = useState(GENRES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<FilmOutput | null>(null);
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<{base64: string, mimeType: string} | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImagePreview(result);
      
      const [meta, base64Data] = result.split(',');
      const mimeType = meta.split(':')[1].split(';')[0];
      setImageFile({ base64: base64Data, mimeType });
    };
    reader.readAsDataURL(file);
  };

  const handleTipClick = () => {
    const randomTip = TIPS[Math.floor(Math.random() * TIPS.length)];
    setIdea(randomTip);
  };

  const handleGenerate = async () => {
    if (!idea.trim()) return;
    
    setIsGenerating(true);
    setError("");
    setResult(null);

    try {
      const output = await generateFilmOutput({
        idea,
        mode: MODES.find(m => m.id === mode)?.label || mode,
        genre: genre !== "Surprise Me / Any" ? genre : undefined,
        imageBase64: imageFile?.base64,
        imageMimeType: imageFile?.mimeType,
      });
      setResult(output);
      setActiveTab('script');
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] font-sans selection:bg-blue-200">
      {/* Header */}
      <header className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-black flex items-center justify-center">
              <Clapperboard className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold tracking-tight text-lg">ADU Production AI</span>
          </div>
          <a
            href="#"
            className="text-sm font-medium text-gray-500 hover:text-black transition-colors"
          >
            Help
          </a>
        </div>
      </header>

      <main className="pt-24 pb-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto space-y-12">
          
          {/* Main Input Section */}
          <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out fill-mode-both">
            <div className="text-center space-y-4 pt-12 pb-4">
              <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-balance">
                Direct your vision.<br />
                <span className="text-gray-400">Powered by AI.</span>
              </h1>
              <p className="text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto">
                Turn any idea into a full cinematic blueprint, ready for production.
              </p>
            </div>

            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 sm:p-8 space-y-8">
              {/* Idea Input */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="idea" className="block text-sm font-semibold tracking-tight text-gray-900">
                    Describe your idea
                  </label>
                  <button 
                    onClick={handleTipClick} 
                    className="text-xs font-semibold flex items-center gap-1.5 text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-full transition-all"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    Need Idea Tips?
                  </button>
                </div>
                <div className="relative bg-[#F5F5F7] rounded-2xl border border-transparent focus-within:border-blue-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all overflow-hidden group">
                  <textarea
                    id="idea"
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="E.g., A minimalist ad for a levitating coffee cup set in a brutalist concrete room..."
                    className="w-full h-32 p-4 text-lg bg-transparent border-0 resize-none focus:ring-0 outline-none placeholder:text-gray-400"
                  />
                  <div className="px-4 pb-3 flex items-center justify-between">
                    <div>
                      {imagePreview ? (
                        <div className="relative inline-block mt-2">
                          <img src={imagePreview} alt="Reference" className="h-12 w-12 object-cover rounded-lg border border-gray-200" />
                          <button 
                            onClick={() => {setImagePreview(null); setImageFile(null);}} 
                            className="absolute -top-2 -right-2 bg-white text-gray-500 hover:text-gray-900 rounded-full shadow border border-gray-100 p-0.5" 
                            title="Remove image"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors font-medium bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm hover:shadow"
                        >
                          <ImageIcon className="w-4 h-4" />
                          Add reference image
                        </button>
                      )}
                      <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Mode Selection */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold tracking-tight text-gray-900">
                  Style Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {MODES.map((m) => {
                    const Icon = m.icon;
                    const isSelected = mode === m.id;
                    return (
                      <motion.button
                        key={m.id}
                        onClick={() => setMode(m.id)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 400, damping: 17 }}
                        className={cn(
                          "flex items-start gap-3 p-4 rounded-2xl border text-left transition-colors duration-200",
                          isSelected 
                            ? "bg-black border-black text-white shadow-lg shadow-black/10" 
                            : "bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-900"
                        )}
                      >
                        <Icon className={cn("w-5 h-5 shrink-0 transition-colors", isSelected ? "text-white" : "text-gray-500")} />
                        <div>
                          <p className="font-semibold text-sm leading-none mb-1.5">{m.label}</p>
                          <p className={cn("text-xs transition-colors", isSelected ? "text-gray-300" : "text-gray-500")}>{m.description}</p>
                        </div>
                      </motion.button>
                    )
                  })}
                </div>
              </div>

              {/* Emotion / Genre Flow */}
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-3 pt-2"
              >
                <label className="block text-sm font-semibold tracking-tight text-gray-900">
                  Emotion / Genre Flow
                </label>
                <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-2 -mx-2 px-2">
                  {GENRES.map((g) => {
                    const isSelected = genre === g;
                    return (
                      <motion.button
                        key={g}
                        onClick={() => setGenre(g)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={cn(
                          "whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors border",
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20"
                            : "bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        )}
                      >
                        {g}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-end pt-2 gap-4">
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || !idea.trim()}
                  className={cn(
                    "w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-semibold text-white transition-all shadow-sm",
                    isGenerating || !idea.trim() 
                      ? "bg-gray-300 cursor-not-allowed text-gray-500" 
                      : "bg-blue-600 hover:bg-blue-700 hover:shadow-md hover:scale-[1.02] active:scale-[0.98]"
                  )}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      Generate Film
                      <Sparkles className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
            
            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-medium">
                {error}
              </div>
            )}
          </section>

          {/* Results Section */}
          <AnimatePresence mode="wait">
            {result && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden"
              >
                {/* Tabs */}
                <div className="flex overflow-x-auto hide-scrollbar border-b border-gray-100">
                  {TABS.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          "px-6 py-4 text-sm font-semibold whitespace-nowrap transition-colors relative",
                          isActive ? "text-blue-600" : "text-gray-500 hover:text-gray-900"
                        )}
                      >
                        {tab.label}
                        {isActive && (
                          <motion.div
                            layoutId="activeTabIndicator"
                            className="absolute bottom-0 inset-x-0 h-0.5 bg-blue-600"
                          />
                        )}
                      </button>
                    )
                  })}
                </div>

                {/* Content */}
                <div className="p-6 sm:p-10 prose prose-gray max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-p:leading-relaxed prose-a:text-blue-600">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="markdown-body">
                      {activeTab === 'script' && <ReactMarkdown>{result.script}</ReactMarkdown>}
                      {activeTab === 'shotList' && <ReactMarkdown>{result.shotList}</ReactMarkdown>}
                      {activeTab === 'aiPrompt' && <ReactMarkdown>{result.aiPrompt}</ReactMarkdown>}
                      {activeTab === 'commercialVersion' && <ReactMarkdown>{result.commercialVersion}</ReactMarkdown>}
                    </div>
                  </motion.div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

        </div>
      </main>
    </div>
  );
}
