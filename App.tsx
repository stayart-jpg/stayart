import React, { useState, useRef, useCallback } from 'react';
import { AppMode, ImageSize, ProcessingState } from './types';
import { editImageWithGemini, generateImageWithPro, fileToBase64 } from './services/geminiService';
import { 
  PhotoIcon, 
  SparklesIcon, 
  ArrowPathIcon, 
  CloudArrowUpIcon,
  PaintBrushIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/solid';

const App: React.FC = () => {
  // State
  const [mode, setMode] = useState<AppMode>(AppMode.EDIT);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<ImageSize>(ImageSize.SIZE_1K);
  
  const [processing, setProcessing] = useState<ProcessingState>({
    isLoading: false,
    error: null,
    step: ''
  });

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handlers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setGeneratedImage(null); // Clear previous result
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setGeneratedImage(null);
    }
  };

  const handleEdit = async () => {
    if (!selectedFile) return;
    if (!prompt.trim()) {
      setProcessing({ isLoading: false, error: "Please enter a prompt.", step: '' });
      return;
    }

    setProcessing({ isLoading: true, error: null, step: 'Processing image...' });
    setGeneratedImage(null);

    try {
      const base64 = await fileToBase64(selectedFile);
      setProcessing(prev => ({ ...prev, step: 'Asking Gemini 2.5 Flash to optimize...' }));
      
      const result = await editImageWithGemini(base64, prompt, selectedFile.type);
      
      setGeneratedImage(result);
      setProcessing({ isLoading: false, error: null, step: '' });
    } catch (err: any) {
      setProcessing({ isLoading: false, error: err.message || "Failed to edit image", step: '' });
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setProcessing({ isLoading: false, error: "Please enter a prompt.", step: '' });
      return;
    }

    setProcessing({ isLoading: true, error: null, step: 'Checking API Key...' });
    setGeneratedImage(null);

    try {
      setProcessing(prev => ({ ...prev, step: 'Asking Gemini 3 Pro to create masterpiece...' }));
      const result = await generateImageWithPro(prompt, selectedSize);
      
      setGeneratedImage(result);
      setProcessing({ isLoading: false, error: null, step: '' });
    } catch (err: any) {
      setProcessing({ isLoading: false, error: err.message || "Failed to generate image", step: '' });
    }
  };

  const downloadImage = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `poster-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white font-sans selection:bg-amber-500/30">
      
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-gray-900/80 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center">
              <PaintBrushIcon className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-200 to-amber-500">
              Poster AI Studio
            </h1>
          </div>
          <div className="text-xs text-gray-400 border border-gray-700 rounded-full px-3 py-1">
            Powered by Gemini 2.5 & 3.0
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 pb-24">
        
        {/* Mode Switcher */}
        <div className="flex justify-center mb-10">
          <div className="bg-gray-800 p-1 rounded-xl flex shadow-lg shadow-black/40 border border-gray-700">
            <button
              onClick={() => { setMode(AppMode.EDIT); setGeneratedImage(null); setProcessing({isLoading: false, error: null, step: ''}); }}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                mode === AppMode.EDIT
                  ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <AdjustmentsHorizontalIcon className="w-4 h-4" />
              Optimize Existing
            </button>
            <button
              onClick={() => { setMode(AppMode.GENERATE); setGeneratedImage(null); setProcessing({isLoading: false, error: null, step: ''}); }}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                mode === AppMode.GENERATE
                  ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <SparklesIcon className="w-4 h-4" />
              Create New
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* LEFT COLUMN: Controls */}
          <div className="space-y-6">
            
            <div className="bg-gray-800/50 backdrop-blur border border-gray-700 rounded-2xl p-6 shadow-xl">
              <h2 className="text-lg font-semibold mb-4 text-amber-100 flex items-center gap-2">
                {mode === AppMode.EDIT ? 'Input Source' : 'Generation Settings'}
              </h2>

              {mode === AppMode.EDIT && (
                <div 
                  className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
                    previewUrl ? 'border-amber-500/50 bg-amber-900/10' : 'border-gray-600 hover:border-amber-500/50 hover:bg-gray-700/30'
                  }`}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/*"
                    className="hidden"
                  />
                  
                  {previewUrl ? (
                    <div className="relative group">
                      <img 
                        src={previewUrl} 
                        alt="Preview" 
                        className="max-h-64 mx-auto rounded-lg shadow-lg object-contain" 
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg text-sm font-medium"
                      >
                        Click to Change
                      </button>
                    </div>
                  ) : (
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="cursor-pointer py-8"
                    >
                      <CloudArrowUpIcon className="w-12 h-12 mx-auto text-gray-500 mb-3" />
                      <p className="text-gray-300 font-medium">Click to upload poster</p>
                      <p className="text-sm text-gray-500 mt-1">or drag and drop here</p>
                    </div>
                  )}
                </div>
              )}

              {mode === AppMode.GENERATE && (
                 <div className="space-y-4">
                    <label className="block text-sm font-medium text-gray-400">Image Resolution</label>
                    <div className="grid grid-cols-3 gap-2">
                      {Object.values(ImageSize).map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${
                            selectedSize === size
                              ? 'border-amber-500 bg-amber-500/20 text-amber-200'
                              : 'border-gray-600 bg-gray-800 text-gray-400 hover:border-gray-500'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                    <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-3 text-xs text-blue-200">
                      <strong>Note:</strong> Generating high-res (2K/4K) images requires selecting a paid project API key via the pop-up.
                    </div>
                 </div>
              )}

              <div className="mt-6 space-y-3">
                <label className="block text-sm font-medium text-gray-400">
                  {mode === AppMode.EDIT ? 'Optimization Prompt' : 'Creation Prompt'}
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={mode === AppMode.EDIT 
                    ? "E.g., Enhance the lighting, make the background warmer, keep the text and person unchanged..." 
                    : "E.g., A minimalist art exhibition poster with bold typography and abstract shapes..."}
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-600 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all resize-none h-32"
                />
              </div>

              <button
                onClick={mode === AppMode.EDIT ? handleEdit : handleGenerate}
                disabled={processing.isLoading || (mode === AppMode.EDIT && !selectedFile)}
                className={`w-full mt-6 py-3 rounded-lg font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 ${
                  processing.isLoading || (mode === AppMode.EDIT && !selectedFile)
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white transform hover:scale-[1.02]'
                }`}
              >
                {processing.isLoading ? (
                  <>
                    <ArrowPathIcon className="w-5 h-5 animate-spin" />
                    {processing.step || 'Processing...'}
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-5 h-5" />
                    {mode === AppMode.EDIT ? 'Optimize Poster' : 'Generate Poster'}
                  </>
                )}
              </button>
              
              {processing.error && (
                <div className="mt-4 p-3 bg-red-900/30 border border-red-800 rounded-lg text-red-200 text-sm">
                  {processing.error}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Results */}
          <div className="space-y-6">
            <div className="bg-gray-800/50 backdrop-blur border border-gray-700 rounded-2xl p-6 shadow-xl h-full min-h-[500px] flex flex-col">
              <h2 className="text-lg font-semibold mb-4 text-amber-100">Result</h2>
              
              <div className="flex-1 bg-gray-900/50 rounded-xl border border-gray-700/50 flex items-center justify-center overflow-hidden relative">
                {generatedImage ? (
                  <div className="relative w-full h-full flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
                    <img 
                      src={generatedImage} 
                      alt="Generated Result" 
                      className="max-w-full max-h-full object-contain shadow-2xl"
                    />
                  </div>
                ) : processing.isLoading ? (
                  <div className="text-center">
                    <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-400 animate-pulse">{processing.step}</p>
                  </div>
                ) : (
                  <div className="text-center text-gray-600 p-8">
                    <PhotoIcon className="w-16 h-16 mx-auto mb-2 opacity-20" />
                    <p>Your masterpiece will appear here</p>
                  </div>
                )}
              </div>

              {generatedImage && (
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={downloadImage}
                    className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    <CloudArrowUpIcon className="w-4 h-4" />
                    Download Image
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;