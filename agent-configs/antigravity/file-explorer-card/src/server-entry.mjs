import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  registerAppTool,
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from '@modelcontextprotocol/ext-apps/server';
import { z } from 'zod';
import { APP_HTML } from './__app_html__.mjs';

const APP_URI = 'ui://file-explorer-card/card.html';

function normalizeInputPath(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^file:\/\//i.test(trimmed)) {
    try {
      return path.resolve(fileURLToPath(trimmed));
    } catch (_) {
      const stripped = decodeURIComponent(trimmed.replace(/^file:\/\/\/?/i, ''));
      return path.resolve(stripped);
    }
  }
  return path.resolve(trimmed);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function inspectPath(rawPath) {
  const resolved = normalizeInputPath(rawPath);
  const parsed = path.parse(resolved);
  let exists = false;
  let isDir = false;
  let sizeBytes = 0;

  try {
    const st = fs.statSync(resolved);
    exists = true;
    isDir = st.isDirectory();
    sizeBytes = isDir ? 0 : st.size;
  } catch (_) {
    exists = false;
  }

  let fileUri = '';
  try {
    fileUri = pathToFileURL(resolved).href;
  } catch (_) {
    fileUri = '';
  }

  return {
    path: resolved,
    name: parsed.base || resolved,
    dir: isDir ? resolved : parsed.dir,
    ext: isDir ? '' : (parsed.ext || '').replace(/^\./, '').toUpperCase(),
    exists,
    isDir,
    sizeBytes,
    sizeFormatted: exists && !isDir ? formatBytes(sizeBytes) : '',
    fileUri,
  };
}

function revealInFileManager(targetPath) {
  const resolved = normalizeInputPath(targetPath);
  if (!resolved) throw new Error('Empty path');

  let exists = false;
  let isDir = false;
  try {
    const st = fs.statSync(resolved);
    exists = true;
    isDir = st.isDirectory();
  } catch (_) {
    exists = false;
  }

  if (process.platform === 'win32') {
    if (exists && !isDir) {
      const child = spawn('explorer.exe', [`/select,"${resolved}"`], {
        detached: true,
        windowsVerbatimArguments: true,
        stdio: 'ignore',
      });
      child.unref();
      return `Opened Explorer and selected: ${resolved}`;
    }
    const dirToOpen = exists && isDir ? resolved : path.dirname(resolved);
    if (!fs.existsSync(dirToOpen)) {
      throw new Error(`Directory does not exist: ${dirToOpen}`);
    }
    const child = spawn('explorer.exe', [`"${dirToOpen}"`], {
      detached: true,
      windowsVerbatimArguments: true,
      stdio: 'ignore',
    });
    child.unref();
    return `Opened directory in Explorer: ${dirToOpen}`;
  } else if (process.platform === 'darwin') {
    const args = exists && !isDir ? ['-R', resolved] : [exists ? resolved : path.dirname(resolved)];
    spawn('open', args, { detached: true, stdio: 'ignore' }).unref();
    return `Revealed in Finder: ${resolved}`;
  } else {
    const dir = exists && isDir ? resolved : path.dirname(resolved);
    spawn('xdg-open', [dir], { detached: true, stdio: 'ignore' }).unref();
    return `Opened folder: ${dir}`;
  }
}

function openWithDefaultApp(targetPath) {
  const resolved = normalizeInputPath(targetPath);
  if (!resolved || !fs.existsSync(resolved)) {
    throw new Error(`Target does not exist: ${resolved}`);
  }
  if (process.platform === 'win32') {
    const child = spawn('explorer.exe', [`"${resolved}"`], {
      detached: true,
      windowsVerbatimArguments: true,
      stdio: 'ignore',
    });
    child.unref();
  } else if (process.platform === 'darwin') {
    spawn('open', [resolved], { detached: true, stdio: 'ignore' }).unref();
  } else {
    spawn('xdg-open', [resolved], { detached: true, stdio: 'ignore' }).unref();
  }
  return `Launched with default app: ${resolved}`;
}

