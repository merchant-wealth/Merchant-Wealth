import nodemailer from 'nodemailer';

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
    const host = process.env.SMTP_HOST || 'smtp-relay.brevo.com';
    const port = Number(process.env.SMTP_PORT) || 587;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const fromEmail = process.env.SMTP_FROM_EMAIL || 'no-reply@merchantwealth.in';
    const fromName = process.env.SMTP_FROM_NAME || 'Merchant Wealth';

    if (!user || !pass || pass.trim() === '') {
      console.warn(`[Email System] SMTP_PASS is empty or credentials not set. Simulated email sent to: ${to}`);
      return { success: true, messageId: 'simulated-dev-id' };
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });

    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to,
      replyTo: replyTo || fromEmail || 'support@merchantwealth.in',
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
