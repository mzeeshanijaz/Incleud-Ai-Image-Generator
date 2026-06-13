import { useState, useEffect, useRef, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Image as ImageIcon, Download, Share2, Trash2, Github, ExternalLink, Plus, Loader2, Upload, X } from 'lucide-react';
import { generateAiImage } from './services/ai';
import { GeneratedImage, GENERATION_STYLES, ASPECT_RATIOS } from './types';

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState(GENERATION_STYLES[1].name);
  const [selectedRatio, setSelectedRatio] = useState<'1:1' | '3:4' | '4:3' | '9:16' | '16:9'>('1:1');
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageMime, setSelectedImageMime] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('dreamcanvas_images');
    if (saved) {
      try {
        setImages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load images", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('dreamcanvas_images', JSON.stringify(images));
  }, [images]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const url = await generateAiImage({
        prompt: prompt.trim(),
        base64Image: selectedImage || undefined,
        mimeType: selectedImageMime || undefined,
        aspectRatio: selectedRatio,
        style: selectedStyle,
      });
      const newImage: GeneratedImage = {
        id: Math.random().toString(36).substring(7),
        url,
        prompt: prompt.trim(),
        timestamp: Date.now(),
        aspectRatio: selectedRatio,
        style: selectedStyle,
      };
      setImages([newImage, ...images]);
    } catch (err: any) {
      setError(err?.message || "Something went wrong.");
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteImage = (id: string) => {
    setImages(images.filter(img => img.id !== id));
  };

  const downloadImage = (url: string, name: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `dreamcanvas-${Date.now()}.png`;
    link.click();
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("Image is too large. Max size is 10MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setSelectedImageMime(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-surface-base">
      {/* Header Navigation */}
      <nav className="h-16 border-b border-border-main bg-white flex items-center justify-between px-8 z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand rounded-sm flex items-center justify-center text-white font-bold">I</div>
          <span className="text-lg font-semibold tracking-tight">Incleud AI <span className="text-text-muted font-normal text-sm">v1.2</span></span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#" className="text-sm font-medium text-text-muted hover:text-brand transition-colors">Documentation</a>
          <button className="flex items-center gap-2 text-sm font-medium text-text-muted hover:text-brand">
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Share Gallery</span>
          </button>
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200"></div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar: Controls */}
        <aside className="w-80 border-r border-border-main bg-white p-6 flex flex-col justify-between shrink-0 overflow-y-auto">
          <div className="space-y-6">
            <div>
              <label className="section-label">Source Image (Optional)</label>
              {!selectedImage ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-border-main rounded-md flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-slate-50 transition-colors group"
                >
                  <Upload className="w-6 h-6 text-text-muted group-hover:text-brand transition-colors" />
                  <span className="text-[10px] uppercase tracking-widest font-bold text-text-muted">Upload & Edit</span>
                </div>
              ) : (
                <div className="relative w-full h-32 rounded-md overflow-hidden border border-border-main">
                  <img src={selectedImage} className="w-full h-full object-cover" />
                  <button 
                    onClick={() => { setSelectedImage(null); setSelectedImageMime(null); }}
                    className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
              />
            </div>

            <div>
              <label className="section-label">Prompt Input</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe your vision..."
                className="input-field h-32 resize-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.metaKey) handleGenerate();
                }}
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="section-label">Style Preset</label>
                <div className="grid grid-cols-2 gap-2">
                  {GENERATION_STYLES.slice(0, 6).map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.name)}
                      className={selectedStyle === style.name ? "btn-secondary-active" : "btn-secondary"}
                    >
                      {style.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="section-label">Aspect Ratio</label>
                <div className="flex gap-2">
                  {ASPECT_RATIOS.slice(0, 3).map((ratio) => (
                    <button
                      key={ratio.id}
                      onClick={() => setSelectedRatio(ratio.id as any)}
                      className={`flex-1 ${selectedRatio === ratio.id ? "btn-secondary-active" : "btn-secondary"}`}
                    >
                      {ratio.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-[11px] text-red-600 border border-red-100 rounded-md">
                {error}
              </div>
            )}
          </div>

          <button
            disabled={isGenerating || !prompt.trim()}
            onClick={handleGenerate}
            className="btn-primary w-full mt-6"
          >
            {isGenerating ? "Processing..." : "Generate Image"}
          </button>
        </aside>

        {/* Canvas / Results Area */}
        <main className="flex-1 p-8 flex flex-col gap-6 overflow-y-auto bg-slate-50">
          
          {/* Main Active Generation Area */}
          <div className="flex-1 bg-white border border-border-main rounded-xl overflow-hidden relative shadow-sm min-h-[400px]">
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.div
                  key="loader"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center p-12 bg-gradient-to-tr from-indigo-50/50 to-white"
                >
                  <div className="w-full h-full border border-slate-100 bg-slate-50/50 rounded-lg flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-300 via-transparent to-transparent"></div>
                    <div className="z-10 text-center">
                      <div className="w-20 h-20 border-2 border-brand/20 border-dashed rounded-full mx-auto mb-4 flex items-center justify-center">
                        <motion.div
                          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="w-10 h-10 bg-brand rounded-full"
                        />
                      </div>
                      <p className="text-brand font-medium">Synthesizing image...</p>
                      <p className="text-text-muted text-[10px] mt-1 tracking-widest uppercase">Estimated time: 10s</p>
                    </div>
                  </div>
                </motion.div>
              ) : images.length > 0 ? (
                <motion.div
                  key="latest"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full h-full group"
                >
                  <img
                    src={images[0].url}
                    alt={images[0].prompt}
                    className="w-full h-full object-contain bg-slate-900/5"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 flex gap-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => downloadImage(images[0].url, images[0].prompt)} className="p-2 bg-white/90 rounded-md shadow-sm hover:bg-white text-text-main"><Download className="w-4 h-4" /></button>
                    <button onClick={() => deleteImage(images[0].id)} className="p-2 bg-white/90 rounded-md shadow-sm hover:bg-red-50 text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-4 bg-white/80 backdrop-blur-sm border-t border-border-main translate-y-full group-hover:translate-y-0 transition-transform">
                    <p className="text-xs text-text-muted leading-relaxed italic">"{images[0].prompt}"</p>
                  </div>
                </motion.div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
                  <div className="text-center opacity-20">
                    <ImageIcon className="w-16 h-16 mx-auto mb-4" />
                    <p className="text-sm font-medium uppercase tracking-widest">Awaiting prompt</p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Recent Variations Area */}
          <div className="h-48 shrink-0 flex flex-col gap-3">
            <div className="flex justify-between items-end">
              <h3 className="section-label">Recent Variations</h3>
              <span className="text-[10px] text-brand font-semibold cursor-pointer hover:underline">View History</span>
            </div>
            <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 flex-1">
              {images.slice(1, 9).map((img) => (
                <motion.div
                  key={img.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white border border-border-main rounded-lg overflow-hidden group cursor-pointer relative aspect-square shadow-sm hover:ring-2 hover:ring-brand/20 transition-all"
                  onClick={() => {
                    // Pull to front (swap technique)
                    const newImages = [...images];
                    const idx = newImages.findIndex(i => i.id === img.id);
                    const item = newImages.splice(idx, 1)[0];
                    newImages.unshift(item);
                    setImages(newImages);
                  }}
                >
                  <img src={img.url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-brand/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>
              ))}
              {/* Fillers to maintain grid symmetry if few images */}
              {Array.from({ length: Math.max(0, 4 - images.slice(1).length) }).map((_, i) => (
                <div key={`filler-${i}`} className="bg-slate-100/50 border border-slate-200 border-dashed rounded-lg" />
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Status Bar */}
      <footer className="h-8 border-t border-border-main bg-white px-8 flex items-center justify-between shrink-0">
        <div className="flex gap-6 text-[10px] text-text-muted font-medium">
          <span className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isGenerating ? 'bg-amber-400 animate-pulse' : 'bg-green-500'}`}></div> 
            {isGenerating ? 'Computing' : 'System Ready'}
          </span>
          <span>Latency: 242ms</span>
          <span className="hidden sm:inline">Engine: Gemini-2.5-F</span>
        </div>
        <div className="text-[10px] text-text-muted">
          &copy; 2024 Incleud Technical Systems
        </div>
      </footer>
    </div>
  );
}
