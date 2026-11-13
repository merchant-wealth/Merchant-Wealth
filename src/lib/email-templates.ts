/**
 * Merchant Wealth - Global Modern Email Template System
 * Designed after the modern fintech minimalist standard (Stripe / Vest / Wise).
 * Features clean left-aligned typography, brand badge, prominent code typography,
 * modern action buttons, and minimalist compliance footer.
 */

export interface EmailAction {
  text: string;
  url: string;
}

export interface LuxuryEmailOptions {
  heading: string;
  subheading?: string;
  preheader?: string;
  contentHtml?: string;
  content?: string; // backwards compatibility alias for contentHtml
  infoTable?: Record<string, string>;
  action?: EmailAction;
  otpCode?: string;
  footerNote?: string;
  footerText?: string;
  helperText?: string;
}

/**
 * Global Base Template: The single design system for all Merchant Wealth emails
 */
export function generateLuxuryEmailHtml(options: LuxuryEmailOptions): string {
  const {
    heading,
    preheader,
    action,
    otpCode,
    infoTable,
    helperText,
  } = options;

  const contentHtml = options.contentHtml || options.content || '';
  const currentYear = new Date().getFullYear();
  const preheaderText = preheader || heading;

  // Modern prominent OTP display matching reference design
  const otpSectionHtml = otpCode
    ? `
      <div style="margin: 28px 0 20px;">
        <div style="
          font-size: 40px;
          font-weight: 800;
          letter-spacing: 4px;
          color: #0F172A;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          line-height: 1.1;
        ">
          ${otpCode}
        </div>
        <div style="font-size: 13px; font-weight: 500; color: #64748B; margin-top: 8px;">
          ${helperText || 'Valid for 15 minutes • Never share this code with anyone'}
        </div>
      </div>
    `
    : '';

  // Structured Info Section matching the right-hand card in reference
  let tableHtml = '';
  if (infoTable && Object.keys(infoTable).length > 0) {
    const rows = Object.entries(infoTable)
      .map(
        ([key, value]) => `
          <div style="margin-bottom: 8px; font-size: 14px; line-height: 1.5;">
            <span style="color: #64748B; font-weight: 500;">${key}:</span>
            <span style="color: #0F172A; font-weight: 600; margin-left: 6px;">${value}</span>
          </div>`
      )
      .join('');

    tableHtml = `
      <div style="margin: 24px 0; padding: 18px 0; border-top: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0;">
        ${rows}
      </div>
    `;
  }

  // Modern action button matching reference
  const actionButtonHtml = action
    ? `
      <div style="margin: 28px 0;">
        <!--[if mso]>
        <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${action.url}" style="height:48px;v-text-anchor:middle;width:240px;" arcsize="16%" stroke="f" fillcolor="#059669">
          <w:anchorlock/>
          <center style="color:#ffffff;font-family:sans-serif;font-size:15px;font-weight:bold;">${action.text}</center>
        </v:roundrect>
        <![endif]-->
        <!--[if !mso]><!-- -->
        <a href="${action.url}" target="_blank" style="
          display: inline-block;
          background-color: #059669;
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          text-decoration: none;
          padding: 13px 28px;
          border-radius: 8px;
          text-align: center;
          box-shadow: 0 2px 4px rgba(5, 150, 105, 0.2);
        ">
          ${action.text}
        </a>
        <!--<![endif]-->
      </div>
    `
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>${heading}</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td {font-family: Arial, Helvetica, sans-serif !important;}
  </style>
  <![endif]-->
</head>
<body style="margin: 0; padding: 0; background-color: #F8FAFC; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <!-- Preheader text for email inbox preview -->
  <span style="display: none !important; visibility: hidden; opacity: 0; color: transparent; height: 0; width: 0; mso-hide: all;">
    ${preheaderText}
  </span>

  <table width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation" style="background-color: #F8FAFC; padding: 40px 16px;">
    <tr>
      <td align="center">
        <!-- Main Card Container -->
        <table width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation" style="max-width: 540px; background-color: #FFFFFF; border-radius: 20px; border: 1px solid #E2E8F0; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04); overflow: hidden;">
          <tr>
            <td style="padding: 40px 40px 36px; text-align: left;">
              
              <!-- Top Modern Logo Mark (Matching reference style: circular accent + pill) -->
              <table border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom: 28px;">
                <tr>
                  <td style="vertical-align: middle;">
                    <!-- Coral/Emerald Accent Dot -->
                    <div style="display: inline-block; width: 14px; height: 14px; background-color: #10B981; border-radius: 50%; margin-right: 8px; vertical-align: middle;"></div>
                    <!-- Navy Capsule Mark -->
                    <div style="display: inline-block; width: 44px; height: 14px; background-color: #0B132B; border-radius: 7px; vertical-align: middle;"></div>
                  </td>
                  <td style="vertical-align: middle; padding-left: 12px;">
                    <span style="font-size: 15px; font-weight: 800; letter-spacing: -0.3px; color: #0B132B;">
                      Merchant <span style="color: #059669;">Wealth</span>
                    </span>
                  </td>
                </tr>
              </table>

              <!-- Main Heading -->
              <h1 style="margin: 0 0 16px; font-size: 24px; font-weight: 700; color: #0F172A; line-height: 1.3; letter-spacing: -0.4px;">
                ${heading}
              </h1>

              <!-- Paragraph Content -->
              <div style="font-size: 15px; line-height: 1.65; color: #475569;">
                ${contentHtml}
              </div>

              <!-- OTP Section -->
              ${otpSectionHtml}

              <!-- Action Button -->
              ${actionButtonHtml}

              <!-- Info Table -->
              ${tableHtml}

              <!-- Secondary Support & Help Note -->
              <div style="margin-top: 24px; font-size: 14px; line-height: 1.6; color: #64748B;">
                <p style="margin: 0 0 8px;">
                  Didn't request this? Don't worry, simply ignore this email.
                </p>
                <p style="margin: 0;">
                  If you need assistance, you can always reach out to us at <a href="mailto:support@merchantwealth.in" style="color: #059669; text-decoration: underline; font-weight: 500;">support@merchantwealth.in</a>.
                </p>
              </div>

              <!-- Sign-off -->
              <div style="margin-top: 28px; font-size: 14px; font-weight: 600; color: #0F172A;">
                Merchant Wealth team
              </div>

            </td>
          </tr>

          <!-- Footer Area with Socials & Legal -->
          <tr>
            <td style="background-color: #F8FAFC; padding: 24px 40px; border-top: 1px solid #E2E8F0; text-align: center;">
              
              <!-- Social Links Row -->
              <div style="margin-bottom: 12px; font-size: 13px; color: #64748B;">
                <a href="https://merchantwealth.in" target="_blank" style="color: #475569; text-decoration: none; font-weight: 600; margin: 0 8px;">Website</a>
                &bull;
                <a href="https://merchantwealth.in/calculator" target="_blank" style="color: #475569; text-decoration: none; font-weight: 600; margin: 0 8px;">Calculators</a>
                &bull;
                <a href="https://merchantwealth.in/blog" target="_blank" style="color: #475569; text-decoration: none; font-weight: 600; margin: 0 8px;">Insights</a>
                &bull;
                <a href="mailto:support@merchantwealth.in" style="color: #475569; text-decoration: none; font-weight: 600; margin: 0 8px;">Support</a>
              </div>

              <!-- Registration & Legal -->
              <p style="margin: 0 0 6px; font-size: 12px; color: #94A3B8;">
                Copyright &copy; ${currentYear} Merchant Wealth. All rights reserved.
              </p>
              <p style="margin: 0 0 8px; font-size: 12px; color: #94A3B8;">
                <a href="https://merchantwealth.in/terms" target="_blank" style="color: #64748B; text-decoration: underline;">Terms and Conditions</a>
                &nbsp;|&nbsp;
                <a href="https://merchantwealth.in/privacy" target="_blank" style="color: #64748B; text-decoration: underline;">Privacy Notice</a>
              </p>

              <!-- AMFI Disclaimer -->
              <p style="margin: 10px 0 0; font-size: 11px; color: #94A3B8; line-height: 1.4;">
                AMFI Regd. Mutual Fund Distributor. Mutual fund investments are subject to market risks. Read all scheme-related documents carefully before investing.
              </p>

            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// Export both names for 100% compatibility across existing actions
export const generateEmailHtml = generateLuxuryEmailHtml;

/* -------------------------------------------------------------------------- */
/*                           SPECIALIZED EMAIL BUILDERS                       */
/* -------------------------------------------------------------------------- */

/**
 * 1. Signup Email Verification OTP
 */
export function getSignupVerificationEmail({
  fullName,
  otpCode,
}: {
  fullName?: string;
  otpCode: string;
}) {
  const name = fullName ? fullName.trim() : 'there';
  return {
    subject: `${otpCode} is your Merchant Wealth verification code`,
    html: generateLuxuryEmailHtml({
      heading: 'Verify your email address',
      preheader: `Your verification code is ${otpCode}. Enter it to activate your Merchant Wealth account.`,
      otpCode,
      helperText: 'Valid for 15 minutes • Copy and paste into the verification box',
      contentHtml: `
        <p style="margin: 0 0 12px;">Hi ${name},</p>
        <p style="margin: 0;">Welcome to <strong>Merchant Wealth</strong>. Copy the following code to confirm your email and complete your registration:</p>
      `,
    }),
  };
}

/**
 * 2. Password Reset OTP & Link
 */
export function getPasswordResetEmail({
  fullName,
  otpCode,
  resetUrl,
}: {
  fullName?: string;
  otpCode: string;
  resetUrl?: string;
}) {
  const name = fullName ? fullName.trim() : 'there';
  return {
    subject: `${otpCode} is your password reset code`,
    html: generateLuxuryEmailHtml({
      heading: 'Reset your password',
      preheader: `Forgot your password? We can help. Use code ${otpCode} to create your new password.`,
      otpCode,
      helperText: 'Valid for 15 minutes • Copy and paste into the reset screen',
      action: resetUrl ? { text: 'Reset password in browser', url: resetUrl } : undefined,
      contentHtml: `
        <p style="margin: 0 0 12px;">Hi ${name},</p>
        <p style="margin: 0 0 12px;">Forgot your password? We can help. Copy the following code and create your new password:</p>
        ${resetUrl ? '<p style="margin: 0;">If you are on your computer or mobile device, you can also click the button below to reset directly:</p>' : ''}
      `,
    }),
  };
}

/**
 * 3. Welcome Client Onboarding Email
 */
export function getWelcomeEmail({
  fullName,
  dashboardUrl = 'https://merchantwealth.in/dashboard',
}: {
  fullName?: string;
  dashboardUrl?: string;
}) {
  const name = fullName ? fullName.trim() : 'there';
  return {
    subject: 'Welcome to Merchant Wealth - Account Activated',
    html: generateLuxuryEmailHtml({
      heading: 'Your account is ready',
      preheader: 'Your Merchant Wealth account has been verified successfully.',
      action: { text: 'Go to your dashboard', url: dashboardUrl },
      contentHtml: `
        <p style="margin: 0 0 12px;">Hi ${name},</p>
        <p style="margin: 0 0 12px;">We have verified your email and your <strong>Merchant Wealth</strong> client portal is now active.</p>
        <p style="margin: 0;">You can now track your mutual fund goals, calculate compounding returns, and consult with our AMFI-registered advisory team anytime.</p>
      `,
    }),
  };
}

/**
 * 4. Contact Form - Admin Notification
 */
export function getInquiryAdminEmail({
  name,
  email,
  phone,
  subject,
  message,
  preferredContact,
}: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  preferredContact?: string;
}) {
  return {
    subject: `New Inquiry: ${subject} (${name})`,
    html: generateLuxuryEmailHtml({
      heading: 'New inquiry received',
      contentHtml: `
        <p style="margin: 0 0 12px;">You have received a new inquiry from <strong>${name}</strong>.</p>
        <div style="background-color: #F8FAFC; border-left: 3px solid #10B981; padding: 14px 16px; border-radius: 6px; font-size: 14px; color: #1E293B; line-height: 1.5;">
          ${message.replace(/\n/g, '<br/>')}
        </div>
      `,
      infoTable: {
        Client: name,
        Email: email,
        Phone: phone || 'Not Provided',
        Subject: subject,
        'Preferred Contact': preferredContact || 'Email',
      },
      action: {
        text: 'Reply via Admin Panel',
        url: 'https://merchantwealth.in/admin?tab=inquiries',
      },
    }),
  };
}

/**
 * 5. Contact Form - Client Confirmation Receipt
 */
export function getInquiryUserConfirmationEmail({
  name,
  subject,
}: {
  name: string;
  subject: string;
}) {
  return {
    subject: `We received your message: ${subject}`,
    html: generateLuxuryEmailHtml({
      heading: 'We have received your message',
      preheader: 'Thank you for reaching out to Merchant Wealth.',
      action: {
        text: 'Explore Mutual Fund Calculators',
        url: 'https://merchantwealth.in/calculator',
      },
      contentHtml: `
        <p style="margin: 0 0 12px;">Hi ${name},</p>
        <p style="margin: 0 0 12px;">Thank you for contacting <strong>Merchant Wealth</strong> regarding <em>"${subject}"</em>.</p>
        <p style="margin: 0;">An AMFI-registered advisor is reviewing your request and will get back to you within 24 business hours.</p>
      `,
    }),
  };
}

/**
 * 6. Contact Form - Admin Reply to Client
 */
export function getInquiryReplyEmail({
  userName,
  subject,
  replyContent,
}: {
  userName: string;
  subject: string;
  replyContent: string;
}) {
  return {
    subject: `Re: ${subject} - Merchant Wealth`,
    html: generateLuxuryEmailHtml({
      heading: 'Response to your inquiry',
      contentHtml: `
        <p style="margin: 0 0 12px;">Hi ${userName},</p>
        <div style="background-color: #F8FAFC; border-left: 3px solid #10B981; padding: 16px; border-radius: 8px; font-size: 15px; line-height: 1.6; color: #0F172A; margin: 16px 0;">
          ${replyContent.replace(/\n/g, '<br/>')}
        </div>
        <p style="margin: 0;">If you have any further questions, feel free to reply directly to this email.</p>
      `,
      action: {
        text: 'Visit Client Portal',
        url: 'https://merchantwealth.in/dashboard',
      },
    }),
  };
}

/**
 * 7. Newsletter Welcome - To Client
 */
export function getNewsletterWelcomeEmail({
  name,
}: {
  name?: string;
}) {
  const clientName = name ? name.trim() : 'there';
  return {
    subject: 'You are subscribed to Merchant Wealth Insights',
    html: generateLuxuryEmailHtml({
      heading: 'You are subscribed',
      action: {
        text: 'Read latest articles',
        url: 'https://merchantwealth.in/blog',
      },
      contentHtml: `
        <p style="margin: 0 0 12px;">Hi ${clientName},</p>
        <p style="margin: 0 0 12px;">Thank you for subscribing to <strong>Merchant Wealth Weekly Insights</strong>.</p>
        <p style="margin: 0;">You will receive curated market analyses, SIP investment strategies, and mutual fund guides directly in your inbox.</p>
      `,
    }),
  };
}

/**
 * 8. Newsletter Admin Notification
 */
export function getNewsletterAdminEmail({
  name,
  email,
  phone,
  preference,
}: {
  name: string;
  email: string;
  phone?: string;
  preference?: string;
}) {
  return {
    subject: `New Newsletter Subscriber: ${name}`,
    html: generateLuxuryEmailHtml({
      heading: 'New newsletter subscriber',
      contentHtml: `
        <p style="margin: 0 0 12px;">A new reader has joined the Merchant Wealth mailing list.</p>
      `,
      infoTable: {
        Subscriber: name,
        Email: email,
        Phone: phone || 'Not Provided',
        Preference: preference || 'Email',
      },
      action: {
        text: 'View in Admin Panel',
        url: 'https://merchantwealth.in/admin?tab=newsletter',
      },
    }),
  };
}
