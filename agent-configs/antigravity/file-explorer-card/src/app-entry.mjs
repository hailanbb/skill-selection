import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps/app-with-deps';

const EXT_COLORS = {
  XLSX: { bg: '#059669', fg: '#FFFFFF' },
  XLS:  { bg: '#059669', fg: '#FFFFFF' },
  CSV:  { bg: '#0D9488', fg: '#FFFFFF' },
  DOCX: { bg: '#2563EB', fg: '#FFFFFF' },
  DOC:  { bg: '#2563EB', fg: '#FFFFFF' },
  PPTX: { bg: '#EA580C', fg: '#FFFFFF' },
  PPT:  { bg: '#EA580C', fg: '#FFFFFF' },
  HTML: { bg: '#0284C7', fg: '#FFFFFF' },
  HTM:  { bg: '#0284C7', fg: '#FFFFFF' },
  PDF:  { bg: '#DC2626', fg: '#FFFFFF' },
  MD:   { bg: '#4F46E5', fg: '#FFFFFF' },
  JSON: { bg: '#D97706', fg: '#FFFFFF' },
  PNG:  { bg: '#7C3AED', fg: '#FFFFFF' },
  JPG:  { bg: '#7C3AED', fg: '#FFFFFF' },
  JPEG: { bg: '#7C3AED', fg: '#FFFFFF' },
  SVG:  { bg: '#7C3AED', fg: '#FFFFFF' },
  ZIP:  { bg: '#475569', fg: '#FFFFFF' },
};

const app = new App(
  { name: 'FileExplorerCard', version: '1.0.0' },
  {},
);

let currentFiles = [];
const statusTimers = new Map();

const rootEl = document.getElementById('app-root');
const menuOverlayEl = document.getElementById('ctx-backdrop');
const menuEl = document.getElementById('ctx-menu');

function syncTheme(ctx) {
  if (!ctx) return;
  if (ctx.theme) applyDocumentTheme(ctx.theme);
  if (ctx.styles && ctx.styles.variables) {
    applyHostStyleVariables(ctx.styles.variables);
  }
}

function getBadgeStyle(ext, isDir) {
  if (isDir) return { label: 'DIR', bg: '#0369A1', fg: '#FFFFFF' };
  const key = (ext || '').replace(/^\./, '').toUpperCase() || 'FILE';
  const color = EXT_COLORS[key] || { bg: '#475569', fg: '#FFFFFF' };
  return { label: key.slice(0, 4), bg: color.bg, fg: color.fg };
}

function showRowToast(idx, text, isErr = false) {
  const badge = document.querySelector(`[data-toast-idx="${idx}"]`);
  if (!badge) return;
  badge.textContent = text;
  badge.dataset.state = isErr ? 'err' : 'ok';
  badge.hidden = false;
  if (statusTimers.has(idx)) clearTimeout(statusTimers.get(idx));
  statusTimers.set(
    idx,
    setTimeout(() => {
      badge.hidden = true;
    }, 2000),
  );
}

