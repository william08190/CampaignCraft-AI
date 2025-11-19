import React from 'react';
import { GeneratedCampaign, GenerationStatus } from '../types';
import { Copy, Check, Image as ImageIcon, Mail } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface EmailPreviewProps {
  campaign: GeneratedCampaign | null;
  status: GenerationStatus;
}

const EmailPreview: React.FC<EmailPreviewProps> = ({ campaign, status }) => {
  const { t } = useLanguage();
  const [copiedField, setCopiedField] = React.useState<string | null>(null);

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  if (!campaign && status === GenerationStatus.IDLE) {
    return (
      <div className="h-full min-h-[600px] flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-300 rounded-xl p-8 bg-gray-50">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Mail size={32} className="text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-600">{t.noCampaignTitle}</h3>
        <p className="text-sm text-center max-w-md mt-2">
          {t.noCampaignDesc}
        </p>
      </div>
    );
  }

  const isLoading = status === GenerationStatus.GENERATING_TEXT || status === GenerationStatus.GENERATING_IMAGE;

  if (isLoading && !campaign) {
    // Initial loading state (text generation)
    return (
      <div className="space-y-6 animate-pulse">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
             <div className="h-10 bg-gray-100 rounded"></div>
             <div className="h-10 bg-gray-100 rounded"></div>
             <div className="h-10 bg-gray-100 rounded"></div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="h-64 bg-gray-200"></div>
          <div className="p-8 space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!campaign) return null;

  return (
    <div className="space-y-8">
      
      {/* Subject Lines Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-indigo-50 px-6 py-4 border-b border-indigo-100 flex items-center justify-between">
          <h3 className="font-semibold text-indigo-900 flex items-center gap-2">
            <Mail size={18} /> {t.subjectLines}
          </h3>
          <span className="text-xs font-medium bg-indigo-100 text-indigo-700 px-2 py-1 rounded">{t.highOpenRate}</span>
        </div>
        <div className="p-6 space-y-3">
          {campaign.subjectLines.map((subject, index) => (
            <div key={index} className="group flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors">
              <p className="text-gray-800 font-medium text-sm">{subject}</p>
              <button 
                onClick={() => handleCopy(subject, `subject-${index}`)}
                className="text-gray-400 hover:text-indigo-600 p-1 rounded-md hover:bg-white transition-colors"
                title="Copy to clipboard"
              >
                {copiedField === `subject-${index}` ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Email Preview Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="bg-gray-800 text-white px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="ml-4 text-gray-300 font-mono">{t.inboxPreview}</span>
          </div>
        </div>

        {/* Visual Header */}
        <div className="relative w-full h-64 md:h-80 bg-gray-100 flex items-center justify-center group overflow-hidden">
           {status === GenerationStatus.GENERATING_IMAGE ? (
             <div className="flex flex-col items-center text-gray-500 animate-pulse">
               <ImageIcon size={48} className="mb-2 opacity-50" />
               <span className="text-sm font-medium">{t.generatingVisualStatus}</span>
             </div>
           ) : campaign.imageUrl ? (
             <>
              <img 
                src={campaign.imageUrl} 
                alt="Campaign Header" 
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-end justify-end p-4 opacity-0 group-hover:opacity-100">
                <button 
                   onClick={() => handleCopy(campaign.imageUrl || '', 'image-url')}
                   className="bg-white text-gray-800 text-xs font-bold py-2 px-3 rounded shadow-lg flex items-center gap-2 hover:bg-gray-50"
                >
                  {copiedField === 'image-url' ? <Check size={14}/> : <Copy size={14}/>} {t.copyImage}
                </button>
              </div>
             </>
           ) : (
             <div className="text-center p-6">
                <p className="text-red-500 text-sm">{t.imageFail}</p>
             </div>
           )}
        </div>

        {/* Email Body Content */}
        <div className="p-8 md:p-12 max-w-3xl mx-auto">
          
          {/* Preheader Display */}
          <div className="mb-8 p-3 bg-yellow-50 border border-yellow-100 rounded text-xs text-yellow-800 flex gap-2 items-start">
            <span className="font-bold uppercase tracking-wider">{t.preheaderLabel}</span>
            <span>{campaign.preheader}</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight text-center font-serif">
            {campaign.headline}
          </h1>

          {/* Body Copy */}
          <div className="prose prose-indigo text-gray-600 leading-relaxed mb-8 mx-auto whitespace-pre-line">
            {campaign.bodyContent}
          </div>

          {/* CTA Button */}
          <div className="flex justify-center mb-8">
            <button className="bg-indigo-600 text-white font-bold py-4 px-8 rounded-lg shadow-lg hover:bg-indigo-700 transform hover:-translate-y-0.5 transition-all text-lg">
              {campaign.callToAction}
            </button>
          </div>
          
          {/* Footer Mockup */}
          <div className="border-t border-gray-200 pt-8 mt-12 text-center text-gray-400 text-xs">
             <p>&copy; 2024 Your Brand Name. {t.footerRights}</p>
             <p className="mt-2 space-x-2">
               <span className="underline cursor-pointer">{t.unsubscribe}</span>
               <span>&bull;</span>
               <span className="underline cursor-pointer">{t.viewBrowser}</span>
               <span>&bull;</span>
               <span className="underline cursor-pointer">{t.privacy}</span>
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailPreview;
