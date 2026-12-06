import { invoke } from '@tauri-apps/api/core';
import { createIcons, icons } from 'lucide';
import fallbackDb from './data/cleanyourtv_fallback.json';
import { applyTranslations, getLang, getLocalizedPkgMeta, setLang, t } from './i18n.js';

// ---------------------------------------------------------------------------
// Application State
// ---------------------------------------------------------------------------
const state = {
  target: null,
  deviceInfo: null,
  packages: { third_party: [], system: [], disabled: [] },
  db: fallbackDb,
  activeTab: 'system',
  systemFilter: 'recommended',
  systemSearch: '',
  thirdPartySearch: '',
  appState: {
    history: [],
    cleanyourtv: { sha: '', commitDate: '', commitMessage: '' },
  },
};

const SETUP_WIZARD_PKG = 'com.google.android.tungsten.setupwraith';

// ---------------------------------------------------------------------------
// DOM Helpers & Icons
// ---------------------------------------------------------------------------
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function refreshIcons() {
  createIcons({ icons });
}

function showToast(message, type = 'info') {
  const container = $('#toast-container');
  const colors = {
    info: 'bg-surface-800 border-slate-700 text-slate-100',
    success: 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200',
    error: 'bg-rose-950/90 border-rose-500/40 text-rose-200',
    warning: 'bg-amber-950/90 border-amber-500/40 text-amber-200',
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto px-4 py-2.5 rounded-xl border shadow-xl text-xs font-medium max-w-sm transition-all duration-300 ${colors[type] || colors.info}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add('opacity-0', 'translate-y-1');
    setTimeout(() => el.remove(), 300);
  }, 3800);
}

