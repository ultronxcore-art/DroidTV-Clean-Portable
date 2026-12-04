export const translations = {
  en: {
    // Header
    'header.subtitle.disconnected': 'No device connected',
    'header.ip.placeholder': '192.168.1.50:5555',
    'header.btn.connect': 'Connect',
    'header.btn.disconnect': 'Disconnect',
    'header.btn.usb': 'USB / Active',
    'header.btn.usb.title': 'Scan USB / ADB devices',
    'header.usb.title': 'ADB Devices',
    'header.usb.refresh': 'Refresh',
    'header.btn.history': 'History',
    'header.btn.history.title': 'TV History',
    'header.history.title': 'Recent TVs',
    'header.history.saveAlias': '+ Save name',
    'header.lang.title': 'Language',

    // Sidebar
    'nav.system': 'System & Bloatware',
    'nav.thirdparty': 'Third-Party Apps',
    'nav.mirror': 'Mirror Screen',
    'nav.console': 'ADB Console & Tweaks',
    'sidebar.connected': 'Connected',
    'sidebar.reload.title': 'Reload packages',
    'sidebar.db.fallback': 'Offline fallback (v{version})',
    'sidebar.db.synced': 'CleanYourTV ({sha})',
    'sidebar.brand.unknown': 'Unknown brand',
    'sidebar.brand.label': 'Brand: {brand}',

    // Tab 1: System & Bloatware
    'system.title': 'System & Bloatware (Reversible Disable)',
    'system.subtitle': 'System apps are disabled with <code class="text-slate-300">pm disable-user --user 0</code> and can be re-enabled at any time.',
    'system.btn.disableSafe': 'Disable Detected Safe',
    'system.btn.disableSafeCount': 'Disable {count} Safe',
    'system.filter.recommended': 'Recommended',
    'system.filter.oem': 'OEM Brand',
    'system.filter.disabled': 'Disabled',
    'system.filter.all': 'All System',
    'system.filter.protected': 'Protected Zone',
    'system.search.placeholder': 'Filter package or name...',
    'system.empty.title': 'Connect an Android TV or Box to analyse packages',
    'system.empty.subtitle': 'Use the IP:Port field above or connect via USB cable.',
    'system.empty.filtered': 'No packages found for this filter.',

    // Badges & Package Rows
    'badge.disabled': 'Disabled',
    'badge.safe': 'Safe',
    'badge.caution': 'Yellow Zone',
    'badge.launcher_guard': 'Launcher Guard',
    'badge.protected': 'Red Zone',
    'badge.system': 'System',
    'layer.protected': 'Red Zone',
    'layer.system': 'System',
    'pkg.btn.protected': 'Protected',
    'pkg.btn.enable': 'Re-enable',
    'pkg.btn.disable': 'Disable',
    'pkg.desc.protected': 'Critical system package protected against disabling.',
    'pkg.desc.setupWizard': 'Initial TV setup wizard.',
    'pkg.desc.system': 'System package detected on the device.',
    'pkg.warn.setupWizard': 'Should only be disabled after the initial TV setup is complete.',

    // Tab 2: Third-Party Apps
    'thirdparty.title': 'Third-Party Apps',
    'thirdparty.subtitle': 'User-installed applications (<code class="text-slate-300">pm list packages -3</code>). Uninstallation is permanent.',
    'thirdparty.search.placeholder': 'Search app...',
    'thirdparty.empty.title': 'No third-party apps loaded',
    'thirdparty.empty.subtitle': 'Connect a device to list installed applications.',
    'thirdparty.empty.filtered': 'No third-party applications found.',
    'thirdparty.row.label': 'Third-party app (user)',
    'thirdparty.btn.uninstall': 'Uninstall',

    // Tab 3: Mirror Screen & Remote
    'mirror.title': 'Screen Mirroring (Scrcpy) & Virtual Remote',
    'mirror.subtitle': 'Project the TV screen onto your computer and control navigation remotely via ADB.',
    'mirror.scrcpy.title': 'Scrcpy Mirroring',
    'mirror.scrcpy.subtitle': 'Opens in an independent low-latency window',
    'mirror.scrcpy.maxSize': 'Maximum Resolution',
    'mirror.scrcpy.res1280': '1280px (HD — Smoother)',
    'mirror.scrcpy.res1920': '1920px (Full HD)',
    'mirror.scrcpy.resNative': 'Native (No limit)',
    'mirror.scrcpy.bitrate': 'Video Bitrate',
    'mirror.scrcpy.br4': '4 Mbps (Stable Wi-Fi)',
    'mirror.scrcpy.br8': '8 Mbps (High quality)',
    'mirror.scrcpy.br2': '2 Mbps (Slow network)',
    'mirror.scrcpy.noAudio': 'Disable audio (<code class="text-slate-400">--no-audio</code>, recommended for older boxes)',
    'mirror.scrcpy.start': 'Start Mirroring',
    'mirror.remote.title': 'Virtual TV Remote',
    'mirror.remote.subtitle': 'You can also use your keyboard arrow keys and Enter',
    'mirror.remote.mute.title': 'Mute (164)',
    'mirror.remote.power.title': 'Power (26)',
    'mirror.remote.up.title': 'Up (19)',
    'mirror.remote.left.title': 'Left (21)',
    'mirror.remote.ok.title': 'OK / Centre (23)',
    'mirror.remote.right.title': 'Right (22)',
    'mirror.remote.down.title': 'Down (20)',
    'mirror.remote.back': 'Back',
    'mirror.remote.home': 'Home',
    'mirror.remote.menu': 'Menu',
    'mirror.remote.volDown': 'Vol -',
    'mirror.remote.playPause': 'Play/Pause',
    'mirror.remote.volUp': 'Vol +',

    // Tab 4: ADB Console & Tweaks
    'console.turbo.title': 'Fluidity Tweaks (Turbo Mode)',
    'console.turbo.subtitle': 'Reduces animations and disables personalised ads',
    'console.turbo.scale05': 'Scale 0.5x (Recommended — Fast and smooth)',
    'console.turbo.scale0': 'Scale 0x (No animations)',
    'console.turbo.scale1': 'Scale 1.0x (Factory default)',
    'console.turbo.apply': 'Apply Tweaks',
    'console.db.title': 'CleanYourTV Database',
    'console.db.repo': 'Repository Gathin23/cleanyourtv',
    'console.db.lastCommit': 'Latest commit: {sha} — {message}',
    'console.db.checkUpdates': 'Check Updates',
    'console.log.title': 'Real-Time ADB Console',
    'console.log.clear': 'Clear',
    'console.log.ready': 'Console ready. Executed ADB commands will appear here.',
    'console.log.cleared': 'Console cleared.',
    'console.badge.ok': 'OK',
    'console.badge.err': 'ERR',

    // Modal
    'modal.title.default': 'Confirm Action',
    'modal.cancel': 'Cancel',
    'modal.confirm': 'Confirm',
    'modal.launcher.title': 'Launcher Warning',
    'modal.caution.title': 'Feature Warning (Yellow Zone)',
    'modal.caution.defaultMsg': 'This package affects important TV features. Are you sure you want to disable it?',
    'modal.caution.confirm': 'Disable Anyway',
    'modal.uninstall.title': 'Uninstall Third-Party App',
    'modal.uninstall.msg': 'This action completely removes the application from the device (irreversible without reinstalling the APK). Continue?',
    'modal.uninstall.confirm': 'Uninstall',
    'modal.bulk.title': 'Disable Safe Bloatware',
    'modal.bulk.pkg': '{count} packages selected',
    'modal.bulk.msg': 'All packages marked as "Safe" (telemetry, ads, and OEM bloatware) will be reversibly disabled.',
    'modal.bulk.confirm': 'Disable {count} Packages',

    // Dropdowns & Prompts & Toasts
    'usb.scanning': 'Scanning for devices...',
    'usb.none': 'No ADB devices detected.',
    'usb.connect': 'Connect',
    'history.empty': 'No TV history yet.',
    'history.connect': 'Connect',
    'prompt.alias': 'Custom name for this TV/Box:',
    'prompt.aliasDefault': 'Living Room TV',
    'toast.aliasSaved': 'Name saved: {name}',
    'toast.enterIp': 'Enter an IP:Port or select a device.',
    'toast.connectFailed': 'Failed to connect via ADB.',
    'toast.connected': 'Connected to {target}',
    'toast.disconnected': 'Device disconnected.',
    'toast.disabled': 'Disabled: {pkg}',
    'toast.disableError': 'Error disabling package.',
    'toast.enabled': 'Re-enabled: {pkg}',
    'toast.enableError': 'Error re-enabling package.',
    'toast.uninstalled': 'Uninstalled: {pkg}',
    'toast.uninstallError': 'Error uninstalling app.',
    'toast.bulkDone': '{success} of {total} packages disabled.',
    'toast.dbSynced': 'CleanYourTV list synced ({sha}).',
    'toast.dbLatest': 'You already have the latest CleanYourTV version.',
    'toast.connectScrcpy': 'Connect a TV/Box first to start Scrcpy.',
    'toast.connectTweaks': 'Connect a TV/Box first to apply tweaks.',
    'toast.turboApplied': 'Turbo Mode ({scale}x) applied successfully!',
    'toast.connectRemote': 'Connect a TV/Box first to use the remote.',
    'console.packagesSummary': '{system} system | {thirdParty} third-party | {disabled} disabled',
  },

  'pt-PT': {
    // Header
    'header.subtitle.disconnected': 'Nenhum dispositivo ligado',
    'header.ip.placeholder': '192.168.1.50:5555',
    'header.btn.connect': 'Ligar',
    'header.btn.disconnect': 'Desligar',
    'header.btn.usb': 'USB / Ativos',
    'header.btn.usb.title': 'Procurar dispositivos USB / ADB',
    'header.usb.title': 'Dispositivos ADB',
    'header.usb.refresh': 'Atualizar',
    'header.btn.history': 'Histórico',
    'header.btn.history.title': 'Histórico de TVs',
    'header.history.title': 'TVs Recentes',
    'header.history.saveAlias': '+ Guardar nome',
    'header.lang.title': 'Idioma',

    // Sidebar
    'nav.system': 'Sistema & Bloatware',
    'nav.thirdparty': 'Apps de Terceiros',
    'nav.mirror': 'Espelhar Ecrã',
    'nav.console': 'Consola ADB & Tweaks',
    'sidebar.connected': 'Ligado',
    'sidebar.reload.title': 'Recarregar pacotes',
    'sidebar.db.fallback': 'Fallback offline (v{version})',
    'sidebar.db.synced': 'CleanYourTV ({sha})',
    'sidebar.brand.unknown': 'Marca desconhecida',
    'sidebar.brand.label': 'Marca: {brand}',

    // Tab 1: Sistema & Bloatware
    'system.title': 'Sistema & Bloatware (Desativação Reversível)',
    'system.subtitle': 'As apps de sistema são desativadas com <code class="text-slate-300">pm disable-user --user 0</code> e podem ser reativadas a qualquer momento.',
    'system.btn.disableSafe': 'Desativar Seguros Detetados',
    'system.btn.disableSafeCount': 'Desativar {count} Seguros',
    'system.filter.recommended': 'Recomendados',
    'system.filter.oem': 'Marca OEM',
    'system.filter.disabled': 'Desativados',
    'system.filter.all': 'Todos Sistema',
    'system.filter.protected': 'Zona Protegida',
    'system.search.placeholder': 'Filtrar pacote ou nome...',
    'system.empty.title': 'Liga uma Android TV ou Box para analisar pacotes',
    'system.empty.subtitle': 'Usa o campo de IP:Porta acima ou liga por cabo USB.',
    'system.empty.filtered': 'Nenhum pacote encontrado neste filtro.',

    // Badges & Package Rows
    'badge.disabled': 'Desativado',
    'badge.safe': 'Seguro',
    'badge.caution': 'Zona Amarela',
    'badge.launcher_guard': 'Launcher Guard',
    'badge.protected': 'Zona Vermelha',
    'badge.system': 'Sistema',
    'layer.protected': 'Zona Vermelha',
    'layer.system': 'Sistema',
    'pkg.btn.protected': 'Protegido',
    'pkg.btn.enable': 'Reativar',
    'pkg.btn.disable': 'Desativar',
    'pkg.desc.protected': 'Pacote crítico de sistema protegido contra desativação.',
    'pkg.desc.setupWizard': 'Assistente de configuração inicial da TV.',
    'pkg.desc.system': 'Pacote de sistema detetado no dispositivo.',
    'pkg.warn.setupWizard': 'Só deve ser desativado após a configuração inicial da TV estar concluída.',

    // Tab 2: Apps de Terceiros
    'thirdparty.title': 'Apps de Terceiros',
    'thirdparty.subtitle': 'Aplicações instaladas pelo utilizador (<code class="text-slate-300">pm list packages -3</code>). A desinstalação é definitiva.',
    'thirdparty.search.placeholder': 'Procurar app...',
    'thirdparty.empty.title': 'Sem apps de terceiros carregadas',
    'thirdparty.empty.subtitle': 'Liga um dispositivo para listar as aplicações instaladas.',
    'thirdparty.empty.filtered': 'Nenhuma aplicação de terceiros encontrada.',
    'thirdparty.row.label': 'App de terceiros (utilizador)',
    'thirdparty.btn.uninstall': 'Desinstalar',

    // Tab 3: Espelhar Ecrã & Comando
    'mirror.title': 'Espelhar Ecrã (Scrcpy) & Comando Virtual',
    'mirror.subtitle': 'Projeta o ecrã da TV no computador e controla a navegação remotamente via ADB.',
    'mirror.scrcpy.title': 'Espelhar Ecrã (Scrcpy)',
    'mirror.scrcpy.subtitle': 'Abre numa janela independente de baixa latência',
    'mirror.scrcpy.maxSize': 'Resolução Máxima',
    'mirror.scrcpy.res1280': '1280px (HD — Mais fluido)',
    'mirror.scrcpy.res1920': '1920px (Full HD)',
    'mirror.scrcpy.resNative': 'Nativa (Sem limite)',
    'mirror.scrcpy.bitrate': 'Bitrate de Vídeo',
    'mirror.scrcpy.br4': '4 Mbps (Wi-Fi estável)',
    'mirror.scrcpy.br8': '8 Mbps (Alta qualidade)',
    'mirror.scrcpy.br2': '2 Mbps (Rede lenta)',
    'mirror.scrcpy.noAudio': 'Desativar áudio (<code class="text-slate-400">--no-audio</code>, recomendado para boxes antigas)',
    'mirror.scrcpy.start': 'Espelhar Ecrã',
    'mirror.remote.title': 'Comando Virtual TV',
    'mirror.remote.subtitle': 'Também podes usar as setas e Enter do teclado',
    'mirror.remote.mute.title': 'Silenciar (164)',
    'mirror.remote.power.title': 'Ligar / Desligar (26)',
    'mirror.remote.up.title': 'Cima (19)',
    'mirror.remote.left.title': 'Esquerda (21)',
    'mirror.remote.ok.title': 'OK / Centro (23)',
    'mirror.remote.right.title': 'Direita (22)',
    'mirror.remote.down.title': 'Baixo (20)',
    'mirror.remote.back': 'Voltar',
    'mirror.remote.home': 'Início',
    'mirror.remote.menu': 'Menu',
    'mirror.remote.volDown': 'Vol -',
    'mirror.remote.playPause': 'Reproduzir/Pausa',
    'mirror.remote.volUp': 'Vol +',

    // Tab 4: Consola ADB & Tweaks
    'console.turbo.title': 'Tweaks de Fluidez (Modo Turbo)',
    'console.turbo.subtitle': 'Reduz animações e desativa anúncios personalizados',
    'console.turbo.scale05': 'Escala 0.5x (Recomendado — Rápido e suave)',
    'console.turbo.scale0': 'Escala 0x (Sem animações)',
    'console.turbo.scale1': 'Escala 1.0x (Predefinição de fábrica)',
    'console.turbo.apply': 'Aplicar Tweaks',
    'console.db.title': 'Base de Dados CleanYourTV',
    'console.db.repo': 'Repositório Gathin23/cleanyourtv',
    'console.db.lastCommit': 'Último commit: {sha} — {message}',
    'console.db.checkUpdates': 'Verificar Atualizações',
    'console.log.title': 'Consola ADB em Tempo Real',
    'console.log.clear': 'Limpar',
    'console.log.ready': 'Consola pronta. Os comandos ADB executados aparecerão aqui.',
    'console.log.cleared': 'Consola limpa.',
    'console.badge.ok': 'OK',
    'console.badge.err': 'ERRO',

    // Modal
    'modal.title.default': 'Confirmar Ação',
    'modal.cancel': 'Cancelar',
    'modal.confirm': 'Confirmar',
    'modal.launcher.title': 'Aviso de Launcher',
    'modal.caution.title': 'Aviso de Funcionalidade (Zona Amarela)',
    'modal.caution.defaultMsg': 'Este pacote afeta funcionalidades importantes da TV. Tens a certeza que o queres desativar?',
    'modal.caution.confirm': 'Desativar Mesmo Assim',
    'modal.uninstall.title': 'Desinstalar App de Terceiros',
    'modal.uninstall.msg': 'Esta ação remove completamente a aplicação do dispositivo (irreversível sem voltar a instalar o APK). Continuar?',
    'modal.uninstall.confirm': 'Desinstalar',
    'modal.bulk.title': 'Desativar Bloatware Seguro',
    'modal.bulk.pkg': '{count} pacotes selecionados',
    'modal.bulk.msg': 'Todos os pacotes marcados como "Seguro" (telemetria, anúncios e bloatware OEM) serão desativados de forma reversível.',
    'modal.bulk.confirm': 'Desativar {count} Pacotes',

    // Dropdowns & Prompts & Toasts
    'usb.scanning': 'A procurar dispositivos...',
    'usb.none': 'Nenhum dispositivo ADB detetado.',
    'usb.connect': 'Ligar',
    'history.empty': 'Sem histórico de TVs ainda.',
    'history.connect': 'Ligar',
    'prompt.alias': 'Nome personalizado para esta TV/Box:',
    'prompt.aliasDefault': 'TV da Sala',
    'toast.aliasSaved': 'Nome guardado: {name}',
    'toast.enterIp': 'Introduz um IP:Porta ou seleciona um dispositivo.',
    'toast.connectFailed': 'Falha ao ligar via ADB.',
    'toast.connected': 'Ligado a {target}',
    'toast.disconnected': 'Dispositivo desligado.',
    'toast.disabled': 'Desativado: {pkg}',
    'toast.disableError': 'Erro ao desativar pacote.',
    'toast.enabled': 'Reativado: {pkg}',
    'toast.enableError': 'Erro ao reativar pacote.',
    'toast.uninstalled': 'Desinstalado: {pkg}',
    'toast.uninstallError': 'Erro ao desinstalar app.',
    'toast.bulkDone': '{success} de {total} pacotes desativados.',
    'toast.dbSynced': 'Lista CleanYourTV sincronizada ({sha}).',
    'toast.dbLatest': 'Já tens a versão mais recente do CleanYourTV.',
    'toast.connectScrcpy': 'Liga primeiro uma TV/Box para iniciar o Scrcpy.',
    'toast.connectTweaks': 'Liga primeiro uma TV/Box para aplicar os tweaks.',
    'toast.turboApplied': 'Modo Turbo ({scale}x) aplicado com sucesso!',
    'toast.connectRemote': 'Liga primeiro uma TV/Box para usar o comando.',
    'console.packagesSummary': '{system} sistema | {thirdParty} terceiros | {disabled} desativados',
  },
};

