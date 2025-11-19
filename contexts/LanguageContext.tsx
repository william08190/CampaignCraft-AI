import React, { createContext, useState, useContext, ReactNode } from 'react';

type Language = 'en' | 'zh';

export const translations = {
  en: {
    appTitle: "CampaignCraft AI",
    navTemplates: "Templates",
    navAutomations: "Automations",
    export: "Export Campaign",
    sendEmail: "Send via Email",
    campaignSetup: "Campaign Setup",
    topicLabel: "Product or Campaign Topic",
    topicPlaceholder: "e.g., Launching a new line of sustainable bamboo sunglasses for summer",
    audienceLabel: "Target Audience",
    audiencePlaceholder: "e.g., Eco-conscious travelers aged 25-40",
    toneLabel: "Tone of Voice",
    tones: [
      { value: "Professional & Persuasive", label: "Professional & Persuasive" },
      { value: "Fun & Playful", label: "Fun & Playful" },
      { value: "Urgent & Exciting", label: "Urgent & Exciting" },
      { value: "Empathetic & Supportive", label: "Empathetic & Supportive" },
      { value: "Luxury & Sophisticated", label: "Luxury & Sophisticated" },
      { value: "Minimalist & Direct", label: "Minimalist & Direct" }
    ],
    imagesLabel: "Product Images (Optional)",
    addImage: "Add Image",
    docsLabel: "Product Documentation (Optional)",
    uploadDoc: "Upload PDF or Text spec",
    generateBtn: "Generate Campaign",
    generatingText: "Analyzing & Writing...",
    generatingImage: "Designing Visuals...",
    proTipsTitle: "Pro Tips",
    proTips: [
      "Upload multiple product angles for better visual accuracy.",
      "Attach product specs (PDF) to include precise technical details.",
      "Define the audience demographics clearly."
    ],
    previewTitle: "Campaign Preview",
    readyToSend: "Ready to Send",
    noCampaignTitle: "No Campaign Generated Yet",
    noCampaignDesc: "Enter your campaign details on the left to generate a complete email marketing package powered by Gemini & Imagen.",
    subjectLines: "Subject Line Options",
    highOpenRate: "High Open Rate",
    inboxPreview: "Inbox Preview",
    generatingVisual: "Generating visual with Imagen...",
    imageFail: "Image generation failed.",
    copyImage: "Copy Image URL",
    preheaderLabel: "Preheader:",
    footerRights: "All rights reserved.",
    unsubscribe: "Unsubscribe",
    viewBrowser: "View in browser",
    privacy: "Privacy Policy",
    errorPrefix: "Error:",
    generatingVisualStatus: "Generating visual with AI...",
    
    // SMTP / Email Sending
    smtpTitle: "Send Campaign via SMTP",
    smtpDesc: "Configure your SMTP server details to send this campaign directly.",
    smtpSettings: "SMTP Server Settings",
    hostLabel: "SMTP Host",
    hostPlaceholder: "e.g., smtp.gmail.com",
    portLabel: "Port",
    userLabel: "Username / Email",
    passLabel: "Password / App Password",
    recipientLabel: "Recipient Email",
    recipientPlaceholder: "recipient@example.com",
    sendAction: "Send Email",
    sending: "Sending...",
    emailSuccess: "Email sent successfully!",
    emailError: "Failed to send email. Please check your SMTP settings.",
    missingFields: "Please fill in all fields."
  },
  zh: {
    appTitle: "营销大师 AI",
    navTemplates: "模板",
    navAutomations: "自动化",
    export: "导出营销活动",
    sendEmail: "邮件发送",
    campaignSetup: "营销活动设置",
    topicLabel: "产品或营销主题",
    topicPlaceholder: "例如：夏季推出的新款可持续竹制太阳镜系列",
    audienceLabel: "目标受众",
    audiencePlaceholder: "例如：25-40 岁的环保旅行者",
    toneLabel: "语气风格",
    tones: [
      { value: "Professional & Persuasive", label: "专业且具说服力" },
      { value: "Fun & Playful", label: "有趣且俏皮" },
      { value: "Urgent & Exciting", label: "紧迫且激动人心" },
      { value: "Empathetic & Supportive", label: "共情且支持性" },
      { value: "Luxury & Sophisticated", label: "奢华且精致" },
      { value: "Minimalist & Direct", label: "极简且直接" }
    ],
    imagesLabel: "产品图片（可选）",
    addImage: "添加图片",
    docsLabel: "产品文档（可选）",
    uploadDoc: "上传 PDF 或文本说明",
    generateBtn: "生成营销活动",
    generatingText: "正在分析与撰写...",
    generatingImage: "正在设计视觉效果...",
    proTipsTitle: "专业提示",
    proTips: [
      "上传多个产品角度以获得更好的视觉准确性。",
      "附上产品规格（PDF）以包含精确的技术细节。",
      "清晰定义受众群体。"
    ],
    previewTitle: "营销活动预览",
    readyToSend: "准备发送",
    noCampaignTitle: "尚未生成营销活动",
    noCampaignDesc: "在左侧输入您的营销活动详细信息，使用 Gemini 和 Imagen 生成完整的电子邮件营销方案。",
    subjectLines: "邮件主题选项",
    highOpenRate: "高打开率",
    inboxPreview: "收件箱预览",
    generatingVisual: "正在使用 AI 生成视觉效果...",
    imageFail: "图片生成失败。",
    copyImage: "复制图片链接",
    preheaderLabel: "预览摘要：",
    footerRights: "版权所有。",
    unsubscribe: "取消订阅",
    viewBrowser: "在浏览器中查看",
    privacy: "隐私政策",
    errorPrefix: "错误：",
    generatingVisualStatus: "正在生成视觉效果...",

    // SMTP / Email Sending
    smtpTitle: "通过 SMTP 发送营销活动",
    smtpDesc: "配置您的 SMTP 服务器详细信息以直接发送此营销活动。",
    smtpSettings: "SMTP 服务器设置",
    hostLabel: "SMTP 主机",
    hostPlaceholder: "例如：smtp.gmail.com",
    portLabel: "端口",
    userLabel: "用户名 / 邮箱",
    passLabel: "密码 / 应用专用密码",
    recipientLabel: "收件人邮箱",
    recipientPlaceholder: "recipient@example.com",
    sendAction: "发送邮件",
    sending: "正在发送...",
    emailSuccess: "邮件发送成功！",
    emailError: "发送失败。请检查您的 SMTP 设置。",
    missingFields: "请填写所有字段。"
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations.en;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: translations[language] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};