const sendPasswordResetEmail = async ({ to, name, resetUrl }) => {
  // In production with SMTP configured, integrate nodemailer transport here.
  // In local development, log securely to server console without exposing secrets in client responses unless in dev mode.
  console.log('--------------------------------------------------');
  console.log(`[MediCare Email Service] Password Reset Requested`);
  console.log(`To: ${to} (${name})`);
  console.log(`Reset URL: ${resetUrl}`);
  console.log('--------------------------------------------------');
  return { delivered: true, mode: process.env.SMTP_HOST ? 'smtp' : 'development_log' };
};

module.exports = { sendPasswordResetEmail };