export const fallbackPkgEn = {
  'com.google.android.tvrecommendations': {
    description: 'Removes sponsored recommendation rows and ads from the home screen.',
  },
  'com.google.android.feedback': {
    description: 'Feedback and diagnostics reporting service sent to Google.',
  },
  'com.google.android.tv.bugreportsender': {
    description: 'Automatic crash report sender from the TV to external servers.',
  },
  'com.android.tv.feedbackconsent': {
    description: 'Telemetry collection consent service.',
  },
  'com.android.settings.intelligence': {
    description: 'Smart suggestions in system settings.',
  },
  'com.android.printspooler': {
    description: 'Background printing service (unnecessary on TVs/Boxes).',
  },
  'com.google.android.play.games': {
    description: 'Google Play gaming service.',
  },
  'com.google.android.videos': {
    description: 'Google movie rental app.',
  },
  'com.google.android.apps.mediashell': {
    description: 'Built-in Chromecast receiver.',
    warning: 'Disabling this package prevents casting content to the TV via Chromecast.',
  },
  'com.google.android.katniss': {
    description: 'Google voice assistant and search for Android TV.',
    warning: 'Disabling this package disables the microphone button and voice search on the remote.',
  },
  'com.google.android.tvlauncher': {
    description: 'Classic Android TV home screen.',
    warning: 'Requires an alternative launcher installed and active (e.g. Projectivy Launcher).',
  },
  'com.google.android.apps.tv.launcherx': {
    description: 'Google TV home screen.',
    warning: 'Requires an alternative launcher installed and active (e.g. Projectivy Launcher).',
  },
  'com.miui.tv.analytics': {
    description: 'Xiaomi statistics and telemetry collection.',
  },
  'com.xiaomi.statistic': {
    description: 'Xiaomi usage metrics service.',
  },
  'com.mitv.tvhome.mitvplus': {
    description: 'Pre-installed Xiaomi TV+ promotional channels.',
  },
  'com.mitv.tvhome.michannel': {
    description: 'Xiaomi promotional channels app.',
  },
  'com.mitv.tvhome.atv': {
    description: 'Xiaomi alternative PatchWall interface.',
  },
  'com.tcl.bi': {
    description: 'TCL telemetry and usage analytics collection.',
  },
  'com.tcl.partnercustomizer': {
    description: 'TCL promotional customisation and partner suggestions.',
  },
  'com.tcl.appcenter': {
    description: 'Redundant TCL app store.',
  },
  'com.tcl.guard': {
    description: 'TCL background cleaner/optimisation utility.',
  },
  'tv.samba.ssm': {
    description: 'Automatic Content Recognition (tracks what you watch on TV).',
  },
  'com.sony.dtv.recommendationservice': {
    description: 'Sony recommendation service.',
  },
  'com.sony.dtv.braviasyncservice': {
    description: 'Sony HDMI-CEC synchronisation service.',
    warning: 'May affect HDMI-CEC control between the Sony TV and soundbars/boxes.',
  },
  'org.droidtv.nettvregistration': {
    description: 'Philips TV promotional registration service.',
  },
  'org.droidtv.demome': {
    description: 'Retail demo mode on Philips TVs.',
  },
  'com.hisense.tv.ad': {
    description: 'Hisense advertising service.',
  },
  'com.hisense.service.analytics': {
    description: 'Hisense metrics and telemetry collection.',
  },
};

