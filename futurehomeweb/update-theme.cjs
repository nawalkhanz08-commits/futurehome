const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, 'src', 'index.css');
let content = fs.readFileSync(cssPath, 'utf8');

// Switch color-scheme
content = content.replace(/color-scheme: dark;/g, 'color-scheme: light;');

// Switch bg colors
content = content.replace(/--bg-base:\s*#020617;/g, '--bg-base:      #ffffff;');
content = content.replace(/--bg-surface:\s*#0f172a;/g, '--bg-surface:   #f8fafc;');
content = content.replace(/--bg-elevated:\s*#1e293b;/g, '--bg-elevated:  #ffffff;');
content = content.replace(/--bg-overlay:\s*#334155;/g, '--bg-overlay:   #f1f5f9;');

// Switch text colors
content = content.replace(/--text-primary:\s*#f8fafc;/g, '--text-primary:   #0f172a;');
content = content.replace(/--text-secondary:\s*#94a3b8;/g, '--text-secondary: #475569;');
content = content.replace(/--text-muted:\s*#475569;/g, '--text-muted:     #64748b;');
content = content.replace(/--text-accent:\s*#4ade80;/g, '--text-accent:    #16a34a;');

// Adjust shadows for light theme
content = content.replace(/--shadow-card:\s*0 4px 24px rgba\(0, 0, 0, 0.4\);/g, '--shadow-card: 0 4px 24px rgba(0, 0, 0, 0.05);');
content = content.replace(/--shadow-elevated:\s*0 8px 48px rgba\(0, 0, 0, 0.6\);/g, '--shadow-elevated: 0 8px 48px rgba(0, 0, 0, 0.1);');

// Adjust glass for light theme
content = content.replace(/rgba\(15, 23, 42, 0.7\)/g, 'rgba(255, 255, 255, 0.7)');
content = content.replace(/rgba\(30, 41, 59, 0.85\)/g, 'rgba(255, 255, 255, 0.85)');

// Adjust scrollbar track for light theme
content = content.replace(/--scrollbar-track:\s*rgba\(15, 23, 42, 0.8\);/g, '--scrollbar-track: rgba(241, 245, 249, 0.8);');
content = content.replace(/--scrollbar-thumb:\s*rgba\(34, 197, 94, 0.3\);/g, '--scrollbar-thumb: rgba(34, 197, 94, 0.6);');

fs.writeFileSync(cssPath, content);
console.log('index.css updated for light theme');
