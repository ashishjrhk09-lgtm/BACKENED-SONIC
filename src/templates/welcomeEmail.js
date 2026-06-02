const { env } = require('../config/env');

function welcomeEmailTemplate(name = 'Music Lover') {
  const safeName = escapeHtml(name);
  const startUrl = env.FRONTEND_URL;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Welcome to Sonic Vault</title>
  </head>
  <body style="margin:0;background:#07080f;color:#f8fafc;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#07080f;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#10121d;border:1px solid #252a3a;border-radius:18px;overflow:hidden;">
            <tr>
              <td style="padding:28px 28px 10px;text-align:center;">
                <div style="display:inline-block;padding:14px 18px;border-radius:999px;background:#171b2b;border:1px solid #2c3350;color:#7dd3fc;font-weight:700;letter-spacing:.4px;">
                  Sonic Vault
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 28px 0;text-align:center;">
                <h1 style="margin:0;color:#ffffff;font-size:30px;line-height:1.2;">Welcome to Sonic Vault 🎵</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 38px 8px;text-align:center;">
                <p style="margin:0;color:#d7dce8;font-size:17px;line-height:1.7;">Hi ${safeName}, thank you for joining Sonic Vault.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:4px 38px 4px;text-align:center;">
                <p style="margin:0;color:#aeb8cc;font-size:16px;line-height:1.8;">
                  Create playlists.<br>
                  Discover music.<br>
                  Enjoy your personalized experience.
                </p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:28px 28px 34px;">
                <a href="${startUrl}" style="display:inline-block;background:#38bdf8;color:#07111f;text-decoration:none;font-size:16px;font-weight:700;padding:14px 24px;border-radius:999px;">
                  Start Listening
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px;background:#0b0d16;text-align:center;border-top:1px solid #252a3a;">
                <p style="margin:0;color:#98a2b8;font-size:13px;">Created with ❤️ by Sonic Team</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function welcomeEmailText(name = 'Music Lover') {
  return `Welcome to Sonic Vault, ${name}

Thank you for joining Sonic Vault.

Create playlists.
Discover music.
Enjoy your personalized experience.

Start Listening: ${env.FRONTEND_URL}

Created with love by Sonic Team`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

module.exports = {
  welcomeEmailTemplate,
  welcomeEmailText
};