function logConsole(command, stdout = '', stderr = '', success = true) {
  const logEl = $('#adb-console-log');
  if (logEl.children.length === 1 && logEl.firstElementChild?.dataset?.i18n?.startsWith('console.log.')) {
    logEl.innerHTML = '';
  }
  const time = new Date().toLocaleTimeString(getLang() === 'en' ? 'en-GB' : 'pt-PT');
  const entry = document.createElement('div');
  entry.className = 'rounded-lg bg-surface-950/80 border border-slate-800/80 p-2.5 space-y-1';
  const badge = success
    ? `<span class="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">${t('console.badge.ok')}</span>`
    : `<span class="px-1.5 py-0.5 rounded text-[10px] bg-rose-500/15 text-rose-400 border border-rose-500/30">${t('console.badge.err')}</span>`;

  entry.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <span class="text-blue-400 font-semibold">$ ${escapeHtml(command)}</span>
      <div class="flex items-center gap-2 shrink-0">
        <span class="text-[10px] text-slate-500">${time}</span>
        ${badge}
      </div>
    </div>
    ${stdout ? `<pre class="text-slate-300 whitespace-pre-wrap break-all">${escapeHtml(stdout)}</pre>` : ''}
    ${stderr ? `<pre class="text-rose-400 whitespace-pre-wrap break-all">${escapeHtml(stderr)}</pre>` : ''}
  `;
  logEl.appendChild(entry);
  logEl.scrollTop = logEl.scrollHeight;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------------------------------------------------------------------------
// Confirmation Modal
// ---------------------------------------------------------------------------
function openConfirmModal({ title, pkg, message, confirmText = t('modal.confirm'), danger = false }) {
  return new Promise((resolve) => {
    const modal = $('#confirm-modal');
    $('#modal-title').textContent = title;
    $('#modal-package').textContent = pkg || '';
    $('#modal-message').textContent = message;

    const confirmBtn = $('#modal-confirm');
    confirmBtn.textContent = confirmText;
    confirmBtn.className = danger
      ? 'bg-rose-600 hover:bg-rose-500 text-white text-xs px-4 py-2 rounded-lg font-semibold transition'
      : 'btn-primary text-xs px-4 py-2 rounded-lg font-semibold';

    modal.classList.remove('hidden');

    const cleanup = (result) => {
      modal.classList.add('hidden');
      confirmBtn.removeEventListener('click', onConfirm);
      $('#modal-cancel').removeEventListener('click', onCancel);
      resolve(result);
    };

    const onConfirm = () => cleanup(true);
    const onCancel = () => cleanup(false);

    confirmBtn.addEventListener('click', onConfirm);
    $('#modal-cancel').addEventListener('click', onCancel);
  });
}

// ---------------------------------------------------------------------------
// Portable App State Persistence
// ---------------------------------------------------------------------------
async function loadPersistentState() {
  try {
    const raw = await invoke('load_app_state');
    const parsed = JSON.parse(raw || '{}');
    if (Array.isArray(parsed.history)) {
      state.appState.history = parsed.history;
    }
    if (parsed.cleanyourtv) {
      state.appState.cleanyourtv = parsed.cleanyourtv;
      updateDbStatusUI();
    }
  } catch (err) {
    console.warn('Sem estado prévio ou erro ao carregar:', err);
  }
  renderHistoryDropdown();
}

async function savePersistentState() {
  try {
    await invoke('save_app_state', {
      stateJson: JSON.stringify(state.appState, null, 2),
    });
  } catch (err) {
    console.warn('Erro ao guardar estado portátil:', err);
  }
}

function recordDeviceInHistory(info) {
  const existing = state.appState.history.find((h) => h.target === info.target);
  const entry = {
    target: info.target,
    name: existing?.name || `${info.manufacturer || 'Android'} ${info.model || 'TV'}`.trim(),
    manufacturer: info.manufacturer || '',
    model: info.model || '',
    lastConnected: new Date().toISOString(),
  };
  state.appState.history = [
    entry,
    ...state.appState.history.filter((h) => h.target !== info.target),
  ].slice(0, 12);
  savePersistentState();
  renderHistoryDropdown();
}

// ---------------------------------------------------------------------------
// ADB Connection & Device Loading
// ---------------------------------------------------------------------------
async function connectToTarget(targetInput) {
  const raw = targetInput.trim();
  if (!raw) {
    showToast(t('toast.enterIp'), 'warning');
    return;
  }

  const btn = $('#btn-connect');
  btn.disabled = true;
  try {
    // Se parecer um IP ou IP:Porta, faz adb connect; se for serial USB, liga direto
    const looksLikeIp = /^\d{1,3}(\.\d{1,3}){3}(:\d+)?$/.test(raw);
    let activeTarget = raw;

    if (looksLikeIp) {
      activeTarget = raw.includes(':') ? raw : `${raw}:5555`;
      const res = await invoke('adb_connect', { ipPort: activeTarget });
      logConsole(res.command, res.stdout, res.stderr, res.success);
      if (!res.success || /unable to connect|failed/i.test(res.stdout)) {
        showToast(res.stdout || res.stderr || t('toast.connectFailed'), 'error');
        return;
      }
    }

    state.target = activeTarget;
    $('#adb-ip-input').value = activeTarget;
    $('#btn-disconnect').classList.remove('hidden');
    $('#btn-save-alias').classList.remove('hidden');

    await loadDeviceDetailsAndPackages();
    showToast(t('toast.connected', { target: activeTarget }), 'success');
  } catch (err) {
    logConsole(`adb connect ${raw}`, '', String(err), false);
    showToast(String(err), 'error');
  } finally {
    btn.disabled = false;
  }
}

async function disconnectTarget() {
  if (!state.target) return;
  try {
    if (state.target.includes(':')) {
      const res = await invoke('adb_disconnect', { target: state.target });
      logConsole(res.command, res.stdout, res.stderr, res.success);
    }
  } catch (err) {
    logConsole(`adb disconnect ${state.target}`, '', String(err), false);
  }
  state.target = null;
  state.deviceInfo = null;
  state.packages = { third_party: [], system: [], disabled: [] };

  $('#btn-disconnect').classList.add('hidden');
  $('#btn-save-alias').classList.add('hidden');
  $('#device-info-card').classList.add('hidden');
  $('#device-subtitle').textContent = t('header.subtitle.disconnected');
  renderPackages();
  showToast(t('toast.disconnected'), 'info');
}

function updateDeviceInfoUI() {
  if (!state.deviceInfo) {
    $('#device-subtitle').textContent = t('header.subtitle.disconnected');
    return;
  }
  const info = state.deviceInfo;
  const title = `${info.manufacturer || 'Android'} ${info.model || 'TV'}`.trim();
  $('#device-subtitle').textContent = `${title} • ${info.target}`;
  $('#card-model').textContent = info.model || info.target;
  $('#card-brand').textContent = info.manufacturer
    ? t('sidebar.brand.label', { brand: info.manufacturer })
    : t('sidebar.brand.unknown');
  $('#card-android').textContent = `Android ${info.android_version || '?'} (SDK ${info.sdk_version || '?'})`;
  $('#device-info-card').classList.remove('hidden');
}

async function loadDeviceDetailsAndPackages() {
  if (!state.target) return;
  const info = await invoke('get_device_info', { target: state.target });
  state.deviceInfo = info;

  updateDeviceInfoUI();
  recordDeviceInHistory(info);

  const pkgs = await invoke('list_packages', { target: state.target });
  state.packages = pkgs;
  logConsole(
    `adb -s ${state.target} shell pm list packages`,
    t('console.packagesSummary', {
      system: pkgs.system.length,
      thirdParty: pkgs.third_party.length,
      disabled: pkgs.disabled.length,
    }),
    '',
    true
  );

  renderPackages();
}

// ---------------------------------------------------------------------------
// 3-Layer CleanYourTV Matching & Safety Classification
// ---------------------------------------------------------------------------
function isProtectedPackage(pkg) {
  if (state.db.protected_packages?.includes(pkg)) return true;
  if (pkg.includes('tvinput')) return true;
  if (state.db.protected_prefixes?.some((p) => pkg.startsWith(p))) return true;
  return false;
}

function getBrandEntries() {
  const mfg = (state.deviceInfo?.manufacturer || '').toLowerCase();
  if (!mfg || !state.db.brands) return [];
  const matched = [];
  for (const [brandKey, list] of Object.entries(state.db.brands)) {
    if (mfg.includes(brandKey.toLowerCase())) {
      matched.push(...list.map((item) => ({ ...item, layer: `OEM (${brandKey.toUpperCase()})` })));
    }
  }
  return matched;
}

function buildSystemCatalog() {
  const disabledSet = new Set(state.packages.disabled);
  const installedSystemSet = new Set(state.packages.system);
  const allKnown = new Set([...state.packages.system, ...state.packages.disabled]);

  const dbMap = new Map();
  // Camada 1: Universal
  for (const item of state.db.universal_android_tv || []) {
    dbMap.set(item.package, { ...item, layer: 'Universal Android TV' });
  }
  // Camada 2: Marca OEM
  for (const item of getBrandEntries()) {
    dbMap.set(item.package, item);
  }

  const rows = [];
  for (const pkg of allKnown) {
    // Ignorar apps de terceiros que eventualmente apareçam em disabled
    if (!installedSystemSet.has(pkg) && state.packages.third_party.includes(pkg)) continue;

    const meta = dbMap.get(pkg);
    const isProtected = isProtectedPackage(pkg);
    const isSetupWizard = pkg === SETUP_WIZARD_PKG;
    const isDisabled = disabledSet.has(pkg);

    let risk = meta?.risk || 'unknown';
    if (isProtected) risk = 'protected';
    else if (isSetupWizard) risk = 'caution';

    const localizedMeta = getLocalizedPkgMeta(pkg, meta);

    rows.push({
      package: pkg,
      name: meta?.name || (isSetupWizard ? 'Android TV Setup Wizard' : pkg),
      description:
        localizedMeta.description ||
        (isProtected
          ? t('pkg.desc.protected')
          : isSetupWizard
            ? t('pkg.desc.setupWizard')
            : t('pkg.desc.system')),
      warning:
        localizedMeta.warning ||
        (isSetupWizard ? t('pkg.warn.setupWizard') : ''),
      layer: meta?.layer || (isProtected ? t('layer.protected') : t('layer.system')),
      risk,
      isOem: meta?.layer?.startsWith('OEM') || false,
      isRecommended: Boolean(meta) && !isProtected,
      isProtected,
      isDisabled,
    });
  }

  // Ordenar: recomendados seguros primeiro, depois caution/launcher, depois restantes
  const order = { safe: 0, caution: 1, launcher_guard: 2, unknown: 3, protected: 4 };
  rows.sort((a, b) => (order[a.risk] ?? 9) - (order[b.risk] ?? 9) || a.package.localeCompare(b.package));
  return rows;
}

function getRiskBadge(risk, isDisabled) {
  if (isDisabled) {
    return `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">${t('badge.disabled')}</span>`;
  }
  switch (risk) {
    case 'safe':
      return `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">${t('badge.safe')}</span>`;
    case 'caution':
      return `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">${t('badge.caution')}</span>`;
    case 'launcher_guard':
      return `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">${t('badge.launcher_guard')}</span>`;
    case 'protected':
      return `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">${t('badge.protected')}</span>`;
    default:
      return `<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-400 border border-slate-700/70">${t('badge.system')}</span>`;
  }
}