async function runAction(action, file, idx) {
  closeContextMenu();
  try {
    if (action === 'reveal') {
      const res = await app.callServerTool({
        name: 'app_reveal_in_explorer',
        arguments: { path: file.path },
      });
      if (res && res.isError) {
        showRowToast(idx, '打开目录失败', true);
      } else {
        showRowToast(idx, '✓ 已在资源管理器中定位');
      }
    } else if (action === 'open') {
      const res = await app.callServerTool({
        name: 'app_open_default',
        arguments: { path: file.path },
      });
      if (res && res.isError) {
        showRowToast(idx, '打开文件失败', true);
      } else {
        showRowToast(idx, '✓ 已用默认程序打开');
      }
    } else if (action === 'copy_path' || action === 'copy_dir') {
      const targetText = action === 'copy_dir' ? file.dir : file.path;
      let copied = false;
      try {
        const res = await app.callServerTool({
          name: 'app_copy_path',
          arguments: { text: targetText },
        });
        copied = !(res && res.isError);
      } catch (_) {
        copied = false;
      }
      if (!copied && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(targetText);
        copied = true;
      }
      showRowToast(
        idx,
        copied
          ? action === 'copy_dir'
            ? '✓ 已复制目录路径'
            : '✓ 已复制完整路径'
          : '复制失败',
        !copied,
      );
    } else if (action === 'preview') {
      if (!file.fileUri) return;
      try {
        const res = await app.request(
          {
            method: 'com.google.antigravity/toggle-aux-pane',
            params: { tabType: 'fileView', uri: file.fileUri },
          },
          {
            '~standard': {
              version: 1,
              vendor: 'custom',
              validate: (v) => ({ value: v }),
            },
          },
        );
        if (res && res.isError) {
          showRowToast(idx, '当前视图不支持侧栏预览', true);
        } else {
          showRowToast(idx, '✓ 已在侧栏打开预览');
        }
      } catch (_) {
        showRowToast(idx, '当前视图不支持侧栏预览', true);
      }
    }
  } catch (_) {
    showRowToast(idx, '操作执行异常', true);
  }
}

function openContextMenu(e, file, idx) {
  e.preventDefault();
  e.stopPropagation();

  menuEl.innerHTML = '';
  const items = [
    { action: 'reveal', icon: '📂', label: '在资源管理器中显示（定位并选中）' },
    { action: 'open', icon: '↗', label: file.isDir ? '打开此文件夹' : '用系统默认程序直接打开' },
    ...(!file.isDir && file.fileUri
      ? [{ action: 'preview', icon: '👁', label: '在右侧预览窗格中查看' }]
      : []),
    { divider: true },
    { action: 'copy_path', icon: '📋', label: '复制完整路径' },
    { action: 'copy_dir', icon: '📁', label: '复制所在目录路径' },
  ];

  items.forEach((it) => {
    if (it.divider) {
      const hr = document.createElement('div');
      hr.className = 'ctx-divider';
      menuEl.appendChild(hr);
      return;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ctx-item';
    btn.innerHTML = `<span class="ctx-ic">${it.icon}</span><span>${it.label}</span>`;
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      runAction(it.action, file, idx);
    });
    menuEl.appendChild(btn);
  });

  menuOverlayEl.hidden = false;
  menuEl.hidden = false;

  const menuWidth = 252;
  const vw = document.documentElement.clientWidth || 500;
  const left = Math.max(8, Math.min(e.clientX, vw - menuWidth - 8));
  const top = Math.max(6, e.clientY);
  menuEl.style.left = `${left}px`;
  menuEl.style.top = `${top}px`;

  const neededHeight = top + menuEl.offsetHeight + 12;
  document.body.style.minHeight = `${neededHeight}px`;
}

function closeContextMenu() {
  if (menuEl.hidden) return;
  menuEl.hidden = true;
  menuOverlayEl.hidden = true;
  document.body.style.minHeight = '';
}

menuOverlayEl.addEventListener('click', closeContextMenu);
menuOverlayEl.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  closeContextMenu();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeContextMenu();
});

function renderLoading(paths = []) {
  rootEl.innerHTML = '';
  const box = document.createElement('div');
  box.className = 'card-list';
  const row = document.createElement('div');
  row.className = 'file-row loading';
  row.textContent = paths.length
    ? `正在加载文件快捷卡片（${paths.length} 项）…`
    : '正在加载文件快捷卡片…';
  box.appendChild(row);
  rootEl.appendChild(box);
}

