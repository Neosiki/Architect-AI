import React, { useState, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { Button } from './components/Button';
import { ComparisonView } from './components/ComparisonView';
import { generateBlueprint } from './services/geminiService';
import { AppState, BlueprintConfig } from './types';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const [config, setConfig] = useState<BlueprintConfig>({
    landmarkName: "Independence Gate",
    additionalDetails: "",
    style: "blueprint"
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg("File size too large. Please select an image under 5MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setOriginalImage(result);
        setGeneratedImage(null); // Reset generated on new upload
        setAppState(AppState.IDLE);
        setErrorMsg(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!originalImage) return;

    setAppState(AppState.GENERATING);
    setErrorMsg(null);

    try {
      const result = await generateBlueprint(originalImage, config);
      setGeneratedImage(result);
      setAppState(AppState.SUCCESS);
    } catch (error) {
      console.error(error);
      setErrorMsg("Failed to generate blueprint. Please try again with a clear photo.");
      setAppState(AppState.ERROR);
    }
  };

  const downloadImage = useCallback(() => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `${config.landmarkName.replace(/\s+/g, '_')}_blueprint.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [generatedImage, config.landmarkName]);

  return (
    <div className="min-h-screen grid-bg font-sans flex flex-col">
      <Header />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Intro Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Transform Landmarks into <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blueprint-500 to-white">Technical Masterpieces</span>
          </h2>
          <p className="text-blueprint-100/60 max-w-2xl mx-auto font-mono text-sm md:text-base">
            Upload a photo of a structure to generate a hyper-detailed architectural blueprint infographic with structural analysis and measurement annotations.
          </p>
        </div>

        {/* Configuration Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Input & Controls */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Image Upload Card */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
              <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blueprint-500 text-xs flex items-center justify-center font-bold">1</span>
                Source Image
              </h3>
              
              <div 
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer relative overflow-hidden group ${originalImage ? 'border-blueprint-500/50 bg-blueprint-900/20' : 'border-white/20 hover:border-blueprint-500 hover:bg-white/5'}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="hidden" 
                  accept="image/*"
                  onChange={handleFileSelect}
                />
                
                {originalImage ? (
                  <div className="relative aspect-video w-full rounded overflow-hidden">
                     <img src={originalImage} alt="Selected" className="w-full h-full object-cover" />
                     <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <p className="text-white text-sm font-medium">Click to change</p>
                     </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <svg className="mx-auto h-12 w-12 text-white/40 group-hover:text-blueprint-400 transition-colors" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="flex text-sm text-gray-400 justify-center">
                      <span className="relative cursor-pointer rounded-md font-medium text-blueprint-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blueprint-500">
                        Upload a file
                      </span>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                  </div>
                )}
              </div>
            </div>

            {/* Config Inputs */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
               <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blueprint-500 text-xs flex items-center justify-center font-bold">2</span>
                Details
              </h3>

              <div className="space-y-4">
                <div>
                  <label htmlFor="landmarkName" className="block text-sm font-medium text-blueprint-100">Landmark Name</label>
                  <input
                    type="text"
                    id="landmarkName"
                    value={config.landmarkName}
                    onChange={(e) => setConfig({...config, landmarkName: e.target.value})}
                    className="mt-1 block w-full rounded-md border-white/20 bg-white/5 text-white shadow-sm focus:border-blueprint-500 focus:ring-blueprint-500 sm:text-sm px-4 py-2"
                    placeholder="e.g. Independence Gate"
                  />
                </div>

                <div>
                  <label htmlFor="details" className="block text-sm font-medium text-blueprint-100">Additional Instructions (Optional)</label>
                  <textarea
                    id="details"
                    rows={3}
                    value={config.additionalDetails}
                    onChange={(e) => setConfig({...config, additionalDetails: e.target.value})}
                    className="mt-1 block w-full rounded-md border-white/20 bg-white/5 text-white shadow-sm focus:border-blueprint-500 focus:ring-blueprint-500 sm:text-sm px-4 py-2"
                    placeholder="e.g. Focus on the arch curvature..."
                  />
                </div>

                <div className="pt-4">
                  <Button 
                    onClick={handleGenerate} 
                    disabled={!originalImage || appState === AppState.GENERATING}
                    isLoading={appState === AppState.GENERATING}
                    className="w-full"
                  >
                    Generate Infographic
                  </Button>
                  {errorMsg && (
                    <p className="mt-2 text-sm text-red-400 text-center">{errorMsg}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Output / Preview */}
          <div className="lg:col-span-8">
            <div className="bg-white/5 border border-white/10 rounded-xl p-1 backdrop-blur-sm h-full min-h-[500px] flex flex-col">
              
              {appState === AppState.SUCCESS && originalImage && generatedImage ? (
                <div className="p-4 space-y-4 h-full flex flex-col">
                   <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-green-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Generation Complete
                      </h3>
                      <Button variant="secondary" onClick={downloadImage} className="text-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                        Download
                      </Button>
                   </div>
                   
                   <div className="flex-grow flex flex-col items-center justify-center">
                     <ComparisonView originalImage={originalImage} generatedImage={generatedImage} />
                     <p className="text-center text-white/40 text-sm mt-4 font-mono">Drag slider to compare Original vs Blueprint</p>
                   </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-white/5 rounded-lg m-4">
                  {appState === AppState.GENERATING ? (
                    <div className="space-y-6">
                       <div className="relative w-24 h-24 mx-auto">
                          <div className="absolute inset-0 border-t-4 border-blueprint-500 rounded-full animate-spin"></div>
                          <div className="absolute inset-4 border-b-4 border-white/30 rounded-full animate-spin direction-reverse"></div>
                       </div>
                       <div>
                         <h4 className="text-xl font-medium text-white">Analyzing Structure...</h4>
                         <p className="text-blueprint-200 mt-2 animate-pulse">Calculating loads, measuring dimensions, and drafting schematics.</p>
                       </div>
                    </div>
                  ) : (
                    <div className="space-y-4 opacity-50">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-24 h-24 mx-auto text-white/20">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                      </svg>
                      <p className="text-lg">Result will appear here</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/10 mt-auto bg-black/20">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-white/30 text-sm font-mono">
          <p>Powered by Google Gemini 2.5 Flash Image</p>
        </div>
      </footer>
    </div>
  );
}

export default App;