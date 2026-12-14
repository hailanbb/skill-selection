#!/usr/bin/env node
/**
 * Zero-dependency MCP protocol smoke test for dist/mcp-server.mjs.
 * Runs stdio JSON-RPC handshake, verifies tools/list, resources/list,
 * resources/read (MIME text/html;profile=mcp-app), and tools/call show_file_card.
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const SERVER_BIN = path.join(ROOT_DIR, 'dist', 'mcp-server.mjs');
const SAMPLE_FILE = path.join(ROOT_DIR, 'plugin.json');

const child = spawn(process.execPath, [SERVER_BIN], {
  stdio: ['pipe', 'pipe', 'pipe'],
});

let stdoutBuf = '';
const pending = new Map();

child.stdout.setEncoding('utf8');
child.stdout.on('data', (chunk) => {
  stdoutBuf += chunk;
  let nlIdx;
  while ((nlIdx = stdoutBuf.indexOf('\n')) !== -1) {
    const line = stdoutBuf.slice(0, nlIdx).trim();
    stdoutBuf = stdoutBuf.slice(nlIdx + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    if (msg.id !== undefined && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  }
});

let nextId = 1;
function rpc(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Timeout calling ${method}`));
    }, 8000);
    pending.set(id, {
      resolve: (res) => {
        clearTimeout(timer);
        resolve(res);
      },
      reject: (err) => {
        clearTimeout(timer);
        reject(err);
      },
    });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
}

try {
  const initRes = await rpc('initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'verify-smoke', version: '1.0.0' },
  });
  assert.equal(initRes.serverInfo.name, 'file-explorer-card');
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');

  const toolsRes = await rpc('tools/list');
  const names = toolsRes.tools.map((t) => t.name).sort();
  assert.deepEqual(names, [
    'app_copy_path',
    'app_open_default',
    'app_reveal_in_explorer',
    'show_file_card',
  ]);
  const showTool = toolsRes.tools.find((t) => t.name === 'show_file_card');
  assert.equal(showTool._meta?.ui?.resourceUri, 'ui://file-explorer-card/card.html');

  const resList = await rpc('resources/list');
  assert.equal(resList.resources.length, 1);
  assert.equal(resList.resources[0].mimeType, 'text/html;profile=mcp-app');

  const readRes = await rpc('resources/read', { uri: 'ui://file-explorer-card/card.html' });
  assert.equal(readRes.contents[0].mimeType, 'text/html;profile=mcp-app');
  assert.ok(readRes.contents[0].text.includes('FileExplorerCard'));

  const callRes = await rpc('tools/call', {
    name: 'show_file_card',
    arguments: { paths: [SAMPLE_FILE] },
  });
  assert.equal(callRes.structuredContent.files.length, 1);
  assert.equal(callRes.structuredContent.files[0].name, 'plugin.json');
  assert.equal(callRes.structuredContent.files[0].exists, true);

  console.log('SMOKE VERIFY PASS: All 4 tools, MCP App resource, and path resolution verified.');
} finally {
  child.kill();
}
