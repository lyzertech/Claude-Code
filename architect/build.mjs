import * as esbuild from 'esbuild';
import { existsSync, mkdirSync, writeFileSync } from 'fs';

if (!existsSync('./dist')) {
  mkdirSync('./dist', { recursive: true });
}

await esbuild.build({
  entryPoints: ['./src/main.js'],
  bundle: true,
  outfile: './dist/bundle.js',
  format: 'iife',
  platform: 'browser',
  target: 'es2020',
  sourcemap: true,
  minify: false,
  external: [],
  loader: {
    '.js': 'js'
  }
});

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Agents Office Visualization</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      overflow: hidden;
      background: #f5f5f5;
      transition: background 0.3s;
    }

    body.dark {
      background: #1a1a1a;
    }

    #canvas-container {
      width: 100vw;
      height: 100vh;
    }

    #controls {
      position: fixed;
      top: 20px;
      right: 20px;
      display: flex;
      gap: 10px;
      z-index: 100;
    }

    button {
      padding: 10px 20px;
      background: white;
      border: 1px solid #ddd;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s;
    }

    button:hover {
      background: #f0f0f0;
      transform: translateY(-1px);
    }

    .dark button {
      background: #2a2a2a;
      border-color: #444;
      color: white;
    }

    .dark button:hover {
      background: #333;
    }

    #info {
      position: fixed;
      bottom: 20px;
      left: 20px;
      background: rgba(255, 255, 255, 0.9);
      padding: 15px 20px;
      border-radius: 8px;
      font-size: 13px;
      color: #333;
      z-index: 100;
      backdrop-filter: blur(10px);
    }

    .dark #info {
      background: rgba(42, 42, 42, 0.9);
      color: #ddd;
    }

    #info div {
      margin: 4px 0;
    }

    #loading {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 18px;
      color: #666;
    }

    .dark #loading {
      color: #999;
    }
  </style>
</head>
<body>
  <div id="loading">Loading visualization...</div>
  <div id="canvas-container"></div>
  <div id="controls">
    <button id="theme-toggle">Toggle Dark/Light</button>
    <button id="reset-view">Reset View</button>
  </div>
  <div id="info">
    <div><strong>Controls:</strong></div>
    <div>• Scroll: Zoom in/out</div>
    <div>• Drag: Pan around</div>
    <div>• Click: Select pod/brain</div>
  </div>
  <script src="./bundle.js"></script>
</body>
</html>`;

writeFileSync('./dist/index.html', html);

console.log('✓ Build complete:');
console.log('  - dist/bundle.js');
console.log('  - dist/index.html');
