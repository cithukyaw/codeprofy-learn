import { BrevoClient } from "@getbrevo/brevo";
import { APP_NAME } from "@/lib/constants";

type MailParams = {
  to: string;
  toName?: string;
  subject: string;
  htmlContent: string;
};

function getBrevoConfig() {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  const senderName = process.env.BREVO_SENDER_NAME?.trim();
  const adminEmail = process.env.ADMIN_EMAIL?.trim();

  if (!apiKey || !senderEmail) {
    return null;
  }

  return { apiKey, senderEmail, senderName: senderName || APP_NAME, adminEmail };
}

export async function sendMail({ to, toName, subject, htmlContent }: MailParams): Promise<void> {
  const config = getBrevoConfig();

  if (!config) {
    return;
  }

  const client = new BrevoClient({ apiKey: config.apiKey });

  const toRecipients = [{ email: to, ...(toName ? { name: toName } : {}) }];

  const bccRecipients = config.adminEmail
    ? [{ email: config.adminEmail }]
    : undefined;

  try {
    await client.transactionalEmails.sendTransacEmail({
      sender: { email: config.senderEmail, name: config.senderName },
      to: toRecipients,
      bcc: bccRecipients,
      subject,
      htmlContent,
    });
  } catch (error) {
    console.error("Failed to send email via Brevo.", error);
  }
}
