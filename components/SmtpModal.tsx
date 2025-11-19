import React, { useState } from 'react';
import { X, Send, Server, Lock, User, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { SmtpConfig, EmailStatus, GeneratedCampaign } from '../types';
import { sendCampaignEmail } from '../services/mockEmailService';

interface SmtpModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: GeneratedCampaign | null;
}

const SmtpModal: React.FC<SmtpModalProps> = ({ isOpen, onClose, campaign }) => {
  const { t } = useLanguage();
  const [status, setStatus] = useState<EmailStatus>(EmailStatus.IDLE);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const [config, setConfig] = useState<SmtpConfig>({
    host: '',
    port: '587',
    user: '',
    pass: '',
    to: ''
  });

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfig(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaign) return;

    if (!config.host || !config.user || !config.pass || !config.to) {
      setErrorMsg(t.missingFields);
      return;
    }

    setStatus(EmailStatus.SENDING);
    setErrorMsg("");

    try {
      await sendCampaignEmail(config, campaign);
      setStatus(EmailStatus.SUCCESS);
      setTimeout(() => {
        onClose();
        setStatus(EmailStatus.IDLE);
      }, 2000);
    } catch (error) {
      setStatus(EmailStatus.ERROR);
      setErrorMsg(t.emailError);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-100 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-indigo-600 px-6 py-4 flex items-center justify-between">
          <h3 className="text-white font-semibold text-lg flex items-center gap-2">
            <Mail size={20} /> {t.smtpTitle}
          </h3>
          <button onClick={onClose} className="text-indigo-100 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <p className="text-sm text-gray-500 mb-6">{t.smtpDesc}</p>

          {status === EmailStatus.SUCCESS ? (
            <div className="flex flex-col items-center justify-center py-8 text-green-600">
              <CheckCircle2 size={48} className="mb-3" />
              <p className="font-semibold text-lg">{t.emailSuccess}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Recipient Section */}
              <div>
                 <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">
                    {t.recipientLabel}
                 </label>
                 <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail size={16} className="text-gray-400" />
                    </div>
                    <input
                      type="email"
                      name="to"
                      value={config.to}
                      onChange={handleChange}
                      className="pl-10 block w-full rounded-lg border-gray-300 border bg-gray-50 py-2 px-3 text-sm focus:border-indigo-500 focus:ring-indigo-500 transition-all"
                      placeholder={t.recipientPlaceholder}
                    />
                 </div>
              </div>

              <div className="border-t border-gray-100 my-4"></div>

              {/* SMTP Settings Section */}
              <h4 className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-3">
                {t.smtpSettings}
              </h4>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs text-gray-500 mb-1">{t.hostLabel}</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Server size={14} className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="host"
                      value={config.host}
                      onChange={handleChange}
                      placeholder={t.hostPlaceholder}
                      className="pl-9 block w-full rounded-lg border-gray-300 border bg-gray-50 py-2 px-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{t.portLabel}</label>
                  <input
                    type="text"
                    name="port"
                    value={config.port}
                    onChange={handleChange}
                    className="block w-full rounded-lg border-gray-300 border bg-gray-50 py-2 px-3 text-sm focus:border-indigo-500 focus:ring-indigo-500 text-center"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">{t.userLabel}</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User size={14} className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="user"
                      value={config.user}
                      onChange={handleChange}
                      className="pl-9 block w-full rounded-lg border-gray-300 border bg-gray-50 py-2 px-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                    />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">{t.passLabel}</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock size={14} className="text-gray-400" />
                    </div>
                    <input
                      type="password"
                      name="pass"
                      value={config.pass}
                      onChange={handleChange}
                      className="pl-9 block w-full rounded-lg border-gray-300 border bg-gray-50 py-2 px-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                    />
                </div>
              </div>

              {/* Status Messages */}
              {errorMsg && (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg text-xs mt-2">
                  <AlertCircle size={16} />
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={status === EmailStatus.SENDING || !campaign}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-white font-medium transition-all mt-4
                  ${status === EmailStatus.SENDING || !campaign
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg'
                  }`}
              >
                {status === EmailStatus.SENDING ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    {t.sending}
                  </>
                ) : (
                  <>
                    {t.sendAction} <Send size={16} />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmtpModal;