/**
 * Merchant Wealth - Unified Global Luxury Email Template System
 * Single source of truth for all transactional, onboarding, and advisory emails.
 * Pixel-perfect across Gmail, Apple Mail, Outlook, iOS, and Android.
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
  showSecurityBadge?: boolean;
}

/**
 * Global Base Template: The single design system for all Merchant Wealth emails
 */
export function generateLuxuryEmailHtml(options: LuxuryEmailOptions): string {
  const {
    heading,
    subheading = 'AMFI Regd. Mutual Fund Distributor | Holistic Wealth Management',
    preheader,
    action,
    otpCode,
    infoTable,
    showSecurityBadge = true,
  } = options;

  const contentHtml = options.contentHtml || options.content || '';
  const footerNote = options.footerNote || options.footerText;
  const currentYear = new Date().getFullYear();
  const preheaderText = preheader || heading;

  // Split OTP into individual luxury bordered digit boxes
  const otpDigitsHtml = otpCode
    ? otpCode
        .split('')
        .map(
          (digit) => `
            <td style="padding: 0 4px; text-align: center;">
              <div style="
                display: inline-block;
                width: 46px;
                height: 54px;
                line-height: 54px;
                text-align: center;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                font-size: 28px;
                font-weight: 800;
                color: #047857;
                background-color: #ECFDF5;
                border: 2px solid #10B981;
                border-radius: 10px;
                box-shadow: 0 2px 6px rgba(16, 185, 129, 0.15);
              ">${digit}</div>
            </td>`
        )
        .join('')
    : '';

  const otpSectionHtml = otpCode
    ? `
      <div style="margin: 32px 0 24px; text-align: center;">
        <p style="margin: 0 0 14px; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #64748B;">
          Your 6-Digit Verification Code
        </p>
        <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin: 0 auto;">
          <tr>
            ${otpDigitsHtml}
          </tr>
        </table>
        <p style="margin: 14px 0 0; font-size: 13px; color: #94A3B8;">
          This code expires in <strong>15 minutes</strong>. Never share this code with anyone.
        </p>
      </div>
    `
    : '';

  // Structured Info Table
  let tableHtml = '';
  if (infoTable && Object.keys(infoTable).length > 0) {
    const rows = Object.entries(infoTable)
      .map(
        ([key, value]) => `
          <tr>
            <td style="padding: 12px 16px; font-weight: 600; color: #475569; font-size: 13px; border-bottom: 1px solid #E2E8F0; width: 38%; vertical-align: top;">
              ${key}
            </td>
            <td style="padding: 12px 16px; color: #0F172A; font-weight: 600; font-size: 14px; border-bottom: 1px solid #E2E8F0; text-align: right; vertical-align: top;">
              ${value}
            </td>
          </tr>`
      )
      .join('');

    tableHtml = `
      <div style="margin: 24px 0; background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
        <table width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation">
          ${rows}
        </table>
      </div>
    `;
  }

  // Action Button
  const actionButtonHtml = action
    ? `
      <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin: 28px auto;">
        <tr>
          <td align="center" style="border-radius: 50px;" bgcolor="#059669">
            <a href="${action.url}" target="_blank" style="
              display: inline-block;
              padding: 14px 36px;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              font-size: 15px;
              font-weight: 700;
              color: #ffffff;
              text-decoration: none;
              border-radius: 50px;
              background-color: #059669;
              box-shadow: 0 4px 14px rgba(5, 150, 105, 0.35);
              letter-spacing: 0.3px;
            ">
              ${action.text} &rarr;
            </a>
          </td>
        </tr>
      </table>
    `
    : '';

  // Security Tip Callout
  const securityCalloutHtml = showSecurityBadge
    ? `
      <div style="margin-top: 28px; padding: 14px 18px; background-color: #F8FAFC; border-left: 3px solid #10B981; border-radius: 6px;">
        <p style="margin: 0; font-size: 12px; color: #64748B; line-height: 1.5;">
          <strong style="color: #0F172A;">Security Tip:</strong> Merchant Wealth representatives will never ask for your passwords, OTP codes, or confidential PINs via email or phone.
        </p>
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
<body style="margin: 0; padding: 0; background-color: #0B132B; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <!-- Preheader text for email clients -->
  <span style="display: none !important; visibility: hidden; opacity: 0; color: transparent; height: 0; width: 0; mso-hide: all;">
    ${preheaderText}
  </span>

  <table width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation" style="background-color: #0B132B; padding: 40px 16px;">
    <tr>
      <td align="center">
        <!-- Main Container Card -->
        <table width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation" style="max-width: 580px; background-color: #FFFFFF; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.35);">
          
          <!-- Luxury Brand Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0B132B 0%, #1C2541 100%); padding: 36px 32px 30px; text-align: center; border-bottom: 3px solid #10B981;">
              <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td align="center">
                    <h1 style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 26px; font-weight: 800; color: #FFFFFF; letter-spacing: 0.5px;">
                      MERCHANT <span style="color: #34D399;">WEALTH</span>
                    </h1>
                    <div style="display: inline-block; margin-top: 10px; padding: 4px 14px; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 20px;">
                      <span style="font-size: 11px; font-weight: 700; color: #6EE7B7; text-transform: uppercase; letter-spacing: 1px;">
                        ${subheading}
                      </span>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content Area -->
          <tr>
            <td style="padding: 36px 36px 28px; color: #1E293B;">
              <h2 style="margin: 0 0 16px; font-size: 22px; font-weight: 700; color: #0F172A; text-align: center; line-height: 1.35;">
                ${heading}
              </h2>
              
              <div style="font-size: 15px; line-height: 1.7; color: #475569;">
                ${contentHtml}
              </div>

              ${tableHtml}

              ${otpSectionHtml}

              ${actionButtonHtml}

              ${securityCalloutHtml}

              <!-- Formal Sign-Off -->
              <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid #E2E8F0; font-size: 14px; color: #64748B;">
                Warm regards,<br>
                <strong style="color: #0F172A; font-size: 15px;">Merchant Wealth Advisory Team</strong><br>
                <span style="font-size: 12px; color: #94A3B8;">Holistic Wealth Management & Financial Planning</span>
              </div>
            </td>
          </tr>

          <!-- Footer Area -->
          <tr>
            <td style="background-color: #F8FAFC; padding: 24px 32px; text-align: center; border-top: 1px solid #E2E8F0;">
              <p style="margin: 0 0 8px; font-size: 13px; color: #64748B;">
                <a href="https://merchantwealth.in" target="_blank" style="color: #059669; text-decoration: none; font-weight: 600;">www.merchantwealth.in</a>
                &nbsp;&bull;&nbsp;
                <a href="mailto:support@merchantwealth.in" style="color: #64748B; text-decoration: none;">support@merchantwealth.in</a>
              </p>
              ${
                footerNote
                  ? `<p style="margin: 6px 0; font-size: 11px; color: #94A3B8; line-height: 1.4;">${footerNote}</p>`
                  : ''
              }
              <p style="margin: 8px 0 0; font-size: 11px; color: #94A3B8; line-height: 1.45;">
                Mutual fund investments are subject to market risks. Read all scheme-related documents carefully before investing.<br>
                &copy; ${currentYear} Merchant Wealth. All rights reserved.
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

// Export both names for backwards compatibility across existing actions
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
  const name = fullName ? fullName.trim() : 'Valued Client';
  return {
    subject: `Your Merchant Wealth Verification Code: ${otpCode}`,
    html: generateLuxuryEmailHtml({
      heading: 'Verify Your Email Address',
      preheader: `Your verification code is ${otpCode}. Complete your registration with Merchant Wealth.`,
      otpCode,
      contentHtml: `
        <p>Dear <strong>${name}</strong>,</p>
        <p>Welcome to <strong>Merchant Wealth</strong>. You are just one step away from accessing your personal wealth management portal and personalized investment tools.</p>
        <p>Please enter the 6-digit verification code below on the screen to confirm your email and activate your account:</p>
      `,
      footerNote: 'If you did not initiate this registration, please disregard this email or contact support.',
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
  const name = fullName ? fullName.trim() : 'Valued Client';
  return {
    subject: `Password Reset Code: ${otpCode} - Merchant Wealth`,
    html: generateLuxuryEmailHtml({
      heading: 'Password Reset Request',
      preheader: `Your password reset code is ${otpCode}.`,
      otpCode,
      action: resetUrl ? { text: 'Reset Password in Browser', url: resetUrl } : undefined,
      contentHtml: `
        <p>Dear <strong>${name}</strong>,</p>
        <p>We received a request to reset your password for your <strong>Merchant Wealth</strong> account.</p>
        <p>You can verify your identity using the 6-digit code below, or click the button to set a new password:</p>
      `,
      footerNote: 'If you did not request a password reset, your account is safe and no changes have been made.',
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
  const name = fullName ? fullName.trim() : 'Valued Client';
  return {
    subject: 'Welcome to Merchant Wealth - Your Financial Future Begins',
    html: generateLuxuryEmailHtml({
      heading: 'Welcome to Merchant Wealth',
      preheader: 'Your account is verified and ready. Explore your financial planning tools today.',
      action: { text: 'Go to Your Dashboard', url: dashboardUrl },
      contentHtml: `
        <p>Dear <strong>${name}</strong>,</p>
        <p>Congratulations! Your Merchant Wealth client account has been successfully verified.</p>
        <p>As a registered member, you now have access to:</p>
        <ul style="padding-left: 20px; margin: 12px 0; color: #334155;">
          <li style="margin-bottom: 8px;"><strong>Interactive SIP & Lumpsum Calculators</strong> with real compounding projections.</li>
          <li style="margin-bottom: 8px;"><strong>Risk Profile Assessments</strong> tailored to your financial timeline.</li>
          <li style="margin-bottom: 8px;"><strong>Direct Advisory Consultation</strong> with our AMFI-registered experts.</li>
        </ul>
        <p>Click below to log in and start planning your financial goals.</p>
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
    subject: `New Inquiry: ${subject} - from ${name}`,
    html: generateLuxuryEmailHtml({
      heading: 'New Client Inquiry Received',
      subheading: 'Client Support Portal',
      contentHtml: `
        <p>A new client inquiry has been submitted via the Merchant Wealth website.</p>
        <p><strong>Message Details:</strong></p>
        <div style="padding: 16px; background-color: #F8FAFC; border-radius: 8px; border-left: 3px solid #059669; font-size: 14px; line-height: 1.6; color: #1E293B;">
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
        text: 'Manage Inquiries in Admin Panel',
        url: 'https://merchantwealth.in/admin?tab=inquiries',
      },
      footerNote: 'Merchant Wealth Internal Advisory Notification',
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
    subject: `We Received Your Inquiry: ${subject} - Merchant Wealth`,
    html: generateLuxuryEmailHtml({
      heading: 'Thank You for Contacting Us',
      preheader: 'We have received your message and an AMFI-registered advisor will reach out shortly.',
      contentHtml: `
        <p>Dear <strong>${name}</strong>,</p>
        <p>Thank you for reaching out to <strong>Merchant Wealth</strong> regarding <em>"${subject}"</em>.</p>
        <p>We have safely received your inquiry. One of our AMFI-registered wealth advisors is reviewing your request and will contact you within <strong>24 business hours</strong>.</p>
        <p>In the meantime, feel free to explore our financial calculators and research articles on our website.</p>
      `,
      action: {
        text: 'Explore Mutual Fund Calculators',
        url: 'https://merchantwealth.in/calculator',
      },
      footerNote: 'This is an automated confirmation of your inquiry.',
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
    subject: `Re: ${subject} - Merchant Wealth Advisory`,
    html: generateLuxuryEmailHtml({
      heading: 'Update Regarding Your Inquiry',
      subheading: 'Advisory Consultation Support',
      contentHtml: `
        <p>Dear <strong>${userName}</strong>,</p>
        <p>Thank you for your patience. Here is the response from our advisory team regarding your inquiry:</p>
        <div style="padding: 18px; margin: 18px 0; background-color: #F8FAFC; border-radius: 10px; border-left: 3px solid #10B981; font-size: 15px; line-height: 1.65; color: #0F172A;">
          ${replyContent.replace(/\n/g, '<br/>')}
        </div>
        <p>If you have any further questions or would like to schedule a 1-on-1 portfolio review, simply reply to this email.</p>
      `,
      action: {
        text: 'Visit Client Portal',
        url: 'https://merchantwealth.in/dashboard',
      },
      footerNote: 'Direct consultation provided by Merchant Wealth.',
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
  const clientName = name ? name.trim() : 'Valued Investor';
  return {
    subject: 'Welcome to Merchant Wealth Financial Insights',
    html: generateLuxuryEmailHtml({
      heading: 'You Are Subscribed',
      subheading: 'Curated Market Intelligence',
      contentHtml: `
        <p>Dear <strong>${clientName}</strong>,</p>
        <p>Thank you for subscribing to the <strong>Merchant Wealth Weekly Insights</strong> newsletter.</p>
        <p>You will now receive expert analyses covering:</p>
        <ul style="padding-left: 20px; margin: 12px 0; color: #334155;">
          <li style="margin-bottom: 8px;">Macro-economic market trends and quarterly earnings reviews.</li>
          <li style="margin-bottom: 8px;">Systematic Investment Plan (SIP) strategies for long-term wealth creation.</li>
          <li style="margin-bottom: 8px;">Tax-saving mutual funds (ELSS) and asset allocation recommendations.</li>
        </ul>
        <p>Stay informed and stay ahead on your path to financial freedom.</p>
      `,
      action: {
        text: 'Read Latest Insights',
        url: 'https://merchantwealth.in/blog',
      },
      footerNote: 'You received this email because you subscribed on merchantwealth.in.',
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
      heading: 'New Newsletter Subscriber',
      subheading: 'Audience Growth Notification',
      contentHtml: `
        <p>A new investor has subscribed to the Merchant Wealth newsletter.</p>
      `,
      infoTable: {
        Subscriber: name,
        Email: email,
        Phone: phone || 'Not Provided',
        Preference: preference || 'Email',
      },
      action: {
        text: 'View Subscribers in Admin Panel',
        url: 'https://merchantwealth.in/admin?tab=newsletter',
      },
      footerNote: 'Merchant Wealth Internal Notification',
    }),
  };
}
