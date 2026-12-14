import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

fs.mkdirSync(DIST_DIR, { recursive: true });

// 1. Bundle frontend app into inline JS
const appBundle = await esbuild.build({
  entryPoints: [path.join(SRC_DIR, 'app-entry.mjs')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2022'],
  minify: true,
  write: false,
});

const rawJs = appBundle.outputFiles[0].text;
const safeInlineJs = rawJs.replace(/<\/script/gi, '<\\/script');

const htmlDoc = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>文件直达卡片</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: transparent;
    color: var(--color-text-primary, #1e293b);
    font-family: var(--font-sans, "Microsoft YaHei", system-ui, -apple-system, sans-serif);
    font-size: 13px;
    line-height: 1.45;
    -webkit-font-smoothing: antialiased;
    user-select: none;
  }
  #app-root {
    padding: 4px 0;
  }
  .card-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .file-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    padding: 10px 14px;
    border-radius: 10px;
    background: var(--color-background-secondary, rgba(241, 245, 249, 0.85));
    border: 1px solid var(--color-border-primary, rgba(148, 163, 184, 0.35));
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }
  .file-row:hover {
    border-color: var(--color-border-info, #3b82f6);
  }
  .file-row.loading, .file-row.empty {
    color: var(--color-text-secondary, #64748b);
    font-size: 12.5px;
    padding: 10px 14px;
  }
  .file-info {
    display: flex;
    align-items: center;
    gap: 11px;
    min-width: 0;
    flex: 1 1 220px;
  }
  .ext-badge {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    height: 32px;
    padding: 0 7px;
    border-radius: 7px;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  .file-text {
    min-width: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .file-name-line {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex-wrap: wrap;
  }
  .file-name {
    font-weight: 700;
    font-size: 13.5px;
    color: var(--color-text-primary, #0f172a);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }
  .row-toast {
    font-size: 11.5px;
    font-weight: 600;
    padding: 1px 8px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.16);
    color: var(--color-text-success, #059669);
    white-space: nowrap;
  }
  .row-toast[data-state="err"] {
    background: rgba(239, 68, 68, 0.16);
    color: var(--color-text-danger, #dc2626);
  }
  .file-meta {
    font-size: 11.5px;
    color: var(--color-text-secondary, #64748b);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .file-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    flex-shrink: 0;
  }
  .act-btn {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 30px;
    padding: 0 10px;
    border-radius: 7px;
    border: 1px solid var(--color-border-primary, rgba(148, 163, 184, 0.42));
    background: var(--color-background-primary, #ffffff);
    color: var(--color-text-primary, #1e293b);
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.12s ease, border-color 0.12s ease, transform 0.06s ease;
  }
  .act-btn:hover {
    border-color: var(--color-border-info, #2563eb);
    background: var(--color-background-tertiary, rgba(59, 130, 246, 0.08));
  }
  .act-btn:active {
    transform: translateY(1px);
  }
  .act-btn.primary {
    background: #1165c6;
    border-color: #1165c6;
    color: #ffffff;
  }
  .act-btn.primary:hover {
    background: #0d52a3;
    border-color: #0d52a3;
  }
  .ctx-backdrop {
    position: fixed;
    inset: 0;
    z-index: 90;
    background: transparent;
  }
  .ctx-menu {
    position: absolute;
    z-index: 100;
    width: 252px;
    padding: 5px;
    border-radius: 9px;
    background: var(--color-background-primary, #ffffff);
    border: 1px solid var(--color-border-primary, rgba(148, 163, 184, 0.45));
    box-shadow: 0 10px 26px rgba(15, 23, 42, 0.22);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .ctx-menu[hidden], .ctx-backdrop[hidden] {
    display: none !important;
  }
  .ctx-item {
    appearance: none;
    width: 100%;
    border: none;
    background: transparent;
    color: var(--color-text-primary, #1e293b);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    text-align: left;
    padding: 7px 10px;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .ctx-item:hover {
    background: rgba(17, 101, 198, 0.12);
    color: var(--color-text-info, #1165c6);
  }
  .ctx-ic {
    width: 16px;
    text-align: center;
    flex-shrink: 0;
  }
  .ctx-divider {
    height: 1px;
    margin: 3px 6px;
    background: var(--color-border-primary, rgba(148, 163, 184, 0.3));
  }
</style>
</head>
<body>
  <div id="app-root"></div>
  <div id="ctx-backdrop" class="ctx-backdrop" hidden></div>
  <div id="ctx-menu" class="ctx-menu" role="menu" hidden></div>
  <script>${safeInlineJs}</script>
</body>
</html>`;

const htmlModulePath = path.join(SRC_DIR, '__app_html__.mjs');
fs.writeFileSync(htmlModulePath, `export const APP_HTML = ${JSON.stringify(htmlDoc)};\n`, 'utf8');
fs.writeFileSync(path.join(DIST_DIR, 'card.html'), htmlDoc, 'utf8');

try {
  // 2. Bundle MCP server into standalone single-file dist/mcp-server.mjs
  await esbuild.build({
    entryPoints: [path.join(SRC_DIR, 'server-entry.mjs')],
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'node',
    target: ['node22'],
    outfile: path.join(DIST_DIR, 'mcp-server.mjs'),
    banner: {
      js: `import { createRequire as __agyCreateRequire } from 'node:module'; const require = __agyCreateRequire(import.meta.url);`,
    },
  });
} finally {
  if (fs.existsSync(htmlModulePath)) {
    fs.unlinkSync(htmlModulePath);
  }
}

const srvStat = fs.statSync(path.join(DIST_DIR, 'mcp-server.mjs'));
const htmlStat = fs.statSync(path.join(DIST_DIR, 'card.html'));
console.log(
  `BUILD SUCCESS: dist/mcp-server.mjs (${(srvStat.size / 1024).toFixed(1)} KB), dist/card.html (${(htmlStat.size / 1024).toFixed(1)} KB)`,
);