function renderFiles(files) {
  currentFiles = Array.isArray(files) ? files : [];
  rootEl.innerHTML = '';

  if (!currentFiles.length) {
    const empty = document.createElement('div');
    empty.className = 'file-row empty';
    empty.textContent = '未提供可定位的本地文件路径';
    rootEl.appendChild(empty);
    return;
  }

  const list = document.createElement('div');
  list.className = 'card-list';

  currentFiles.forEach((file, idx) => {
    const row = document.createElement('div');
    row.className = 'file-row';
    row.title = `${file.path}\n提示：右键可打开完整快捷菜单 ｜ 双击直接打开所在目录`;

    row.addEventListener('contextmenu', (e) => openContextMenu(e, file, idx));
    row.addEventListener('dblclick', (e) => {
      if (e.target.closest('button')) return;
      runAction('reveal', file, idx);
    });

    const info = document.createElement('div');
    info.className = 'file-info';

    const badgeInfo = getBadgeStyle(file.ext, file.isDir);
    const badge = document.createElement('span');
    badge.className = 'ext-badge';
    badge.style.backgroundColor = badgeInfo.bg;
    badge.style.color = badgeInfo.fg;
    badge.textContent = badgeInfo.label;

    const textCol = document.createElement('div');
    textCol.className = 'file-text';

    const nameLine = document.createElement('div');
    nameLine.className = 'file-name-line';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'file-name';
    nameSpan.textContent = file.name || file.path;
    nameLine.appendChild(nameSpan);

    const toast = document.createElement('span');
    toast.className = 'row-toast';
    toast.dataset.toastIdx = String(idx);
    toast.hidden = true;
    nameLine.appendChild(toast);

    const metaLine = document.createElement('div');
    metaLine.className = 'file-meta';
    const parts = [];
    if (file.dir) parts.push(file.dir);
    if (file.exists === false) {
      parts.push('文件不存在（可打开上级目录）');
    } else if (file.sizeFormatted && !file.isDir) {
      parts.push(file.sizeFormatted);
    }
    parts.push('支持右键菜单');
    metaLine.textContent = parts.join(' · ');

    textCol.appendChild(nameLine);
    textCol.appendChild(metaLine);

    info.appendChild(badge);
    info.appendChild(textCol);

    const actions = document.createElement('div');
    actions.className = 'file-actions';

    const btnReveal = document.createElement('button');
    btnReveal.type = 'button';
    btnReveal.className = 'act-btn primary';
    btnReveal.innerHTML = '<span aria-hidden="true">📂</span><span>打开目录</span>';
    btnReveal.title = '在文件资源管理器中打开所在文件夹并高亮选中此文件';
    btnReveal.addEventListener('click', () => runAction('reveal', file, idx));

    const btnOpen = document.createElement('button');
    btnOpen.type = 'button';
    btnOpen.className = 'act-btn';
    btnOpen.innerHTML = `<span aria-hidden="true">↗</span><span>${file.isDir ? '打开文件夹' : '打开文件'}</span>`;
    btnOpen.title = file.isDir ? '打开此文件夹' : '使用系统默认关联程序（如 Excel / 浏览器）直接打开';
    btnOpen.addEventListener('click', () => runAction('open', file, idx));

    const btnCopy = document.createElement('button');
    btnCopy.type = 'button';
    btnCopy.className = 'act-btn';
    btnCopy.innerHTML = '<span aria-hidden="true">📋</span><span>复制路径</span>';
    btnCopy.title = '复制完整本地路径到剪贴板';
    btnCopy.addEventListener('click', () => runAction('copy_path', file, idx));

    actions.appendChild(btnReveal);
    actions.appendChild(btnOpen);
    actions.appendChild(btnCopy);

    row.appendChild(info);
    row.appendChild(actions);
    list.appendChild(row);
  });

  rootEl.appendChild(list);
}

app.ontoolinput = (params) => {
  if (currentFiles.length === 0) {
    const rawPaths =
      params && params.arguments && Array.isArray(params.arguments.paths)
        ? params.arguments.paths
        : [];
    renderLoading(rawPaths);
  }
};

app.ontoolresult = (result) => {
  const sc = result && result.structuredContent;
  if (sc && Array.isArray(sc.files)) {
    renderFiles(sc.files);
  } else {
    renderFiles([]);
  }
};

app.onhostcontextchanged = (ctx) => {
  syncTheme(ctx);
};

(async () => {
  try {
    await app.connect();
    syncTheme(app.getHostContext());
  } catch (err) {
    console.error('FileExplorerCard connect error:', err);
  }
})();
