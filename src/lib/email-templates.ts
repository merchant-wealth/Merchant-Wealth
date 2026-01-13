
interface EmailAction {
    text: string;
    url: string;
}

interface EmailTemplateOptions {
    heading: string;
    subheading?: string;
    content: string; // HTML content
    infoTable?: Record<string, string>; // Key-Value pairs for structured data
    action?: EmailAction;
    footerText?: string;
}

export const generateEmailHtml = ({
    heading,
    subheading,
    content,
    infoTable,
    action,
    footerText,
}: EmailTemplateOptions): string => {
    const year = new Date().getFullYear();

    // Styles
    const styles = {
        body: `
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      background-color: #f4f4f4;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
      width: 100%;
    `,
        container: `
      max-width: 600px;
      margin: 40px auto;
      background-color: #ffffff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    `,
        header: `
      background-color: #001D3D;
      padding: 30px 20px;
      text-align: center;
    `,
        logoText: `
      color: #ffffff;
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 0.5px;
    `,
        subtitle: `
      color: #a0aec0;
      font-size: 14px;
      margin-top: 5px;
      text-transform: uppercase;
      letter-spacing: 1px;
    `,
        content: `
      padding: 40px 30px;
      color: #333333;
      line-height: 1.6;
    `,
        greeting: `
      font-size: 22px;
      font-weight: 600;
      color: #001D3D;
      margin-bottom: 20px;
      text-align: center;
    `,
        paragraph: `
      font-size: 16px;
      color: #4a5568;
      margin-bottom: 24px;
    `,
        tableContainer: `
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 20px;
      margin: 25px 0;
    `,
        tableRow: `
      display: flex;
      justify-content: space-between;
      border-bottom: 1px solid #edf2f7;
      padding: 12px 0;
    `,
        tableLabel: `
      font-weight: 600;
      color: #718096;
      width: 40%;
    `,
        tableValue: `
      color: #2d3748;
      width: 60%;
      text-align: right;
      font-weight: 500;
    `,
        buttonContainer: `
      text-align: center;
      margin: 35px 0;
    `,
        button: `
      display: inline-block;
      background-color: #38B291;
      color: #ffffff;
      padding: 14px 30px;
      text-decoration: none;
      border-radius: 50px;
      font-weight: 600;
      font-size: 16px;
      box-shadow: 0 4px 6px rgba(56, 178, 145, 0.3);
    `,
        footer: `
      background-color: #f8fafc;
      padding: 20px;
      text-align: center;
      border-top: 1px solid #edf2f7;
    `,
        footerLink: `
      color: #38B291;
      text-decoration: none;
      font-weight: 500;
    `,
        footerText: `
      color: #a0aec0;
      font-size: 12px;
      margin-top: 10px;
    `
    };

    // Generate Info Table HTML if data exists
    let tableHtml = '';
    if (infoTable) {
        const rows = Object.entries(infoTable).map(([key, value]) => `
      <div style="${styles.tableRow}">
        <span style="${styles.tableLabel}">${key}</span>
        <span style="${styles.tableValue}">${value}</span>
      </div>
    `).join('');

        tableHtml = `
      <div style="${styles.tableContainer}">
        ${rows}
      </div>
    `;
    }

    // Generate Action Button HTML
    const buttonHtml = action
        ? `<div style="${styles.buttonContainer}">
         <a href="${action.url}" style="${styles.button}">${action.text}</a>
       </div>`
        : '';

    return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
        <title>${heading}</title>
      </head>
      <body style="${styles.body}">
        <div style="${styles.container}">
          <!-- Header -->
          <div style="${styles.header}">
            <h1 style="${styles.logoText}">Merchant Wealth</h1>
            <div style="${styles.subtitle}">${subheading || 'AMFI Regd. Mutual Fund Distributor'}</div>
          </div>

          <!-- Content -->
          <div style="${styles.content}">
            <h2 style="${styles.greeting}">${heading}</h2>
            
            <div style="${styles.paragraph}">
              ${content}
            </div>

            ${tableHtml}

            ${buttonHtml}
            
            <p style="${styles.paragraph}; border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px; font-size: 14px;">
              Best regards,<br>
              <strong>Merchant Wealth Team</strong>
            </p>
          </div>

          <!-- Footer -->
          <div style="${styles.footer}">
            <p style="margin: 0 0 10px;">
              <a href="https://merchantwealth.in" style="${styles.footerLink}">www.merchantwealth.in</a>
            </p>
            <p style="${styles.footerText}">
              ${footerText || 'Mumbai, Maharashtra • All rights reserved.'}
            </p>
            <p style="${styles.footerText}">
              &copy; ${year} Merchant Wealth.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;
};
