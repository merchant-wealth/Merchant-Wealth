/**
 * Merchant Wealth - Global Luxury Email Template System
 * Responsive, bullet-proof HTML emails crafted for all email clients (Gmail, Apple Mail, Outlook)
 */

interface BaseEmailOptions {
  heading: string;
  subheading?: string;
  preheader?: string;
  contentHtml?: string;
  content?: string; // backwards compatibility alias for contentHtml
  infoTable?: Record<string, string>;
  action?: {
    text: string;
    url: string;
  };
  otpCode?: string;
  footerNote?: string;
  footerText?: string;
}

export function generateLuxuryEmailHtml(options: BaseEmailOptions): string {
  const {
    heading,
    subheading = 'AMFI Regd. Mutual Fund Distributor | Holistic Wealth Management',
    preheader,
    action,
    otpCode,
    infoTable,
  } = options;

  const contentHtml = options.contentHtml || options.content || '';
  const footerNote = options.footerNote || options.footerText;
  const currentYear = new Date().getFullYear();
  const preheaderText = preheader || heading;

  // Split OTP into individual digits for luxury display
  const otpDigitsHtml = otpCode
    ? otpCode
        .split('')
        .map(
          (digit) => `
            <td style="padding: 0 4px; text-align: center;">
              <div style="
                display: inline-block;
                width: 44px;
                height: 52px;
                line-height: 52px;
                text-align: center;
                font-family: 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                font-size: 26px;
                font-weight: 700;
                color: #047857;
                background: #ECFDF5;
                border: 2px solid #10B981;
                border-radius: 8px;
                letter-spacing: 0;
              ">${digit}</div>
            </td>`
        )
        .join('')
    : '';

  const otpSectionHtml = otpCode
    ? `
      <div style="margin: 32px 0 24px; text-align: center;">
        <p style="margin: 0 0 12px; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; color: #64748B;">
          Your 6-Digit Verification Code
        </p>
        <table align="center" border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto;">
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

  // Info Table HTML if provided
  let tableHtml = '';
  if (infoTable && Object.keys(infoTable).length > 0) {
    const rows = Object.entries(infoTable)
      .map(
        ([key, value]) => `
          <tr>
            <td style="padding: 10px 14px; font-weight: 600; color: #64748B; font-size: 13px; border-bottom: 1px solid #E2E8F0; width: 35%;">
              ${key}
            </td>
            <td style="padding: 10px 14px; color: #0F172A; font-weight: 500; font-size: 14px; border-bottom: 1px solid #E2E8F0; text-align: right;">
              ${value}
            </td>
          </tr>`
      )
      .join('');

    tableHtml = `
      <div style="margin: 24px 0; background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; overflow: hidden;">
        <table width="100%" border="0" cellpadding="0" cellspacing="0">
          ${rows}
        </table>
      </div>
    `;
  }

  const actionButtonHtml = action
    ? `
      <table align="center" border="0" cellpadding="0" cellspacing="0" style="margin: 28px auto;">
        <tr>
          <td align="center" style="border-radius: 50px;" bgcolor="#059669">
            <a href="${action.url}" target="_blank" style="
              display: inline-block;
              padding: 14px 34px;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              font-size: 15px;
              font-weight: 600;
              color: #ffffff;
              text-decoration: none;
              border-radius: 50px;
              background-color: #059669;
              box-shadow: 0 4px 14px rgba(5, 150, 105, 0.35);
            ">
              ${action.text} &rarr;
            </a>
          </td>
        </tr>
      </table>
    `
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${heading}</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td {font-family: Arial, Helvetica, sans-serif !important;}
  </style>
  <![endif]-->
</head>
<body style="margin: 0; padding: 0; background-color: #0B132B; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <!-- Preheader text for email clients -->
  <span style="display: none !important; visibility: hidden; opacity: 0; color: transparent; height: 0; width: 0; mso-hide: all;">
    ${preheaderText}
  </span>

  <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #0B132B; padding: 40px 16px;">
    <tr>
      <td align="center">
        <!-- Main Card -->
        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 580px; background-color: #FFFFFF; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.3);">
          
          <!-- Luxury Brand Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0B132B 0%, #1C2541 100%); padding: 36px 32px 30px; text-align: center; border-bottom: 3px solid #10B981;">
              <table align="center" border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <!-- Brand Title -->
                    <h1 style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, serif; font-size: 26px; font-weight: 800; color: #FFFFFF; letter-spacing: 0.5px;">
                      MERCHANT <span style="color: #34D399;">WEALTH</span>
                    </h1>
                    <div style="display: inline-block; margin-top: 8px; padding: 4px 14px; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 20px;">
                      <span style="font-size: 11px; font-weight: 600; color: #6EE7B7; text-transform: uppercase; letter-spacing: 1px;">
                        AMFI Regd. Mutual Fund Distributor
                      </span>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding: 36px 36px 28px; color: #1E293B;">
              <h2 style="margin: 0 0 16px; font-size: 22px; font-weight: 700; color: #0F172A; text-align: center; line-height: 1.3;">
                ${heading}
              </h2>
              
              <div style="font-size: 15px; line-height: 1.65; color: #475569;">
                ${contentHtml}
              </div>

              ${tableHtml}

              ${otpSectionHtml}

              ${actionButtonHtml}

              <!-- Security Callout -->
              <div style="margin-top: 28px; padding: 14px 18px; background-color: #F8FAFC; border-left: 3px solid #10B981; border-radius: 6px;">
                <p style="margin: 0; font-size: 12px; color: #64748B; line-height: 1.5;">
                  <strong style="color: #0F172A;">Security Tip:</strong> Merchant Wealth representatives will never ask for your passwords, OTP codes, or financial PINs via email or phone.
                </p>
              </div>

              <!-- Sign-off -->
              <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid #E2E8F0; font-size: 14px; color: #64748B;">
                Warm regards,<br>
                <strong style="color: #0F172A; font-size: 15px;">Merchant Wealth Advisory Team</strong><br>
                <span style="font-size: 12px; color: #94A3B8;">Holistic Wealth & Portfolio Growth</span>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F8FAFC; padding: 24px 32px; text-align: center; border-top: 1px solid #E2E8F0;">
              <p style="margin: 0 0 8px; font-size: 13px; color: #64748B;">
                <a href="https://merchantwealth.in" target="_blank" style="color: #059669; text-decoration: none; font-weight: 600;">www.merchantwealth.in</a>
                &nbsp;&bull;&nbsp;
                <a href="mailto:support@merchantwealth.in" style="color: #64748B; text-decoration: none;">support@merchantwealth.in</a>
              </p>
              ${
                footerNote
                  ? `<p style="margin: 6px 0; font-size: 11px; color: #94A3B8;">${footerNote}</p>`
                  : ''
              }
              <p style="margin: 8px 0 0; font-size: 11px; color: #94A3B8; line-height: 1.4;">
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

// Export both names for 100% compatibility across existing actions
export const generateEmailHtml = generateLuxuryEmailHtml;

/**
 * Pre-built luxury email: Signup Email Verification OTP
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
 * Pre-built luxury email: Password Reset OTP & Link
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
        <p>You can verify your identity using the 6-digit code below, or click the direct button to set a new password:</p>
      `,
      footerNote: 'If you did not request a password reset, your account is still secure. No changes have been made.',
    }),
  };
}

/**
 * Pre-built luxury email: Welcome New Client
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
 * Pre-built luxury email: Admin / Support Notification
 */
export function getNotificationEmail({
  title,
  message,
  actionText,
  actionUrl,
}: {
  title: string;
  message: string;
  actionText?: string;
  actionUrl?: string;
}) {
  return {
    subject: `${title} - Merchant Wealth`,
    html: generateLuxuryEmailHtml({
      heading: title,
      action: actionText && actionUrl ? { text: actionText, url: actionUrl } : undefined,
      contentHtml: `<p>${message.replace(/\n/g, '<br/>')}</p>`,
    }),
  };
}
