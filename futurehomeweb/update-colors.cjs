const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, 'src', 'index.css');
let content = fs.readFileSync(cssPath, 'utf8');

// Replace @theme colors
content = content.replace(/--color-brand-50:\s*#eef2ff;/g, '--color-brand-50:  #f0fdf4;');
content = content.replace(/--color-brand-100:\s*#e0e7ff;/g, '--color-brand-100: #dcfce7;');
content = content.replace(/--color-brand-200:\s*#c7d2fe;/g, '--color-brand-200: #bbf7d0;');
content = content.replace(/--color-brand-300:\s*#a5b4fc;/g, '--color-brand-300: #86efac;');
content = content.replace(/--color-brand-400:\s*#818cf8;/g, '--color-brand-400: #4ade80;');
content = content.replace(/--color-brand-500:\s*#6366f1;/g, '--color-brand-500: #22c55e;');
content = content.replace(/--color-brand-600:\s*#4f46e5;/g, '--color-brand-600: #16a34a;');
content = content.replace(/--color-brand-700:\s*#4338ca;/g, '--color-brand-700: #15803d;');
content = content.replace(/--color-brand-800:\s*#3730a3;/g, '--color-brand-800: #166534;');
content = content.replace(/--color-brand-900:\s*#312e81;/g, '--color-brand-900: #14532d;');
content = content.replace(/--color-brand-950:\s*#1e1b4b;/g, '--color-brand-950: #052e16;');

content = content.replace(/--color-surface-0:\s*#080810;/g, '--color-surface-0:   #020617;');
content = content.replace(/--color-surface-50:\s*#0d0d1a;/g, '--color-surface-50:  #0f172a;');
content = content.replace(/--color-surface-100:\s*#111128;/g, '--color-surface-100: #1e293b;');
content = content.replace(/--color-surface-200:\s*#16163a;/g, '--color-surface-200: #334155;');
content = content.replace(/--color-surface-300:\s*#1d1d4e;/g, '--color-surface-300: #475569;');
content = content.replace(/--color-surface-400:\s*#252563;/g, '--color-surface-400: #64748b;');

content = content.replace(/--bg-base:\s*#080810;/g, '--bg-base:      #020617;');
content = content.replace(/--bg-surface:\s*#0d0d1a;/g, '--bg-surface:   #0f172a;');
content = content.replace(/--bg-elevated:\s*#111128;/g, '--bg-elevated:  #1e293b;');
content = content.replace(/--bg-overlay:\s*#16163a;/g, '--bg-overlay:   #334155;');

content = content.replace(/--text-primary:\s*#f1f5f9;/g, '--text-primary:   #f8fafc;');
content = content.replace(/--text-accent:\s*#818cf8;/g, '--text-accent:    #4ade80;');

content = content.replace(/--brand:\s*#6366f1;/g, '--brand:        #22c55e;');
content = content.replace(/--brand-hover:\s*#4f46e5;/g, '--brand-hover:  #16a34a;');

// Global regex replacements
content = content.replace(/rgba\(99, 102, 241/g, 'rgba(34, 197, 94'); // purple to green
content = content.replace(/rgba\(167, 139, 250/g, 'rgba(134, 239, 172'); // lighter purple to light green
content = content.replace(/rgba\(13, 13, 26/g, 'rgba(15, 23, 42'); // bg to slate-900
content = content.replace(/rgba\(17, 17, 40/g, 'rgba(30, 41, 59'); // glass strong bg to slate-800
content = content.replace(/rgba\(8, 8, 16/g, 'rgba(2, 6, 23'); // darker bg to slate-950
content = content.replace(/#818cf8/gi, '#4ade80');
content = content.replace(/#6366f1/gi, '#22c55e');
content = content.replace(/#4f46e5/gi, '#16a34a');
content = content.replace(/#a78bfa/gi, '#86efac');

fs.writeFileSync(cssPath, content);
console.log('index.css updated');
