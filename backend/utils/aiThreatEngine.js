// Simple rule-based AI scoring engine (privacy-safe)
// Input: signals object { firewall: 'on'|'off', failedLogins: number, wifi: 'secure'|'open', usb: true|false, antivirus:'ok'|'outdated' }
// Output: { score: number, level: 'safe'|'medium'|'critical', reasons: [] }

function scoreSignals(signals) {
  let score = 0;
  const reasons = [];

  if (signals.firewall === 'off') { score += 25; reasons.push('Firewall is OFF'); }
  if (signals.wifi === 'open') { score += 20; reasons.push('Connected to open Wi-Fi'); }
  const failed = Number(signals.failedLogins || 0);
  if (failed >= 3) { score += Math.min(30, failed * 10); reasons.push(`${failed} failed login attempts`); }
  if (signals.usb === true) { score += 25; reasons.push('Unknown USB device connected'); }
  if (signals.antivirus === 'outdated') { score += 15; reasons.push('Antivirus outdated'); }

  const level = score >= 60 ? 'critical' : (score >= 31 ? 'medium' : 'safe');
  return { score, level, reasons };
}

module.exports = { scoreSignals };
