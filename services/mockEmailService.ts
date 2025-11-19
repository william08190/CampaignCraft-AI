import { GeneratedCampaign, SmtpConfig } from "../types";

/**
 * Simulates sending an email via SMTP.
 * NOTE: Direct SMTP connections are not possible from a browser due to security restrictions.
 * In a real production app, this function would call a backend API endpoint (e.g., /api/send-email)
 * which would then handle the SMTP connection using a library like Nodemailer.
 */
export const sendCampaignEmail = async (
  smtpConfig: SmtpConfig,
  campaign: GeneratedCampaign
): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Simulate network delay
    setTimeout(() => {
      // Basic validation
      if (!smtpConfig.host || !smtpConfig.port || !smtpConfig.user || !smtpConfig.pass || !smtpConfig.to) {
        reject(new Error("Missing SMTP configuration"));
        return;
      }

      // Log the "Sent" email for debugging/demo purposes
      console.group("📧 Mock SMTP Send");
      console.log("Host:", smtpConfig.host);
      console.log("Port:", smtpConfig.port);
      console.log("User:", smtpConfig.user);
      console.log("To:", smtpConfig.to);
      console.log("Subject:", campaign.subjectLines[0]);
      console.groupEnd();

      // Simulate a random failure rate (optional, currently set to always succeed for demo)
      const success = true; 

      if (success) {
        resolve();
      } else {
        reject(new Error("Connection timeout"));
      }
    }, 2000); // 2 seconds delay
  });
};