function renderPackages() {
  $('#count-system').textContent = state.packages.system.length;
  $('#count-disabled').textContent = state.packages.disabled.length;
  $('#count-thirdparty').textContent = state.packages.third_party.length;

  renderSystemList();
  renderThirdPartyList();
}

function renderSystemList() {
  const container = $('#system-list');
  if (!state.target) {
    container.innerHTML = `
      <div class="empty-state">
        <i data-lucide="tv-2" class="w-10 h-10 text-slate-600 mb-2"></i>
        <p class="text-sm font-medium text-slate-300">${t('system.empty.title')}</p>
        <p class="text-xs text-slate-500 mt-1">${t('system.empty.subtitle')}</p>
      </div>`;
    $('#btn-disable-safe-bulk').classList.add('hidden');
    refreshIcons();
    return;
  }

  const catalog = buildSystemCatalog();
  const q = state.systemSearch.trim().toLowerCase();

  const safeActiveCount = catalog.filter((r) => r.risk === 'safe' && !r.isDisabled).length;
  const bulkBtn = $('#btn-disable-safe-bulk');
  if (safeActiveCount > 0) {
    bulkBtn.classList.remove('hidden');
    bulkBtn.querySelector('span').textContent = t('system.btn.disableSafeCount', { count: safeActiveCount });
  } else {
    bulkBtn.classList.add('hidden');
  }

  const filtered = catalog.filter((item) => {
    if (state.systemFilter === 'recommended' && !item.isRecommended) return false;
    if (state.systemFilter === 'oem' && !item.isOem) return false;
    if (state.systemFilter === 'disabled' && !item.isDisabled) return false;
    if (state.systemFilter === 'protected' && !item.isProtected) return false;
    if (q && !item.package.toLowerCase().includes(q) && !item.name.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i data-lucide="filter-x" class="w-8 h-8 text-slate-600 mb-2"></i>
        <p class="text-sm text-slate-300">${t('system.empty.filtered')}</p>
      </div>`;
    refreshIcons();
    return;
  }

  container.innerHTML = filtered
    .map((item) => {
      const actionBtn = item.isProtected
        ? `<button disabled class="text-xs px-3 py-1.5 rounded-lg bg-rose-950/40 text-rose-400/60 border border-rose-500/20 cursor-not-allowed">${t('pkg.btn.protected')}</button>`
        : item.isDisabled
          ? `<button data-action="enable" data-pkg="${escapeHtml(item.package)}" class="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-medium transition">${t('pkg.btn.enable')}</button>`
          : `<button data-action="disable" data-pkg="${escapeHtml(item.package)}" class="text-xs px-3 py-1.5 rounded-lg bg-surface-800 hover:bg-amber-500/20 hover:text-amber-300 hover:border-amber-500/40 text-slate-200 border border-slate-700 font-medium transition">${t('pkg.btn.disable')}</button>`;

      return `
        <div class="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-900/70 border border-slate-800/80 hover:border-slate-700 transition">
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-medium text-white">${escapeHtml(item.name)}</span>
              ${getRiskBadge(item.risk, item.isDisabled)}
              <span class="text-[10px] px-1.5 py-0.5 rounded bg-surface-800 text-slate-400 border border-slate-700/60">${escapeHtml(item.layer)}</span>
            </div>
            <p class="text-xs font-mono text-slate-400 truncate">${escapeHtml(item.package)}</p>
            <p class="text-xs text-slate-400">${escapeHtml(item.description)}</p>
          </div>
          <div class="shrink-0">${actionBtn}</div>
        </div>
      `;
    })
    .join('');

  refreshIcons();
}

function renderThirdPartyList() {
  const container = $('#thirdparty-list');
  if (!state.target) {
    container.innerHTML = `
      <div class="empty-state">
        <i data-lucide="package-open" class="w-10 h-10 text-slate-600 mb-2"></i>
        <p class="text-sm font-medium text-slate-300">${t('thirdparty.empty.title')}</p>
        <p class="text-xs text-slate-500 mt-1">${t('thirdparty.empty.subtitle')}</p>
      </div>`;
    refreshIcons();
    return;
  }

  const q = state.thirdPartySearch.trim().toLowerCase();
  const list = state.packages.third_party
    .filter((pkg) => !q || pkg.toLowerCase().includes(q))
    .sort((a, b) => a.localeCompare(b));

  if (list.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p class="text-sm text-slate-300">${t('thirdparty.empty.filtered')}</p>
      </div>`;
    return;
  }

  container.innerHTML = list
    .map(
      (pkg) => `
      <div class="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-900/70 border border-slate-800/80 hover:border-slate-700 transition">
        <div class="min-w-0">
          <p class="text-sm font-mono text-slate-200 truncate">${escapeHtml(pkg)}</p>
          <p class="text-[11px] text-slate-500">${t('thirdparty.row.label')}</p>
        </div>
        <button data-action="uninstall" data-pkg="${escapeHtml(pkg)}" class="btn-danger-soft text-xs px-3 py-1.5 rounded-lg font-medium shrink-0">
          ${t('thirdparty.btn.uninstall')}
        </button>
      </div>
    `
    )
    .join('');
}

// ---------------------------------------------------------------------------
// Package Actions (Disable / Enable / Uninstall)
// ---------------------------------------------------------------------------
async function handlePackageAction(action, pkg) {
  if (!state.target) return;

  if (action === 'disable') {
    const catalogItem = buildSystemCatalog().find((r) => r.package === pkg);
    if (catalogItem && (catalogItem.risk === 'caution' || catalogItem.risk === 'launcher_guard')) {
      const ok = await openConfirmModal({
        title: catalogItem.risk === 'launcher_guard' ? t('modal.launcher.title') : t('modal.caution.title'),
        pkg,
        message: catalogItem.warning || t('modal.caution.defaultMsg'),
        confirmText: t('modal.caution.confirm'),
      });
      if (!ok) return;
    }

    try {
      const res = await invoke('disable_system_package', { target: state.target, packageName: pkg });
      logConsole(res.command, res.stdout, res.stderr, res.success);
      if (res.success) {
        showToast(t('toast.disabled', { pkg }), 'success');
        await loadDeviceDetailsAndPackages();
      } else {
        showToast(res.stderr || res.stdout || t('toast.disableError'), 'error');
      }
    } catch (err) {
      logConsole(`pm disable-user ${pkg}`, '', String(err), false);
      showToast(String(err), 'error');
    }
  } else if (action === 'enable') {
    try {
      const res = await invoke('enable_package', { target: state.target, packageName: pkg });
      logConsole(res.command, res.stdout, res.stderr, res.success);
      if (res.success) {
        showToast(t('toast.enabled', { pkg }), 'success');
        await loadDeviceDetailsAndPackages();
      } else {
        showToast(res.stderr || res.stdout || t('toast.enableError'), 'error');
      }
    } catch (err) {
      logConsole(`pm enable ${pkg}`, '', String(err), false);
      showToast(String(err), 'error');
    }
  } else if (action === 'uninstall') {
    const ok = await openConfirmModal({
      title: t('modal.uninstall.title'),
      pkg,
      message: t('modal.uninstall.msg'),
      confirmText: t('modal.uninstall.confirm'),
      danger: true,
    });
    if (!ok) return;

    try {
      const res = await invoke('uninstall_third_party_app', { target: state.target, packageName: pkg });
      logConsole(res.command, res.stdout, res.stderr, res.success);
      if (res.success) {
        showToast(t('toast.uninstalled', { pkg }), 'success');
        await loadDeviceDetailsAndPackages();
      } else {
        showToast(res.stderr || res.stdout || t('toast.uninstallError'), 'error');
      }
    } catch (err) {
      logConsole(`adb uninstall ${pkg}`, '', String(err), false);
      showToast(String(err), 'error');
    }
  }
}

async function disableSafeBulk() {
  if (!state.target) return;
  const safePkgs = buildSystemCatalog().filter((r) => r.risk === 'safe' && !r.isDisabled);
  if (safePkgs.length === 0) return;

  const ok = await openConfirmModal({
    title: t('modal.bulk.title'),
    pkg: t('modal.bulk.pkg', { count: safePkgs.length }),
    message: t('modal.bulk.msg'),
    confirmText: t('modal.bulk.confirm', { count: safePkgs.length }),
  });
  if (!ok) return;

  let successCount = 0;
  for (const item of safePkgs) {
    try {
      const res = await invoke('disable_system_package', {
        target: state.target,
        packageName: item.package,
      });
      logConsole(res.command, res.stdout, res.stderr, res.success);
      if (res.success) successCount++;
    } catch (err) {
      logConsole(`pm disable-user ${item.package}`, '', String(err), false);
    }
  }
  showToast(t('toast.bulkDone', { success: successCount, total: safePkgs.length }), 'success');
  await loadDeviceDetailsAndPackages();
}

// ---------------------------------------------------------------------------
// USB & History Dropdowns
// ---------------------------------------------------------------------------
async function refreshUsbDevices() {
  const listEl = $('#usb-devices-list');
  listEl.innerHTML = `<div class="p-2 text-slate-400">${t('usb.scanning')}</div>`;
  try {
    const devices = await invoke('adb_devices');
    if (devices.length === 0) {
      listEl.innerHTML = `<div class="p-2 text-slate-500">${t('usb.none')}</div>`;
      return;
    }
    listEl.innerHTML = devices
      .map(
        (d) => `
        <button data-serial="${escapeHtml(d.serial)}" class="w-full text-left px-2.5 py-2 rounded-lg hover:bg-surface-700 flex items-center justify-between gap-2 transition">
          <div>
            <p class="font-mono text-slate-200">${escapeHtml(d.serial)}</p>
            <p class="text-[10px] text-slate-400 uppercase">${escapeHtml(d.connection_type)} • ${escapeHtml(d.status)}</p>
          </div>
          <span class="text-[11px] text-blue-400 font-medium">${t('usb.connect')}</span>
        </button>
      `
      )
      .join('');
  } catch (err) {
    listEl.innerHTML = `<div class="p-2 text-rose-400">${escapeHtml(err)}</div>`;
  }
}

function renderHistoryDropdown() {
  const listEl = $('#history-list');
  if (state.appState.history.length === 0) {
    listEl.innerHTML = `<div class="p-2 text-slate-500">${t('history.empty')}</div>`;
    return;
  }
  listEl.innerHTML = state.appState.history
    .map(
      (h) => `
      <button data-target="${escapeHtml(h.target)}" class="w-full text-left px-2.5 py-2 rounded-lg hover:bg-surface-700 flex items-center justify-between gap-2 transition">
        <div class="min-w-0">
          <p class="font-medium text-slate-200 truncate">${escapeHtml(h.name)}</p>
          <p class="font-mono text-[10px] text-slate-400 truncate">${escapeHtml(h.target)}</p>
        </div>
        <span class="text-[11px] text-blue-400 shrink-0">${t('history.connect')}</span>
      </button>
    `
    )
    .join('');
}

// ---------------------------------------------------------------------------
// CleanYourTV Updates
// ---------------------------------------------------------------------------
function updateDbStatusUI() {
  const cy = state.appState.cleanyourtv;
  if (cy?.sha) {
    const shortSha = cy.sha.slice(0, 7);
    $('#db-status-text').textContent = t('sidebar.db.synced', { sha: shortSha });
    $('#sync-detail-text').textContent = t('console.db.lastCommit', {
      sha: shortSha,
      message: cy.commitMessage || '',
    });
  } else {
    $('#db-status-text').textContent = t('sidebar.db.fallback', {
      version: state.db.meta?.schema_version || '1.0.0',
    });
    $('#sync-detail-text').textContent = t('console.db.repo');
  }
}

async function checkCleanYourTvUpdates(silent = false) {
  try {
    const info = await invoke('check_cleanyourtv_updates', {
      currentSha: state.appState.cleanyourtv?.sha || null,
    });
    if (info.update_available) {
      state.appState.cleanyourtv = {
        sha: info.latest_sha,
        commitDate: info.commit_date,
        commitMessage: info.commit_message,
      };
      await savePersistentState();
      updateDbStatusUI();
      if (!silent) {
        showToast(t('toast.dbSynced', { sha: info.latest_sha.slice(0, 7) }), 'success');
      }
    } else if (!silent) {
      showToast(t('toast.dbLatest'), 'info');
    }
  } catch (err) {
    if (!silent) {
      showToast(String(err), 'warning');
    }
  }
}

// ---------------------------------------------------------------------------
// Event Wiring
// ---------------------------------------------------------------------------
function init() {
  applyTranslations();
  updateDbStatusUI();
  updateDeviceInfoUI();
  renderPackages();
  refreshIcons();
  loadPersistentState();
  checkCleanYourTvUpdates(true);

  // Language switcher
  $$('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLang(btn.dataset.langBtn);
      updateDbStatusUI();
      updateDeviceInfoUI();
      renderPackages();
      renderHistoryDropdown();
    });
  });

  // Tabs
  $$('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      state.activeTab = tab;
      $$('.nav-tab').forEach((b) => b.classList.toggle('active', b === btn));
      $$('.tab-panel').forEach((p) => p.classList.toggle('hidden', p.id !== `tab-${tab}`));
    });
  });

  // Connect / Disconnect
  $('#btn-connect').addEventListener('click', () => connectToTarget($('#adb-ip-input').value));
  $('#adb-ip-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') connectToTarget($('#adb-ip-input').value);
  });
  $('#btn-disconnect').addEventListener('click', disconnectTarget);
  $('#btn-reload-packages').addEventListener('click', loadDeviceDetailsAndPackages);

  // Dropdowns
  $('#btn-usb-scan').addEventListener('click', (e) => {
    e.stopPropagation();
    $('#history-dropdown').classList.add('hidden');
    const dd = $('#usb-dropdown');
    dd.classList.toggle('hidden');
    if (!dd.classList.contains('hidden')) refreshUsbDevices();
  });
  $('#btn-refresh-devices').addEventListener('click', refreshUsbDevices);
  $('#usb-devices-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-serial]');
    if (!btn) return;
    $('#usb-dropdown').classList.add('hidden');
    connectToTarget(btn.dataset.serial);
  });

  $('#btn-history').addEventListener('click', (e) => {
    e.stopPropagation();
    $('#usb-dropdown').classList.add('hidden');
    $('#history-dropdown').classList.toggle('hidden');
  });
  $('#history-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-target]');
    if (!btn) return;
    $('#history-dropdown').classList.add('hidden');
    connectToTarget(btn.dataset.target);
  });
  $('#btn-save-alias').addEventListener('click', () => {
    if (!state.target) return;
    const current = state.appState.history.find((h) => h.target === state.target);
    const name = window.prompt(t('prompt.alias'), current?.name || t('prompt.aliasDefault'));
    if (name && current) {
      current.name = name.trim();
      savePersistentState();
      renderHistoryDropdown();
      showToast(t('toast.aliasSaved', { name: current.name }), 'success');
    }
  });

  document.addEventListener('click', () => {
    $('#usb-dropdown').classList.add('hidden');
    $('#history-dropdown').classList.add('hidden');
  });
  $('#usb-dropdown').addEventListener('click', (e) => e.stopPropagation());
  $('#history-dropdown').addEventListener('click', (e) => e.stopPropagation());

  // System filters & search
  $('#system-filters').addEventListener('click', (e) => {
    const pill = e.target.closest('button[data-filter]');
    if (!pill) return;
    state.systemFilter = pill.dataset.filter;
    $$('#system-filters .filter-pill').forEach((p) => p.classList.toggle('active', p === pill));
    renderSystemList();
  });
  $('#system-search').addEventListener('input', (e) => {
    state.systemSearch = e.target.value;
    renderSystemList();
  });
  $('#thirdparty-search').addEventListener('input', (e) => {
    state.thirdPartySearch = e.target.value;
    renderThirdPartyList();
  });

  // Delegated package actions
  $('#system-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (btn) handlePackageAction(btn.dataset.action, btn.dataset.pkg);
  });
  $('#thirdparty-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (btn) handlePackageAction(btn.dataset.action, btn.dataset.pkg);
  });
  $('#btn-disable-safe-bulk').addEventListener('click', disableSafeBulk);

  // Scrcpy
  $('#btn-start-scrcpy').addEventListener('click', async () => {
    if (!state.target) {
      showToast(t('toast.connectScrcpy'), 'warning');
      return;
    }
    const maxSizeVal = $('#scrcpy-max-size').value;
    const bitrateVal = $('#scrcpy-bitrate').value;
    const noAudio = $('#scrcpy-no-audio').checked;

    try {
      const msg = await invoke('start_scrcpy', {
        target: state.target,
        maxSize: maxSizeVal ? Number(maxSizeVal) : null,
        bitrateMbps: bitrateVal ? Number(bitrateVal) : null,
        noAudio,
      });
      logConsole(`scrcpy -s ${state.target}`, msg, '', true);
      showToast(msg, 'success');
    } catch (err) {
      logConsole(`scrcpy -s ${state.target}`, '', String(err), false);
      showToast(String(err), 'error');
    }
  });

  // Virtual Remote
  $$('[data-key]').forEach((btn) => {
    btn.addEventListener('click', () => sendKey(Number(btn.dataset.key)));
  });

  document.addEventListener('keydown', (e) => {
    if (state.activeTab !== 'mirror' || !state.target) return;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

    const keyMap = {
      ArrowUp: 19,
      ArrowDown: 20,
      ArrowLeft: 21,
      ArrowRight: 22,
      Enter: 23,
      Backspace: 4,
      Escape: 4,
    };
    if (keyMap[e.key]) {
      e.preventDefault();
      sendKey(keyMap[e.key]);
    }
  });

  // Turbo Tweaks
  $('#btn-apply-turbo').addEventListener('click', async () => {
    if (!state.target) {
      showToast(t('toast.connectTweaks'), 'warning');
      return;
    }
    const scale = $('#turbo-scale').value;
    try {
      const results = await invoke('apply_turbo_tweaks', { target: state.target, scale });
      results.forEach((r) => logConsole(r.command, r.stdout, r.stderr, r.success));
      showToast(t('toast.turboApplied', { scale }), 'success');
    } catch (err) {
      logConsole('apply_turbo_tweaks', '', String(err), false);
      showToast(String(err), 'error');
    }
  });

  // CleanYourTV Updates & Console
  $('#btn-check-updates').addEventListener('click', () => checkCleanYourTvUpdates(false));
  $('#btn-clear-console').addEventListener('click', () => {
    $('#adb-console-log').innerHTML = `<div data-i18n="console.log.cleared" class="text-slate-500">${t('console.log.cleared')}</div>`;
  });
}

/**
 * Maps legacy remote keycodes to compatible equivalents on modern Android TV (SDK 30+).
 * On Android 11–14+ (e.g. Google TV / Xiaomi MiTV), KEYCODE_MENU (82) is ignored by the
 * launcher and system UI, whereas KEYCODE_SETTINGS (176) opens the TV menu/options overlay.
 */
function resolveRemoteKeycode(keycode) {
  if (keycode === 82) {
    const sdk = Number(state.deviceInfo?.sdk_version || 0);
    if (sdk === 0 || sdk >= 30) {
      return 176;
    }
  }
  return keycode;
}

async function sendKey(keycode) {
  if (!state.target) {
    showToast(t('toast.connectRemote'), 'warning');
    return;
  }
  const effectiveKeycode = resolveRemoteKeycode(keycode);
  try {
    const res = await invoke('send_tv_keyevent', { target: state.target, keycode: effectiveKeycode });
    logConsole(res.command, res.stdout, res.stderr, res.success);
  } catch (err) {
    logConsole(`input keyevent ${effectiveKeycode}`, '', String(err), false);
    showToast(String(err), 'error');
  }
}

init();
