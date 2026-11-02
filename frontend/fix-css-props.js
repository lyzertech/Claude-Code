#!/usr/bin/env node
const fs = require('fs');
const glob = require('glob');

// Find all TSX files
const files = glob.sync('app/**/*.tsx');

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let modified = false;

  // Pattern 1: style={{ '--i': ... }} or style={{ '--d': ... }}
  // Replace with style={{ '--i': ... } as React.CSSProperties}
  const regex1 = /style=\{\{(\s*'--[id]':\s*[^}]+)\}\}/g;
  if (regex1.test(content)) {
    content = content.replace(regex1, 'style={{$1} as React.CSSProperties}');
    modified = true;
  }

  if (modified) {
    fs.writeFileSync(file, content);
    console.log(`Fixed: ${file}`);
  }
});

console.log('Done!');
