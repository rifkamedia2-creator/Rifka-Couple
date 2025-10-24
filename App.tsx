import React, { useState, useCallback, ReactNode } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { GeneratedImageDisplay } from './components/GeneratedImageDisplay';
import { Modal } from './components/Modal';
import { generateCoupleImage } from './services/geminiService';
import { ImageFile } from './types';
import { SettingsIcon } from './components/icons/SettingsIcon';

type Mode = 'couple' | 'sarimbit';
type ProportionSetting = 'automatic' | 'taller' | 'equal';
type BackgroundSetting = 'automatic' | 'studio_a' | 'studio_b' | 'studio_c';
type PoseSetting = 'automatic' | 'professional' | 'family';
type ExpressionSetting = 'poker_face' | 'poker_face_sinis' | 'smile' | 'automatic';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem('gemini-api-key') || '');
  const [apiKeyInput, setApiKeyInput] = useState<string>('');
  const [activeMode, setActiveMode] = useState<Mode>('couple');

  // Image states
  const [femaleImage, setFemaleImage] = useState<ImageFile | null>(null);
  const [maleImage, setMaleImage] = useState<ImageFile | null>(null);
  const [child1Image, setChild1Image] = useState<ImageFile | null>(null);
  const [child2Image, setChild2Image] = useState<ImageFile | null>(null);

  // Generation states
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<ReactNode | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Settings states
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [proportion, setProportion] = useState<ProportionSetting>('taller');
  const [background, setBackground] = useState<BackgroundSetting>('automatic');
  const [pose, setPose] = useState<PoseSetting>('automatic');
  const [expression, setExpression] = useState<ExpressionSetting>('poker_face');


  const handleSaveKey = () => {
    if (apiKeyInput.trim()) {
        localStorage.setItem('gemini-api-key', apiKeyInput.trim());
        setApiKey(apiKeyInput.trim());
        setError(null);
    } else {
        setError("Please enter a valid API key.");
    }
  };

  const handleChangeKey = () => {
    localStorage.removeItem('gemini-api-key');
    setApiKey('');
    setApiKeyInput('');
  };


  const handleGenerate = useCallback(async () => {
    if (activeMode !== 'couple' || !femaleImage || !maleImage) {
      setError('Please upload both male and female product images for Couple mode.');
      return;
    }
    if (!apiKey) {
      setError('API Key is missing. Please set your API key.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const settings = { proportion, background, pose, expression };
      const result = await generateCoupleImage(femaleImage, maleImage, apiKey, settings);
      if (result) {
        setGeneratedImage(`data:image/png;base64,${result}`);
      } else {
        setError('Failed to generate image. The AI could not process the request.');
      }
    } catch (e: any) {
      console.error("Error generating image with Gemini:", e);
      let errorMessage: React.ReactNode = 'An unexpected error occurred. Please check the console for details.';

      const processError = (err: any) => {
        // Check for direct quota exhausted error structure
        if (err?.error?.status === 'RESOURCE_EXHAUSTED') {
          return (
            <>
              You have exceeded your current quota. Please check your plan and billing details.
              <br />
              For more information, visit:{' '}
              <a href="https://ai.google.dev/gemini-api/docs/rate-limits" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-red-900">
                Rate Limits
              </a> &{' '}
              <a href="https://ai.dev/usage?tab=rate-limit" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-red-900">
                Usage Monitoring
              </a>.
            </>
          );
        }
        return null;
      };

      let specificError = processError(e);

      if (specificError) {
          errorMessage = specificError;
      }
      // Check for invalid API key (usually in message property)
      else if (e.message && (e.message.includes('API key not valid') || e.message.includes('API_KEY_INVALID'))) {
        errorMessage = 'Your API key is not valid. Please check it and try again.';
        handleChangeKey(); // Clear the invalid key
      }
      // Check for stringified JSON in message property as a fallback
      else if (e.message) {
        try {
          const parsedError = JSON.parse(e.message);
          specificError = processError(parsedError);
          if (specificError) {
            errorMessage = specificError;
          } else {
            errorMessage = 'An unexpected error occurred. The AI may be busy or the input images could not be processed.';
          }
        } catch (jsonError) {
          errorMessage = 'An unexpected error occurred. The AI may be busy or the input images could not be processed.';
        }
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [femaleImage, maleImage, apiKey, activeMode, proportion, background, pose, expression]);

  const canGenerate = activeMode === 'couple' && femaleImage && maleImage && !isLoading && !!apiKey;
  
  const renderSettings = () => (
    <div className="my-6">
        <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center justify-center w-full text-left p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
            <SettingsIcon />
            <span className="ml-2 font-semibold text-gray-700">Pengaturan</span>
            <span className={`ml-auto transform transition-transform ${showSettings ? 'rotate-180' : 'rotate-0'}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </span>
        </button>
        {showSettings && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 p-4 border border-gray-200 rounded-lg bg-white">
                <div>
                    <label htmlFor="proportion" className="block text-sm font-medium text-gray-700 mb-1">Proporsi Tubuh / Tinggi</label>
                    <select id="proportion" value={proportion} onChange={(e) => setProportion(e.target.value as ProportionSetting)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500">
                        <option value="taller">Pria sedikit lebih tinggi</option>
                        <option value="equal">Setara</option>
                        <option value="automatic">Otomatis</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="background" className="block text-sm font-medium text-gray-700 mb-1">Latar Belakang</label>
                    <select id="background" value={background} onChange={(e) => setBackground(e.target.value as BackgroundSetting)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500">
                        <option value="automatic">Otomatis (dari sumber)</option>
                        <option value="studio_a" disabled>Studio A (Coming Soon)</option>
                        <option value="studio_b" disabled>Studio B (Coming Soon)</option>
                        <option value="studio_c" disabled>Studio C (Coming Soon)</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="pose" className="block text-sm font-medium text-gray-700 mb-1">Pose</label>
                    <select id="pose" value={pose} onChange={(e) => setPose(e.target.value as PoseSetting)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500">
                        <option value="automatic">Otomatis (dari sumber)</option>
                        <option value="professional">Profesional Foto Produk</option>
                        <option value="family">Seperti Keluarga</option>
                    </select>
                </div>
                 <div>
                    <label htmlFor="expression" className="block text-sm font-medium text-gray-700 mb-1">Mimik Wajah / Ekspresi</label>
                    <select id="expression" value={expression} onChange={(e) => setExpression(e.target.value as ExpressionSetting)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500">
                        <option value="poker_face">Poker Face</option>
                        <option value="poker_face_sinis">Poker Face + Sinis</option>
                        <option value="smile">Senyum</option>
                        <option value="automatic">Otomatis</option>
                    </select>
                </div>
            </div>
        )}
    </div>
  );


  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-5xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
            Couple Product Photo AI
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Create stunning couple & family product shots instantly.
          </p>
        </header>

        <main className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
        {!apiKey ? (
            <div className="text-center p-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Set Your Gemini API Key</h2>
              <p className="text-gray-600 mb-4">To use this app, please enter your Google AI Gemini API key.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 max-w-md mx-auto">
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSaveKey()}
                  placeholder="Enter your API Key"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 transition"
                  aria-label="API Key Input"
                />
                <button
                  onClick={handleSaveKey}
                  className="w-full sm:w-auto px-6 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                >
                  Save Key
                </button>
              </div>
               {error && (
                <div className="mt-4 text-sm text-red-700" role="alert">
                  <span className="font-medium">Error:</span> {error}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
                <p className="text-sm text-green-600 font-medium">API Key is set.</p>
                <button onClick={handleChangeKey} className="text-sm font-semibold text-purple-600 hover:text-purple-800 hover:underline transition">
                  Change Key
                </button>
              </div>

              <div className="mb-6">
                <div className="flex border-b border-gray-200">
                    <button onClick={() => setActiveMode('couple')} className={`py-2 px-4 font-semibold transition-colors ${activeMode === 'couple' ? 'border-b-2 border-purple-500 text-purple-600' : 'text-gray-500 hover:text-purple-500'}`}>
                        Couple (Pria & Wanita)
                    </button>
                    <button onClick={() => setActiveMode('sarimbit')} className={`py-2 px-4 font-semibold transition-colors ${activeMode === 'sarimbit' ? 'border-b-2 border-purple-500 text-purple-600' : 'text-gray-500 hover:text-purple-500'}`}>
                        Sarimbit (Keluarga)
                    </button>
                </div>
              </div>

              {activeMode === 'couple' && (
                <div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                    <ImageUploader label="Upload Female Product" onImageUpload={setFemaleImage} />
                    <ImageUploader label="Upload Male Product" onImageUpload={setMaleImage} />
                  </div>
                  {renderSettings()}
                </div>
              )}

              {activeMode === 'sarimbit' && (
                <div className="relative">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 blur-sm">
                        <ImageUploader label="Upload Female Product" onImageUpload={setFemaleImage} />
                        <ImageUploader label="Upload Male Product" onImageUpload={setMaleImage} />
                        <ImageUploader label="Upload Child 1 Product" onImageUpload={setChild1Image} />
                        <ImageUploader label="Upload Child 2 Product" onImageUpload={setChild2Image} />
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 rounded-lg">
                        <div className="text-center p-8 bg-gray-100 rounded-xl shadow-lg">
                            <h3 className="text-2xl font-bold text-purple-600">Coming Soon!</h3>
                            <p className="mt-2 text-gray-600">The Sarimbit feature is under development.</p>
                        </div>
                    </div>
                </div>
              )}

              <div className="text-center my-8">
                <button
                  onClick={handleGenerate}
                  disabled={!canGenerate}
                  className={`px-8 py-4 text-lg font-semibold text-white rounded-full transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-300
                    ${
                      canGenerate
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                        : 'bg-gray-400 cursor-not-allowed'
                    }
                  `}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Generating...
                    </div>
                  ) : 'Generate Couple Photo'}
                </button>
              </div>

              {error && (
                <div className="text-center p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg" role="alert">
                  <span className="font-medium">Error:</span> {error}
                </div>
              )}

              {generatedImage && (
                <GeneratedImageDisplay
                  imageUrl={generatedImage}
                  onPreview={() => setIsModalOpen(true)}
                />
              )}
            </>
          )}
        </main>
      </div>
      {isModalOpen && generatedImage && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          imageUrl={generatedImage}
        />
      )}
    </div>
  );
};

export default App;