import React, { useState, useRef } from 'react';
import { Sparkles, Send, X, FileText, Plus } from 'lucide-react';
import { CampaignInput, GenerationStatus, ReferenceDocument } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface InputFormProps {
  onGenerate: (input: CampaignInput) => void;
  status: GenerationStatus;
}

const InputForm: React.FC<InputFormProps> = ({ onGenerate, status }) => {
  const { t } = useLanguage();
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('');
  const [tone, setTone] = useState('Professional & Persuasive');
  
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const [referenceDocument, setReferenceDocument] = useState<ReferenceDocument | undefined>(undefined);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  const isGenerating = status === GenerationStatus.GENERATING_TEXT || status === GenerationStatus.GENERATING_IMAGE;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !audience) return;
    onGenerate({ 
      topic, 
      audience, 
      tone,
      referenceImages,
      referenceDocument
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setReferenceImages(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file as Blob);
      });
    }
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setReferenceImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleDocChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setReferenceDocument({
          data: result,
          mimeType: file.type,
          name: file.name
        });
      };
      reader.readAsDataURL(file);
    }
    if (docInputRef.current) docInputRef.current.value = '';
  };

  const removeDoc = () => {
    setReferenceDocument(undefined);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 h-fit sticky top-8">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
          <Sparkles size={24} />
        </div>
        <h2 className="text-xl font-bold text-gray-900">{t.campaignSetup}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-1">
            {t.topicLabel}
          </label>
          <textarea
            id="topic"
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors resize-none"
            placeholder={t.topicPlaceholder}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={isGenerating}
          />
        </div>

        <div>
          <label htmlFor="audience" className="block text-sm font-medium text-gray-700 mb-1">
            {t.audienceLabel}
          </label>
          <input
            type="text"
            id="audience"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            placeholder={t.audiencePlaceholder}
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            disabled={isGenerating}
          />
        </div>

        <div>
          <label htmlFor="tone" className="block text-sm font-medium text-gray-700 mb-1">
            {t.toneLabel}
          </label>
          <select
            id="tone"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            disabled={isGenerating}
          >
            {t.tones.map((toneOption) => (
              <option key={toneOption.value} value={toneOption.value}>
                {toneOption.label}
              </option>
            ))}
          </select>
        </div>

        {/* Image Upload Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t.imagesLabel}
          </label>
          
          <div className="grid grid-cols-3 gap-2 mb-2">
            {referenceImages.map((img, idx) => (
              <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 group">
                <img src={img} alt={`Reference ${idx}`} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    disabled={isGenerating}
                    className="opacity-0 group-hover:opacity-100 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition-all"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
            
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              disabled={isGenerating}
              className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center hover:border-indigo-500 hover:bg-indigo-50 transition-colors text-gray-400 hover:text-indigo-500"
            >
              <Plus size={24} />
              <span className="text-[10px] mt-1">{t.addImage}</span>
            </button>
          </div>
          <input 
            type="file" 
            ref={imageInputRef}
            onChange={handleImageChange}
            className="hidden"
            accept="image/*"
            multiple
            disabled={isGenerating}
          />
        </div>

        {/* Document Upload Section */}
        <div>
           <label className="block text-sm font-medium text-gray-700 mb-2">
            {t.docsLabel}
          </label>

          {!referenceDocument ? (
            <button
              type="button"
              onClick={() => docInputRef.current?.click()}
              disabled={isGenerating}
              className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center gap-2 text-gray-500 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
            >
              <FileText size={18} />
              <span className="text-sm">{t.uploadDoc}</span>
            </button>
          ) : (
             <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-100 rounded-lg">
                <div className="flex items-center gap-3 overflow-hidden">
                   <div className="bg-blue-100 p-2 rounded text-blue-600">
                     <FileText size={20} />
                   </div>
                   <span className="text-sm text-blue-900 truncate max-w-[180px] font-medium">
                     {referenceDocument.name}
                   </span>
                </div>
                <button 
                  type="button"
                  onClick={removeDoc}
                  className="text-gray-400 hover:text-red-500 transition-colors p-1"
                >
                  <X size={18} />
                </button>
             </div>
          )}
          <input 
            type="file" 
            ref={docInputRef}
            onChange={handleDocChange}
            className="hidden"
            accept=".pdf,.txt"
            disabled={isGenerating}
          />
        </div>

        <button
          type="submit"
          disabled={isGenerating || !topic || !audience}
          className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-white font-semibold transition-all
            ${isGenerating || !topic || !audience 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg'
            }`}
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
              {status === GenerationStatus.GENERATING_TEXT ? t.generatingText : t.generatingImage}
            </>
          ) : (
            <>
              {t.generateBtn} <Send size={18} />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
        <h4 className="text-sm font-semibold text-blue-900 mb-2">{t.proTipsTitle}</h4>
        <ul className="text-xs text-blue-700 space-y-1 list-disc pl-4">
          {t.proTips.map((tip, idx) => (
            <li key={idx}>{tip}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default InputForm;
