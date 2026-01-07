import { useState, useEffect, useCallback, useRef } from 'react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/themes/prism-tomorrow.css';

import { 
  Download, Code2, Copy, Check, 
  Smartphone, Monitor, Tablet, Share2, Sun, Moon, RotateCw, Loader2, Layout
} from 'lucide-react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import LZString from 'lz-string';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

import { compileCode } from './utils/compiler';
import { generatePreviewHtml } from './utils/templates';
import { DEVICES, Device } from './utils/devices';

// --- Default Code ---
const DEFAULT_CODE = `import React, { useState } from 'react';
import { Heart, ThumbsUp } from 'lucide-react';

const App = () => {
  const [likes, setLikes] = useState(0);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-800 font-sans p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 max-w-sm w-full text-center">
        <div className="w-16 h-16 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <Heart size={32} fill="currentColor" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Code Snap Preview</h1>
        <p className="text-slate-500 mb-8">
          Paste your component code and see it come to life in a new tab!
        </p>
        
        <button 
          onClick={() => setLikes(l => l + 1)}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <ThumbsUp size={20} />
          <span>Like ({likes})</span>
        </button>
      </div>
    </div>
  );
};

export default App;
`;

// --- Components ---

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [isCopied, setIsCopied] = useState(false);
  const [isShareCopied, setIsShareCopied] = useState(false);
  
  // Preview State
  const [previewHtml, setPreviewHtml] = useState('');
  const [isCompiling, setIsCompiling] = useState(false);
  const [autoRun, setAutoRun] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  
  // Device State
  const [selectedDevice, setSelectedDevice] = useState<Device>(DEVICES[0]);
  const [scale, setScale] = useState(1);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  // --- Initialization: Load from Hash ---
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#code=')) {
      try {
        const compressed = hash.replace('#code=', '');
        const decompressed = LZString.decompressFromEncodedURIComponent(compressed);
        if (decompressed) {
          setCode(decompressed);
        }
      } catch (e) {
        console.error('Failed to load code from URL', e);
      }
    }
  }, []);

  // --- Auto Run / Debounce Compilation ---
  useEffect(() => {
    if (!autoRun) return;

    setIsCompiling(true);
    const timer = setTimeout(() => {
      runCompile();
    }, 800); // Debounce 800ms

    return () => clearTimeout(timer);
  }, [code, autoRun]);

  const runCompile = useCallback(() => {
    setIsCompiling(true);
    setTimeout(() => { // Simulate tiny compilation delay for UI feedback
        try {
            const compiled = compileCode(code);
            // Inject dark mode class if needed
            let html = generatePreviewHtml(compiled);
            if (darkMode) {
                // Simple hack to add 'dark' class to html tag in iframe
                html = html.replace('<html lang="en">', '<html lang="en" class="dark">');
            }
            setPreviewHtml(html);
        } catch (e) {
            console.error(e);
        } finally {
            setIsCompiling(false);
        }
    }, 100);
  }, [code, darkMode]);

  // --- Auto Scale Logic ---
  useEffect(() => {
    if (!previewContainerRef.current) return;
    
    // If responsive, always scale 1
    if (selectedDevice.type === 'responsive') {
        setScale(1);
        return;
    }
    
    const container = previewContainerRef.current;
    const updateScale = () => {
        const { width: containerWidth, height: containerHeight } = container.getBoundingClientRect();
        const padding = 40; // Padding around device
        const availableWidth = containerWidth - padding;
        const availableHeight = containerHeight - padding;
        
        const devWidth = selectedDevice.width as number;
        const devHeight = selectedDevice.height as number;

        const scaleX = availableWidth / devWidth;
        const scaleY = availableHeight / devHeight;
        
        // Use the smaller scale to fit
        let newScale = Math.min(scaleX, scaleY);
        
        if (newScale > 1) newScale = 1; // Don't upscale for now
        
        setScale(newScale);
    };
    
    const observer = new ResizeObserver(updateScale);
    observer.observe(container);
    updateScale(); // Initial call
    
    return () => observer.disconnect();
  }, [selectedDevice]);


  // --- Actions ---

  const handleCopyHtml = async () => {
    const compiled = compileCode(code);
    const html = generatePreviewHtml(compiled);
    try {
      await navigator.clipboard.writeText(html);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      alert('Failed to copy HTML');
    }
  };

  const handleShare = async () => {
    const compressed = LZString.compressToEncodedURIComponent(code);
    const url = `${window.location.origin}${window.location.pathname}#code=${compressed}`;
    try {
        await navigator.clipboard.writeText(url);
        window.location.hash = `code=${compressed}`;
        setIsShareCopied(true);
        setTimeout(() => setIsShareCopied(false), 2000);
    } catch (err) {
        alert('Failed to copy URL');
    }
  };

  const handleDownload = () => {
    const compiled = compileCode(code);
    const html = generatePreviewHtml(compiled);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-slate-200 font-sans overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b border-slate-800 flex items-center justify-between px-4 bg-slate-950 shrink-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white">
            <Code2 size={20} />
          </div>
          <span className="font-bold text-lg tracking-tight hidden md:inline">CodeSnap<span className="text-indigo-400">.io</span></span>
        </div>

        <div className="flex items-center gap-2">
           {/* Auto Run Toggle */}
           <button 
             onClick={() => setAutoRun(!autoRun)}
             className={cn(
                "flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border",
                autoRun ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-slate-800 text-slate-400 border-transparent hover:bg-slate-700"
             )}
           >
             <RotateCw size={14} className={cn(isCompiling && "animate-spin")} />
             <span>{autoRun ? "Auto Run" : "Manual"}</span>
           </button>

           <div className="w-px h-5 bg-slate-800 mx-1"></div>

           <button onClick={handleShare} className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            {isShareCopied ? <Check size={14} className="text-emerald-500" /> : <Share2 size={14} />}
            <span>{isShareCopied ? "Copied Link!" : "Share"}</span>
          </button>

           <button onClick={handleCopyHtml} className="hidden md:flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            {isCopied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
            <span>{isCopied ? "Copied HTML!" : "Copy HTML"}</span>
          </button>
          
          <button onClick={handleDownload} className="hidden md:flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors shadow-lg shadow-indigo-500/20">
            <Download size={14} />
            <span>Export</span>
          </button>
        </div>
      </header>

      {/* Main Content: Split View */}
      <PanelGroup direction="horizontal" className="flex-1 overflow-hidden">
        
        {/* Editor Panel */}
        <Panel defaultSize={50} minSize={20} className="flex flex-col border-r border-slate-800 bg-[#1d1f21]">
            <div className="flex-1 overflow-auto custom-scrollbar relative">
                <Editor
                    value={code}
                    onValueChange={setCode}
                    highlight={code => highlight(code, languages.tsx || languages.js, 'tsx')}
                    padding={24}
                    className="font-mono text-sm min-h-full"
                    style={{
                    fontFamily: '"Fira Code", "Fira Mono", monospace',
                    fontSize: 14,
                    backgroundColor: '#1d1f21',
                    minHeight: '100%'
                    }}
                    textareaClassName="focus:outline-none"
                />
            </div>
        </Panel>

        <PanelResizeHandle className="w-1.5 bg-slate-950 hover:bg-indigo-500 transition-colors flex items-center justify-center cursor-col-resize group z-20">
            <div className="h-8 w-1 rounded-full bg-slate-700 group-hover:bg-white transition-colors" />
        </PanelResizeHandle>

        {/* Preview Panel */}
        <Panel defaultSize={50} minSize={20} className="bg-slate-900/50 flex flex-col relative">
            
            {/* Preview Toolbar */}
            <div className="h-12 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-4 shrink-0">
                <div className="flex items-center gap-2">
                    {/* Device Selector */}
                    <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
                        {DEVICES.map(device => (
                            <button
                                key={device.name}
                                onClick={() => setSelectedDevice(device)}
                                className={cn(
                                    "p-1.5 rounded-md transition-all text-slate-400 hover:text-white relative group",
                                    selectedDevice.name === device.name && "bg-slate-800 text-indigo-400 shadow-sm"
                                )}
                                title={device.name}
                            >
                                {device.type === 'responsive' && <Layout size={16} />}
                                {device.type === 'mobile' && <Smartphone size={16} />}
                                {device.type === 'tablet' && <Tablet size={16} />}
                                {device.type === 'desktop' && <Monitor size={16} />}
                            </button>
                        ))}
                    </div>
                    <span className="text-xs text-slate-500 font-mono ml-2">
                        {selectedDevice.width} x {selectedDevice.height}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                     <button 
                        onClick={() => runCompile()}
                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                        title="Reload"
                     >
                        <RotateCw size={16} />
                     </button>
                     <button 
                        onClick={() => setDarkMode(!darkMode)}
                        className={cn(
                            "p-2 rounded-lg transition-colors",
                            darkMode ? "text-yellow-400 bg-yellow-400/10" : "text-slate-400 hover:text-white hover:bg-slate-800"
                        )}
                        title="Toggle Dark Mode"
                     >
                        {darkMode ? <Sun size={16} /> : <Moon size={16} />}
                     </button>
                </div>
            </div>

            {/* Preview Canvas */}
            <div 
                ref={previewContainerRef}
                className="flex-1 overflow-hidden relative flex items-center justify-center bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-slate-900"
            >
                {/* Device Frame */}
                <div 
                    style={{
                        width: selectedDevice.width,
                        height: selectedDevice.height,
                        transform: selectedDevice.type === 'responsive' ? 'none' : `scale(${scale})`,
                        transformOrigin: 'center center',
                        transition: 'width 0.3s, height 0.3s',
                    }}
                    className={cn(
                        "bg-white relative shadow-2xl transition-all duration-300 ease-in-out",
                        // Only add borders/radius if NOT responsive and NOT desktop (or handle responsive separately)
                        selectedDevice.type === 'responsive' ? "w-full h-full border-none rounded-none" : 
                        (selectedDevice.type !== 'desktop' ? "rounded-[3rem] border-8 border-slate-800 ring-1 ring-slate-900/50" : "rounded-lg border border-slate-800")
                    )}
                >
                     {/* Mobile Notch (Cosmetic) */}
                     {selectedDevice.type === 'mobile' && (
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-32 bg-slate-800 rounded-b-2xl z-20 pointer-events-none"></div>
                     )}

                    <iframe
                        title="preview"
                        srcDoc={previewHtml}
                        className={cn(
                            "w-full h-full bg-white transition-opacity duration-200",
                            selectedDevice.type === 'mobile' || selectedDevice.type === 'tablet' ? "rounded-[2.5rem]" : "rounded-none",
                            isCompiling ? "opacity-50" : "opacity-100"
                        )}
                        sandbox="allow-scripts allow-modals allow-same-origin"
                    />
                    
                    {/* Loading Overlay */}
                    {isCompiling && (
                        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                            <div className="bg-slate-900/80 backdrop-blur-sm p-3 rounded-xl shadow-lg border border-slate-700">
                                <Loader2 className="animate-spin text-indigo-500" size={24} />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Panel>
      </PanelGroup>
      
      {/* Footer Status */}
      <div className="h-6 bg-indigo-600 text-white text-[10px] px-2 flex items-center justify-center font-medium">
        <span>Made with ❤️ by Gemini • {Math.round(scale * 100)}% Zoom</span>
      </div>
    </div>
  );
}