const STORAGE_KEY = 'droidtv_lang';

let currentLang = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'pt-PT' || saved === 'en' ? saved : 'en';
  } catch {
    return 'en';
  }
})();

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang === 'pt-PT' ? 'pt-PT' : 'en';
  try {
    localStorage.setItem(STORAGE_KEY, currentLang);
  } catch {
    // ignore storage errors
  }
  document.documentElement.lang = currentLang;
  applyTranslations();
}

export function t(key, params = {}) {
  const dict = translations[currentLang] || translations.en;
  let str = dict[key] ?? translations.en[key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

export function getLocalizedPkgMeta(pkg, meta) {
  if (currentLang === 'en' && fallbackPkgEn[pkg]) {
    return {
      description: fallbackPkgEn[pkg].description || meta?.description,
      warning: fallbackPkgEn[pkg].warning || meta?.warning,
    };
  }
  return {
    description: meta?.description,
    warning: meta?.warning,
  };
}

export function applyTranslations() {
  document.documentElement.lang = currentLang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.setAttribute('title', t(el.dataset.i18nTitle));
  });

  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const isActive = btn.dataset.langBtn === currentLang;
    btn.classList.toggle('bg-blue-600', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('text-slate-400', !isActive);
    btn.classList.toggle('hover:text-slate-200', !isActive);
  });
}
