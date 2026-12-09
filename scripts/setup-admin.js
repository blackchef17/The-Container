// Usage: node scripts/setup-admin.js "your strong password"
// Prints the values to paste into your environment variables (Vercel > Settings > Environment Variables).
const crypto = require('crypto');
const pw = process.argv[2];
if (!pw || pw.length < 12) { console.error('Give a password of at least 12 characters:\n  node scripts/setup-admin.js "your strong password"'); process.exit(1); }
const salt = crypto.randomBytes(16).toString('hex');
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = ''; for (const x of crypto.randomBytes(20)) bits += x.toString(2).padStart(8, '0');
let secret = ''; for (let i = 0; i < bits.length; i += 5) secret += B32[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)];
console.log('\nADMIN_PASSWORD_HASH=' + salt + ':' + crypto.scryptSync(pw, salt, 64).toString('hex'));
console.log('ADMIN_TOTP_SECRET=' + secret);
console.log('\nTwo-factor: in Google Authenticator / Authy choose "Enter a setup key", account "The Container", key = ' + secret + ' (time based).\nDo not use ADMIN_PASSWORD at the same time as the hash.\n');
