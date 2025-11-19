export interface CampaignData {
  subjectLines: string[];
  preheader: string;
  headline: string;
  bodyContent: string; // Markdown or HTML formatted text
  callToAction: string;
  visualDescription: string; // The prompt used for the image
}

export interface GeneratedCampaign extends CampaignData {
  imageUrl?: string;
}

export enum GenerationStatus {
  IDLE = 'IDLE',
  GENERATING_TEXT = 'GENERATING_TEXT',
  GENERATING_IMAGE = 'GENERATING_IMAGE',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface ReferenceDocument {
  data: string; // Base64 string (without data: prefix for service usage, or full data url for UI)
  mimeType: string;
  name: string;
}

export interface CampaignInput {
  topic: string;
  audience: string;
  tone: string;
  referenceImages: string[]; // Array of Base64 strings
  referenceDocument?: ReferenceDocument;
}

export interface SmtpConfig {
  host: string;
  port: string;
  user: string;
  pass: string;
  to: string;
}

export enum EmailStatus {
  IDLE = 'IDLE',
  SENDING = 'SENDING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}