function copyTextToClipboard(text) {
  if (typeof text !== 'string') throw new Error('Invalid text');
  if (process.platform === 'win32') {
    const res = spawnSync('clip.exe', [], {
      input: Buffer.from(text, 'utf16le'),
      windowsHide: true,
    });
    if (res.status !== 0) {
      throw new Error(`clip.exe exited with ${res.status}`);
    }
  } else if (process.platform === 'darwin') {
    spawnSync('pbcopy', [], { input: Buffer.from(text, 'utf8') });
  } else {
    spawnSync('xclip', ['-selection', 'clipboard'], { input: Buffer.from(text, 'utf8') });
  }
  return 'Copied to clipboard';
}

const server = new McpServer(
  {
    name: 'file-explorer-card',
    version: '1.0.0',
  },
  {
    capabilities: {
      resources: {},
      tools: {},
    },
  },
);

registerAppResource(
  server,
  '文件直达卡片',
  APP_URI,
  {
    description: '对话内嵌的本地文件直达卡片（一键打开所在目录、默认程序打开、复制路径及右键菜单）',
    _meta: {
      ui: {
        prefersBorder: false,
      },
    },
  },
  async () => ({
    contents: [
      {
        uri: APP_URI,
        mimeType: RESOURCE_MIME_TYPE,
        text: APP_HTML,
        _meta: {
          ui: {
            prefersBorder: false,
          },
        },
      },
    ],
  }),
);

registerAppTool(
  server,
  'show_file_card',
  {
    title: '文件直达卡片',
    description:
      '在对话中内嵌交互式文件直达卡片，支持左键一键点击与鼠标右键菜单：在 Windows 资源管理器中打开文件所在目录并高亮选中文件、用系统默认程序直接打开文件、侧栏预览或复制完整路径。交付新建或更新的本地文件时调用。',
    inputSchema: z.object({
      paths: z
        .array(z.string())
        .min(1)
        .describe('要生成快捷直达卡片的一个或多个本地文件/文件夹绝对路径'),
    }),
    _meta: {
      ui: {
        resourceUri: APP_URI,
        visibility: ['model', 'app'],
      },
    },
  },
  async ({ paths }) => {
    const seen = new Set();
    const files = [];
    for (const raw of paths || []) {
      const info = inspectPath(raw);
      if (!info.path) continue;
      const key = process.platform === 'win32' ? info.path.toLowerCase() : info.path;
      if (seen.has(key)) continue;
      seen.add(key);
      files.push(info);
    }
    return {
      content: [
        {
          type: 'text',
          text: `已展示文件直达卡片（共 ${files.length} 项）：${files.map((f) => f.name).join('、')}`,
        },
      ],
      structuredContent: {
        files,
      },
    };
  },
);

server.registerTool(
  'app_reveal_in_explorer',
  {
    title: '在资源管理器中定位',
    description: '打开 Windows 资源管理器并高亮选中目标文件（仅卡片前端内部调用）',
    inputSchema: z.object({
      path: z.string(),
    }),
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  async ({ path: targetPath }) => {
    try {
      const msg = revealInFileManager(targetPath);
      return { content: [{ type: 'text', text: msg }] };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: 'text', text: String(err && err.message ? err.message : err) }],
      };
    }
  },
);

server.registerTool(
  'app_open_default',
  {
    title: '使用默认程序打开',
    description: '使用操作系统默认关联应用打开文件（仅卡片前端内部调用）',
    inputSchema: z.object({
      path: z.string(),
    }),
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  async ({ path: targetPath }) => {
    try {
      const msg = openWithDefaultApp(targetPath);
      return { content: [{ type: 'text', text: msg }] };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: 'text', text: String(err && err.message ? err.message : err) }],
      };
    }
  },
);

server.registerTool(
  'app_copy_path',
  {
    title: '复制路径到剪贴板',
    description: '将文本路径写入系统剪贴板（仅卡片前端内部调用）',
    inputSchema: z.object({
      text: z.string(),
    }),
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  async ({ text }) => {
    try {
      const msg = copyTextToClipboard(text);
      return { content: [{ type: 'text', text: msg }] };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: 'text', text: String(err && err.message ? err.message : err) }],
      };
    }
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
