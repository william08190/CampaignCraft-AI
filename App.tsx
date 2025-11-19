import React, { useState } from 'react';
import InputForm from './components/InputForm';
import EmailPreview from './components/EmailPreview';
import SmtpModal from './components/SmtpModal';
import { CampaignInput, CampaignData, GeneratedCampaign, GenerationStatus } from './types';
import { generateCampaignText, generateCampaignImage } from './services/geminiService';
import { Rocket, LayoutTemplate, Zap, Languages, Mail } from 'lucide-react';
import { useLanguage } from './contexts/LanguageContext';

const App: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [campaign, setCampaign] = useState<GeneratedCampaign | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSmtpModalOpen, setIsSmtpModalOpen] = useState(false);

  const handleGenerate = async (input: CampaignInput) => {
    setError(null);
    setStatus(GenerationStatus.GENERATING_TEXT);
    setCampaign(null); // Clear previous result

    try {
      // 1. Generate Text Content (analyzing images/docs first)
      const textData: CampaignData = await generateCampaignText(
        input.topic, 
        input.audience, 
        input.tone, 
        input.referenceImages,
        input.referenceDocument,
        language // Pass current language to service
      );
      
      // Update state with text while image generates
      const partialCampaign: GeneratedCampaign = { ...textData };
      setCampaign(partialCampaign);
      
      // 2. Generate Image
      setStatus(GenerationStatus.GENERATING_IMAGE);
      // Pass reference images for visual fidelity using Gemini 2.5 Flash Image
      const imageUrl = await generateCampaignImage(textData.visualDescription, input.referenceImages);
      
      // 3. Finalize
      setCampaign({ ...partialCampaign, imageUrl });
      setStatus(GenerationStatus.COMPLETED);

    } catch (err: any) {
      console.error("Generation workflow error:", err);
      setError(err.message || "An unexpected error occurred during generation.");
      setStatus(GenerationStatus.ERROR);
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'zh' : 'en');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2 rounded-lg text-white">
                 <Rocket size={20} />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">{t.appTitle}</span>
            </div>
            <div className="flex items-center gap-4 md:gap-6">
               <div className="hidden md:flex items-center gap-1 text-sm text-gray-500">
                  <LayoutTemplate size={16} />
                  <span>{t.navTemplates}</span>
               </div>
               <div className="hidden md:flex items-center gap-1 text-sm text-gray-500">
                  <Zap size={16} />
                  <span>{t.navAutomations}</span>
               </div>
               
               {/* Language Toggle */}
               <button 
                 onClick={toggleLanguage}
                 className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors px-3 py-1 rounded-md hover:bg-gray-100"
               >
                 <Languages size={16} />
                 <span>{language === 'en' ? '中文' : 'English'}</span>
               </button>

               {/* Send Email Button - Triggers Modal */}
               <button 
                 onClick={() => setIsSmtpModalOpen(true)}
                 disabled={!campaign}
                 className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                   campaign 
                     ? 'bg-gray-900 text-white hover:bg-gray-800 shadow-sm' 
                     : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                 }`}
               >
                 <Mail size={16} />
                 {t.sendEmail}
               </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Sidebar: Input */}
          <div className="w-full lg:w-1/3 xl:w-1/4 min-w-[300px]">
            <InputForm onGenerate={handleGenerate} status={status} />
            
            {status === GenerationStatus.ERROR && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                <strong>{t.errorPrefix}</strong> {error}
              </div>
            )}
          </div>

          {/* Right Panel: Result */}
          <div className="flex-1 min-w-0">
            <div className="mb-4 flex items-center justify-between">
               <h2 className="text-2xl font-bold text-gray-900">{t.previewTitle}</h2>
               {status === GenerationStatus.COMPLETED && (
                 <span className="text-sm text-green-600 bg-green-100 px-3 py-1 rounded-full font-medium flex items-center gap-1">
                   <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                   {t.readyToSend}
                 </span>
               )}
            </div>
            
            <EmailPreview campaign={campaign} status={status} />
          </div>

        </div>
      </main>

      {/* SMTP Config & Send Modal */}
      <SmtpModal 
        isOpen={isSmtpModalOpen} 
        onClose={() => setIsSmtpModalOpen(false)} 
        campaign={campaign}
      />
    </div>
  );
};

export default App;