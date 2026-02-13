const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// Function to get device info
function getDeviceInfo(userAgent) {
  const ua = userAgent.toLowerCase();
  let device = 'Desktop';
  let browser = 'Unknown';
  let os = 'Unknown';

  // Detect device type
  if (/mobile|android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua)) {
    if (/ipad|tablet|kindle/i.test(ua)) {
      device = 'Tablet';
    } else {
      device = 'Mobile';
    }
  }

  // Detect OS
  if (/windows/i.test(ua)) os = 'Windows';
  else if (/macintosh|mac os x/i.test(ua)) os = 'MacOS';
  else if (/linux/i.test(ua)) os = 'Linux';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';

  // Detect browser
  if (/chrome/i.test(ua) && !/edge|edg/i.test(ua)) browser = 'Chrome';
  else if (/safari/i.test(ua) && !/chrome/i.test(ua)) browser = 'Safari';
  else if (/firefox/i.test(ua)) browser = 'Firefox';
  else if (/edge|edg/i.test(ua)) browser = 'Edge';
  else if (/opera|opr/i.test(ua)) browser = 'Opera';

  return { device, browser, os };
}

// Track visitor endpoint
app.post('/track-visitor', (req, res) => {
  // Get real IP address (handles proxies)
  const ip = req.headers['x-forwarded-for']?.split(',')[0] || 
             req.headers['x-real-ip'] || 
             req.connection.remoteAddress || 
             req.socket.remoteAddress;

  const userAgent = req.headers['user-agent'];
  const { device, browser, os } = getDeviceInfo(userAgent);
  const timestamp = new Date().toISOString();
  
  // Format the log entry
  const logEntry = `
═══════════════════════════════════════════════════════
Date/Time: ${timestamp}
IP Address: ${ip}
Device Type: ${device}
Operating System: ${os}
Browser: ${browser}
User Agent: ${userAgent}
═══════════════════════════════════════════════════════

`;

  // Append to visitors.txt
  const filePath = path.join(__dirname, 'visitors.txt');
  fs.appendFile(filePath, logEntry, (err) => {
    if (err) {
      console.error('Error writing to file:', err);
      return res.status(500).json({ error: 'Failed to log visitor' });
    }
    console.log(`Visitor tracked: ${ip} - ${device} - ${os} - ${browser}`);
    res.json({ success: true });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Visitor data will be saved to: ${path.join(__dirname, 'visitors.txt')}`);
});
