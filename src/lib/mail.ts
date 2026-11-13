import nodemailer from 'nodemailer';

const host = process.env.SMTP_HOST || 'smtp-relay.brevo.com';
const port = Number(process.env.SMTP_PORT) || 587;
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;

const transporter = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  auth: user && pass ? { user, pass } : undefined,
  // Reasonable timeouts so requests don't hang indefinitely if SMTP server is down
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 10000,
});

export const sendEmail = async ({
  to,
  subject,
  html,
  replyTo,
}: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> => {
  try {
    if (!user || !pass) {
      console.warn('[Email System] SMTP credentials not set. Simulated email sent to:', to);
      return { success: true, messageId: 'simulated-dev-id' };
    }

    const info = await transporter.sendMail({
      from: '"Merchant Wealth" <no-reply@merchantwealth.in>',
      to,
      replyTo: replyTo || 'support@merchantwealth.in',
      subject,
      html,
    });

    console.log('[Email System] Message sent successfully to %s: %s', to, info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error: any) {
    console.error('[Email System] Failed to send email to', to, error.message || error);
    return { success: false, error: error.message || 'Failed to deliver email' };
  }
};

export const sendSupportEmail = async ({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> => {
  return sendEmail({
    to,
    subject,
    html,
    replyTo: 'support@merchantwealth.in',
  });
};
