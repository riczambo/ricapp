(() => {
  'use strict';

  const STORAGE_KEY = 'ricapp_catalog_v1';
  const THEME_KEY = 'ricapp_theme';
  const LIVE_CARDS_KEY = 'ricapp_live_cards';

  const CATEGORY_LABELS = {
    'github-pages': 'GitHub Pages',
    webapp: 'Web App',
    script: 'Script & CLI',
    program: 'Programma',
  };

  const STATUS_LABELS = {
    live: 'Live',
    wip: 'In sviluppo',
    local: 'Locale',
    archived: 'Archivio',
  };

  const DEFAULT_CATALOG = {
    owner: 'Riccardo',
    title: 'RICAPP',
    subtitle: 'Il recap personale di tutte le app, gli script e i progetti che costruisco.',
    projects: [
      {
        id: 'kibo',
        name: 'Kibo',
        category: 'github-pages',
        status: 'live',
        pinned: true,
        icon: '🐾',
        accent: '#8b5cf6',
        description: 'Kibo — Il tuo esserino da curare. Mini gioco interattivo stile Tamagotchi direttamente sul web.',
        url: 'https://riczambo.github.io/kibo/',
        repoUrl: 'https://github.com/riczambo/kibo',
        command: '',
        tags: ['JavaScript', 'Game', 'GitHub Pages'],
        previewImage: '',
        createdAt: '2026-11-24',
        notes: 'Ospitato su GitHub Pages con anteprima live interattiva.',
      },
      {
        id: 'cruisesprice',
        name: 'Controlla Prezzi Crociere',
        category: 'github-pages',
        status: 'live',
        pinned: true,
        icon: '⚓',
        accent: '#0ea5e9',
        description: 'Monitoraggio giornaliero automatico dei prezzi Costa e MSC Crociere con storico e dashboard su GitHub Pages.',
        url: 'https://riczambo.github.io/cruisesprice/',
        repoUrl: 'https://github.com/riczambo/cruisesprice',
        command: '',
        tags: ['Python', 'GitHub Actions', 'Dashboard', 'GitHub Pages'],
        previewImage: '',
        createdAt: '2026-11-30',
        notes: 'Raccolta prezzi automatica giornaliera via GitHub Actions e grafico andamento su GitHub Pages.',
      },
      {
        id: 'focus-timer-demo',
        name: 'Focus Timer (Demo Live)',
        category: 'webapp',
        status: 'live',
        pinned: false,
        icon: '⏱️',
        accent: '#6366f1',
        description: "Mini web app dimostrativa inclusa in RICAPP: clicca 'Anteprima' per provare subito il viewer Desktop, Tablet e Mobile.",
        url: './examples/focus-timer.html',
        repoUrl: '',
        command: '',
        tags: ['Demo Live', 'Timer'],
        previewImage: '',
        createdAt: '2026-12-01',
        notes: 'Puoi modificare o eliminare le card di esempio in qualsiasi momento.',
      },
      {
        id: 'color-palette-demo',
        name: 'Palette & Contrast Lab',
        category: 'webapp',
        status: 'live',
        pinned: false,
        icon: '🎨',
        accent: '#06b6d4',
        description: 'Generatore rapido di palette colori e verifica contrasto. Esempio di web utility pronta da collegare.',
        url: './examples/palette-lab.html',
        repoUrl: '',
        command: '',
        tags: ['Design', 'Web Utility', 'CSS'],
        previewImage: '',
        createdAt: '2026-11-24',
        notes: 'Puoi modificare o eliminare le card di esempio in qualsiasi momento.',
      },
      {
        id: 'demo-python-script',
        name: 'Organizza File Automatico',
        category: 'script',
        status: 'local',
        pinned: false,
        icon: '🐍',
        accent: '#10b981',
        description: 'Esempio di script Python locale per ordinare automaticamente download, PDF e screenshot per data e tipologia.',
        url: '',
        repoUrl: '',
        command: 'python organize_downloads.py --watch',
        tags: ['Python', 'Automazione', 'CLI'],
        previewImage: '',
        createdAt: '2026-11-12',
        notes: 'Gli script locali non hanno un URL pubblico: RICAPP mostra comando da copiare, note e stato.',
      },
      {
        id: 'demo-desktop-tool',
        name: 'Quick Rename Utility',
        category: 'program',
        status: 'wip',
        pinned: false,
        icon: '🛠️',
        accent: '#f59e0b',
        description: 'Esempio di programma o tool locale in sviluppo per rinominare file in blocco con regole regex.',
        url: '',
        repoUrl: '',
        command: 'cd Z:\\Progetti\\quick-rename && npm start',
        tags: ['Desktop', 'Utility', 'In sviluppo'],
        previewImage: '',
        createdAt: '2026-10-28',
        notes: "Aggiungi i tuoi progetti reali con '+ Aggiungi' e poi esporta projects.json per salvarli su GitHub.",
      },
    ],
  };

  let state = {
    catalog: structuredClone(DEFAULT_CATALOG),
    filter: 'all',
    search: '',
    liveCards: true,
    previewProjectId: null,
  };

  // DOM refs
  const els = {
    statsRow: document.getElementById('statsRow'),
    heroSubtitle: document.getElementById('heroSubtitle'),
    searchInput: document.getElementById('searchInput'),
    filterPills: document.getElementById('filterPills'),
    pinnedSection: document.getElementById('pinnedSection'),
    pinnedGrid: document.getElementById('pinnedGrid'),
    pinnedCount: document.getElementById('pinnedCount'),
    allSectionTitle: document.getElementById('allSectionTitle'),
    allCount: document.getElementById('allCount'),
    projectsGrid: document.getElementById('projectsGrid'),
    emptyState: document.getElementById('emptyState'),
    toggleLiveCardsBtn: document.getElementById('toggleLiveCardsBtn'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeIcon: document.getElementById('themeIcon'),
    dataMenuBtn: document.getElementById('dataMenuBtn'),
    dataMenu: document.getElementById('dataMenu'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    importJsonBtn: document.getElementById('importJsonBtn'),
    importFileInput: document.getElementById('importFileInput'),
    resetDefaultBtn: document.getElementById('resetDefaultBtn'),
    addProjectBtn: document.getElementById('addProjectBtn'),
    emptyAddBtn: document.getElementById('emptyAddBtn'),
    brandReset: document.getElementById('brandReset'),
    // Preview modal
    previewModal: document.getElementById('previewModal'),
    previewIcon: document.getElementById('previewIcon'),
    previewTitle: document.getElementById('previewTitle'),
    previewUrlLabel: document.getElementById('previewUrlLabel'),
    viewportSwitch: document.getElementById('viewportSwitch'),
    reloadPreviewBtn: document.getElementById('reloadPreviewBtn'),
    openExternalBtn: document.getElementById('openExternalBtn'),
    closePreviewBtn: document.getElementById('closePreviewBtn'),
    iframeStage: document.getElementById('iframeStage'),
    iframeShell: document.getElementById('iframeShell'),
    previewFrame: document.getElementById('previewFrame'),
    commandStage: document.getElementById('commandStage'),
    detailBadges: document.getElementById('detailBadges'),
    detailDesc: document.getElementById('detailDesc'),
    cmdBlock: document.getElementById('cmdBlock'),
    detailCommand: document.getElementById('detailCommand'),
    copyCmdBtn: document.getElementById('copyCmdBtn'),
    notesBlock: document.getElementById('notesBlock'),
    detailNotes: document.getElementById('detailNotes'),
    detailLinks: document.getElementById('detailLinks'),
    // Form modal
    formModal: document.getElementById('formModal'),
    formModalTitle: document.getElementById('formModalTitle'),
    projectForm: document.getElementById('projectForm'),
    closeFormBtn: document.getElementById('closeFormBtn'),
    cancelFormBtn: document.getElementById('cancelFormBtn'),
    deleteProjectBtn: document.getElementById('deleteProjectBtn'),
    fieldId: document.getElementById('fieldId'),
    fieldName: document.getElementById('fieldName'),
    fieldCategory: document.getElementById('fieldCategory'),
    fieldIcon: document.getElementById('fieldIcon'),
    fieldAccent: document.getElementById('fieldAccent'),
    fieldStatus: document.getElementById('fieldStatus'),
    fieldDescription: document.getElementById('fieldDescription'),
    fieldUrl: document.getElementById('fieldUrl'),
    fieldRepoUrl: document.getElementById('fieldRepoUrl'),
    fieldCommand: document.getElementById('fieldCommand'),
    fieldTags: document.getElementById('fieldTags'),
    fieldPreviewImage: document.getElementById('fieldPreviewImage'),
    fieldNotes: document.getElementById('fieldNotes'),
    fieldPinned: document.getElementById('fieldPinned'),
    toast: document.getElementById('toast'),
  };

  function safeUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('./') || trimmed.startsWith('../') || trimmed.startsWith('/')) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
    } catch {
      return '';
    }
    return '';
  }

  function isGitHubDomainUrl(url) {
    if (!url) return false;
    try {
      const parsed = new URL(url, window.location.href);
      return parsed.hostname === 'github.com' || parsed.hostname === 'www.github.com';
    } catch {
      return false;
    }
  }

  function getGitHubOgImage(repoUrl) {
    if (!repoUrl) return '';
    try {
      const parsed = new URL(repoUrl);
      if (parsed.hostname !== 'github.com' && parsed.hostname !== 'www.github.com') return '';
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2) {
        return `https://opengraph.githubassets.com/1/${encodeURIComponent(parts[0])}/${encodeURIComponent(parts[1])}`;
      }
    } catch {
      return '';
    }
    return '';
  }

  function canEmbedLive(url) {
    const clean = safeUrl(url);
    if (!clean) return false;
    return !isGitHubDomainUrl(clean);
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2600);
  }

  async function copyText(text, successMsg = 'Copiato negli appunti!') {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      showToast('Impossibile copiare automaticamente');
    }
  }

  function saveCatalog() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.catalog));
    } catch {
      // Ignore storage quota issues
    }
  }

  async function fetchBaseCatalog() {
    try {
      const res = await fetch('./projects.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP error');
      const data = await res.json();
      if (data && Array.isArray(data.projects)) return data;
    } catch {
      // Fallback when opened via file://
    }
    return structuredClone(DEFAULT_CATALOG);
  }

  async function initCatalog() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.projects)) {
          state.catalog = parsed;
          return;
        }
      } catch {
        // Fall through to projects.json
      }
    }
    state.catalog = await fetchBaseCatalog();
  }

  function initTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
    applyTheme(savedTheme);
    const savedLive = localStorage.getItem(LIVE_CARDS_KEY);
    state.liveCards = savedLive === null ? true : savedLive === 'true';
    updateLiveCardsBtn();
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    els.themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    localStorage.setItem(THEME_KEY, theme);
  }

  function updateLiveCardsBtn() {
    els.toggleLiveCardsBtn.setAttribute('aria-pressed', String(state.liveCards));
  }

  function getFilteredProjects() {
    const q = state.search.trim().toLowerCase();
    return state.catalog.projects.filter((p) => {
      if (state.filter === 'pinned' && !p.pinned) return false;
      if (state.filter !== 'all' && state.filter !== 'pinned' && p.category !== state.filter) return false;
      if (!q) return true;
      const haystack = [
        p.name,
        p.description,
        p.command,
        p.url,
        p.notes,
        CATEGORY_LABELS[p.category] || p.category,
        ...(Array.isArray(p.tags) ? p.tags : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderStats() {
    const all = state.catalog.projects;
    const webCount = all.filter((p) => Boolean(safeUrl(p.url))).length;
    const localCount = all.filter((p) => p.category === 'script' || p.category === 'program').length;
    const favCount = all.filter((p) => p.pinned).length;

    els.statsRow.replaceChildren();
    const items = [
      { value: all.length, label: 'Progetti' },
      { value: webCount, label: 'Link Live' },
      { value: localCount, label: 'Script & Tool' },
      { value: favCount, label: 'Preferiti' },
    ];
    for (const item of items) {
      const chip = document.createElement('div');
      chip.className = 'stat-chip';
      const val = document.createElement('span');
      val.className = 'stat-value';
      val.textContent = String(item.value);
      const lbl = document.createElement('span');
      lbl.className = 'stat-label';
      lbl.textContent = item.label;
      chip.append(val, lbl);
      els.statsRow.appendChild(chip);
    }
  }

  function createProjectCard(project) {
    const card = document.createElement('article');
    card.className = 'card';
    card.style.setProperty('--card-accent', project.accent || '#6366f1');

    // Preview box
    const preview = document.createElement('div');
    preview.className = 'card-preview';
    preview.addEventListener('click', (e) => {
      if (e.target.closest('.card-pin-btn')) return;
      openPreview(project.id);
    });

    const backdrop = document.createElement('div');
    backdrop.className = 'card-preview-backdrop';
    const emoji = document.createElement('span');
    emoji.className = 'card-preview-emoji';
    emoji.textContent = project.icon || '⚡';
    backdrop.appendChild(emoji);

    if (project.command) {
      const cmdPreview = document.createElement('code');
      cmdPreview.className = 'card-preview-cmd';
      cmdPreview.textContent = project.command;
      backdrop.appendChild(cmdPreview);
    }
    preview.appendChild(backdrop);

    const imgUrl = safeUrl(project.previewImage) || (!canEmbedLive(project.url) ? getGitHubOgImage(project.repoUrl || project.url) : '');
    if (imgUrl) {
      const img = document.createElement('img');
      img.className = 'card-preview-img';
      img.src = imgUrl;
      img.alt = `Anteprima ${project.name}`;
      img.loading = 'lazy';
      img.onerror = () => img.remove();
      preview.appendChild(img);
    } else if (state.liveCards && canEmbedLive(project.url)) {
      const miniFrame = document.createElement('iframe');
      miniFrame.className = 'card-mini-frame';
      miniFrame.src = safeUrl(project.url);
      miniFrame.title = `Mini anteprima ${project.name}`;
      miniFrame.loading = 'lazy';
      miniFrame.tabIndex = -1;
      miniFrame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
      miniFrame.addEventListener('load', () => miniFrame.classList.add('loaded'));
      preview.appendChild(miniFrame);
    }

    const statusPill = document.createElement('span');
    statusPill.className = `card-status-pill status-${project.status || 'live'}`;
    const dot = document.createElement('span');
    dot.className = 'status-dot';
    const statusText = document.createElement('span');
    statusText.textContent = STATUS_LABELS[project.status] || 'Live';
    statusPill.append(dot, statusText);
    preview.appendChild(statusPill);

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = `card-pin-btn ${project.pinned ? 'pinned' : ''}`;
    pinBtn.title = project.pinned ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti';
    pinBtn.textContent = project.pinned ? '★' : '☆';
    pinBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePin(project.id);
    });
    preview.appendChild(pinBtn);

    const overlay = document.createElement('span');
    overlay.className = 'card-preview-overlay';
    overlay.textContent = canEmbedLive(project.url) ? 'Anteprima live' : 'Dettagli';
    preview.appendChild(overlay);

    // Body
    const body = document.createElement('div');
    body.className = 'card-body';

    const head = document.createElement('div');
    head.className = 'card-head';

    const titleGroup = document.createElement('div');
    titleGroup.className = 'card-title-group';
    const iconSpan = document.createElement('span');
    iconSpan.className = 'card-icon';
    iconSpan.textContent = project.icon || '⚡';
    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = project.name;
    title.title = project.name;
    titleGroup.append(iconSpan, title);

    const catBadge = document.createElement('span');
    catBadge.className = 'cat-badge';
    catBadge.textContent = CATEGORY_LABELS[project.category] || 'Progetto';

    head.append(titleGroup, catBadge);

    const desc = document.createElement('p');
    desc.className = 'card-desc';
    desc.textContent = project.description || '';

    const tagsWrap = document.createElement('div');
    tagsWrap.className = 'card-tags';
    (project.tags || []).slice(0, 4).forEach((t) => {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = t;
      tagsWrap.appendChild(tag);
    });

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const previewBtn = document.createElement('button');
    previewBtn.type = 'button';
    previewBtn.className = 'btn btn-primary btn-sm btn-preview';
    previewBtn.textContent = canEmbedLive(project.url) ? 'Anteprima' : 'Apri scheda';
    previewBtn.addEventListener('click', () => openPreview(project.id));
    actions.appendChild(previewBtn);

    const cleanUrl = safeUrl(project.url);
    const cleanRepo = safeUrl(project.repoUrl);
    if (cleanUrl) {
      const openLink = document.createElement('a');
      openLink.className = 'btn btn-ghost btn-sm';
      openLink.href = cleanUrl;
      openLink.target = '_blank';
      openLink.rel = 'noopener noreferrer';
      openLink.textContent = 'Apri ↗';
      actions.appendChild(openLink);
    } else if (project.command) {
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-ghost btn-sm';
      copyBtn.textContent = 'Copia cmd';
      copyBtn.addEventListener('click', () => copyText(project.command, 'Comando copiato!'));
      actions.appendChild(copyBtn);
    } else if (cleanRepo) {
      const repoLink = document.createElement('a');
      repoLink.className = 'btn btn-ghost btn-sm';
      repoLink.href = cleanRepo;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      repoLink.textContent = 'Repo ↗';
      actions.appendChild(repoLink);
    }

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost btn-sm';
    editBtn.title = 'Modifica progetto';
    editBtn.textContent = '✎';
    editBtn.addEventListener('click', () => openFormModal(project.id));
    actions.appendChild(editBtn);

    body.append(head, desc, tagsWrap, actions);
    card.append(preview, body);
    return card;
  }

  function render() {
    if (state.catalog.subtitle) {
      els.heroSubtitle.textContent = state.catalog.subtitle;
    }
    renderStats();

    const filtered = getFilteredProjects();
    const showPinnedSplit = state.filter === 'all' && !state.search.trim();
    const pinnedItems = showPinnedSplit ? filtered.filter((p) => p.pinned) : [];
    const mainItems = showPinnedSplit ? filtered.filter((p) => !p.pinned) : filtered;

    els.pinnedGrid.replaceChildren();
    if (pinnedItems.length > 0) {
      els.pinnedSection.hidden = false;
      els.pinnedCount.textContent = String(pinnedItems.length);
      pinnedItems.forEach((p) => els.pinnedGrid.appendChild(createProjectCard(p)));
    } else {
      els.pinnedSection.hidden = true;
    }

    els.projectsGrid.replaceChildren();
    if (showPinnedSplit && pinnedItems.length > 0) {
      els.allSectionTitle.textContent = 'Altri progetti';
    } else if (state.filter !== 'all') {
      els.allSectionTitle.textContent = state.filter === 'pinned' ? 'Preferiti' : (CATEGORY_LABELS[state.filter] || 'Progetti');
    } else {
      els.allSectionTitle.textContent = 'Tutti i progetti';
    }

    els.allCount.textContent = String(mainItems.length);
    mainItems.forEach((p) => els.projectsGrid.appendChild(createProjectCard(p)));

    const nothingToShow = filtered.length === 0;
    els.emptyState.hidden = !nothingToShow;
  }

  function togglePin(id) {
    const proj = state.catalog.projects.find((p) => p.id === id);
    if (!proj) return;
    proj.pinned = !proj.pinned;
    saveCatalog();
    render();
    showToast(proj.pinned ? `${proj.name} aggiunto ai preferiti` : `${proj.name} rimosso dai preferiti`);
  }

  function openPreview(id) {
    const proj = state.catalog.projects.find((p) => p.id === id);
    if (!proj) return;
    state.previewProjectId = id;

    els.previewIcon.textContent = proj.icon || '⚡';
    els.previewTitle.textContent = proj.name;

    const cleanUrl = safeUrl(proj.url);
    const cleanRepo = safeUrl(proj.repoUrl);
    const embeddable = canEmbedLive(cleanUrl);

    els.previewUrlLabel.textContent = cleanUrl || cleanRepo || (proj.command ? 'Script / Tool locale' : CATEGORY_LABELS[proj.category] || '');

    const extTarget = cleanUrl || cleanRepo;
    if (extTarget) {
      els.openExternalBtn.href = extTarget;
      els.openExternalBtn.hidden = false;
    } else {
      els.openExternalBtn.hidden = true;
    }

    if (embeddable) {
      els.iframeStage.hidden = false;
      els.commandStage.hidden = true;
      els.viewportSwitch.hidden = false;
      els.reloadPreviewBtn.hidden = false;
      setViewport('desktop');
      els.previewFrame.src = cleanUrl;
    } else {
      els.iframeStage.hidden = true;
      els.commandStage.hidden = false;
      els.viewportSwitch.hidden = true;
      els.reloadPreviewBtn.hidden = true;
      els.previewFrame.src = 'about:blank';

      els.detailBadges.replaceChildren();
      const cat = document.createElement('span');
      cat.className = 'cat-badge';
      cat.textContent = CATEGORY_LABELS[proj.category] || 'Progetto';
      const st = document.createElement('span');
      st.className = 'cat-badge';
      st.textContent = STATUS_LABELS[proj.status] || 'Live';
      els.detailBadges.append(cat, st);
      (proj.tags || []).forEach((t) => {
        const tg = document.createElement('span');
        tg.className = 'tag';
        tg.textContent = t;
        els.detailBadges.appendChild(tg);
      });

      els.detailDesc.textContent = proj.description || '';

      if (proj.command) {
        els.cmdBlock.hidden = false;
        els.detailCommand.textContent = proj.command;
      } else {
        els.cmdBlock.hidden = true;
      }

      if (proj.notes) {
        els.notesBlock.hidden = false;
        els.detailNotes.textContent = proj.notes;
      } else {
        els.notesBlock.hidden = true;
      }

      els.detailLinks.replaceChildren();
      if (cleanUrl) {
        const a = document.createElement('a');
        a.className = 'btn btn-primary btn-sm';
        a.href = cleanUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = 'Apri link esterno ↗';
        els.detailLinks.appendChild(a);
      }
      if (cleanRepo) {
        const r = document.createElement('a');
        r.className = 'btn btn-ghost btn-sm';
        r.href = cleanRepo;
        r.target = '_blank';
        r.rel = 'noopener noreferrer';
        r.textContent = 'Vedi repository GitHub ↗';
        els.detailLinks.appendChild(r);
      }
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-ghost btn-sm';
      editBtn.textContent = 'Modifica progetto';
      editBtn.addEventListener('click', () => {
        closePreview();
        openFormModal(proj.id);
      });
      els.detailLinks.appendChild(editBtn);
    }

    els.previewModal.hidden = false;
    els.previewModal.setAttribute('aria-hidden', 'false');
  }

  function closePreview() {
    els.previewModal.hidden = true;
    els.previewModal.setAttribute('aria-hidden', 'true');
    els.previewFrame.src = 'about:blank';
    state.previewProjectId = null;
  }

  function setViewport(vp) {
    els.iframeShell.className = `iframe-shell vp-${vp}`;
    els.viewportSwitch.querySelectorAll('.vp-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.vp === vp);
    });
  }

  function openFormModal(editId = null) {
    const proj = editId ? state.catalog.projects.find((p) => p.id === editId) : null;
    els.formModalTitle.textContent = proj ? 'Modifica progetto' : 'Nuovo progetto';
    els.fieldId.value = proj ? proj.id : '';
    els.fieldName.value = proj ? proj.name : '';
    els.fieldCategory.value = proj ? proj.category : 'github-pages';
    els.fieldIcon.value = proj ? (proj.icon || '🚀') : '🚀';
    els.fieldAccent.value = proj ? (proj.accent || '#6366f1') : '#6366f1';
    els.fieldStatus.value = proj ? (proj.status || 'live') : 'live';
    els.fieldDescription.value = proj ? (proj.description || '') : '';
    els.fieldUrl.value = proj ? (proj.url || '') : '';
    els.fieldRepoUrl.value = proj ? (proj.repoUrl || '') : '';
    els.fieldCommand.value = proj ? (proj.command || '') : '';
    els.fieldTags.value = proj && Array.isArray(proj.tags) ? proj.tags.join(', ') : '';
    els.fieldPreviewImage.value = proj ? (proj.previewImage || '') : '';
    els.fieldNotes.value = proj ? (proj.notes || '') : '';
    els.fieldPinned.checked = proj ? Boolean(proj.pinned) : false;
    els.deleteProjectBtn.hidden = !proj;

    els.formModal.hidden = false;
    els.formModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => els.fieldName.focus(), 40);
  }

  function closeFormModal() {
    els.formModal.hidden = true;
    els.formModal.setAttribute('aria-hidden', 'true');
  }

  function slugify(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'progetto';
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const existingId = els.fieldId.value.trim();
    const name = els.fieldName.value.trim();
    if (!name) return;

    const tags = els.fieldTags.value
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      id: existingId || `${slugify(name)}-${Date.now().toString(36)}`,
      name,
      category: els.fieldCategory.value,
      status: els.fieldStatus.value,
      pinned: els.fieldPinned.checked,
      icon: els.fieldIcon.value.trim() || '⚡',
      accent: els.fieldAccent.value || '#6366f1',
      description: els.fieldDescription.value.trim(),
      url: els.fieldUrl.value.trim(),
      repoUrl: els.fieldRepoUrl.value.trim(),
      command: els.fieldCommand.value.trim(),
      tags,
      previewImage: els.fieldPreviewImage.value.trim(),
      notes: els.fieldNotes.value.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };

    if (existingId) {
      const idx = state.catalog.projects.findIndex((p) => p.id === existingId);
      if (idx !== -1) {
        payload.createdAt = state.catalog.projects[idx].createdAt || payload.createdAt;
        state.catalog.projects[idx] = payload;
      }
      showToast(`"${name}" aggiornato`);
    } else {
      state.catalog.projects.unshift(payload);
      showToast(`"${name}" aggiunto a RICAPP`);
    }

    saveCatalog();
    closeFormModal();
    render();
  }

  function handleDeleteProject() {
    const id = els.fieldId.value.trim();
    if (!id) return;
    const proj = state.catalog.projects.find((p) => p.id === id);
    if (!proj) return;
    state.catalog.projects = state.catalog.projects.filter((p) => p.id !== id);
    saveCatalog();
    closeFormModal();
    render();
    showToast(`"${proj.name}" rimosso`);
  }

  function exportCatalog() {
    const json = JSON.stringify(state.catalog, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'projects.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('File projects.json esportato!');
  }

  function handleImportFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || !Array.isArray(data.projects)) {
          throw new Error('Formato non valido');
        }
        state.catalog = data;
        saveCatalog();
        render();
        showToast(`Importati ${data.projects.length} progetti`);
      } catch {
        showToast('Errore: JSON non valido');
      } finally {
        els.importFileInput.value = '';
      }
    };
    reader.readAsText(file);
  }

  async function resetToDefault() {
    localStorage.removeItem(STORAGE_KEY);
    state.catalog = await fetchBaseCatalog();
    render();
    showToast('Catalogo iniziale ripristinato');
  }

  function bindEvents() {
    els.searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      render();
    });

    els.filterPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.pill');
      if (!btn) return;
      state.filter = btn.dataset.filter;
      els.filterPills.querySelectorAll('.pill').forEach((p) => p.classList.toggle('active', p === btn));
      render();
    });

    els.brandReset.addEventListener('click', (e) => {
      e.preventDefault();
      state.filter = 'all';
      state.search = '';
      els.searchInput.value = '';
      els.filterPills.querySelectorAll('.pill').forEach((p) => p.classList.toggle('active', p.dataset.filter === 'all'));
      render();
    });

    els.toggleLiveCardsBtn.addEventListener('click', () => {
      state.liveCards = !state.liveCards;
      localStorage.setItem(LIVE_CARDS_KEY, String(state.liveCards));
      updateLiveCardsBtn();
      render();
      showToast(state.liveCards ? 'Anteprime live nelle card attivate' : 'Anteprime live nelle card disattivate');
    });

    els.themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    els.dataMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = els.dataMenu.hidden;
      els.dataMenu.hidden = !willOpen;
      els.dataMenuBtn.setAttribute('aria-expanded', String(willOpen));
    });

    document.addEventListener('click', (e) => {
      if (!els.dataMenu.hidden && !e.target.closest('.dropdown-wrap')) {
        els.dataMenu.hidden = true;
        els.dataMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    els.exportJsonBtn.addEventListener('click', () => {
      els.dataMenu.hidden = true;
      exportCatalog();
    });

    els.importJsonBtn.addEventListener('click', () => {
      els.dataMenu.hidden = true;
      els.importFileInput.click();
    });

    els.importFileInput.addEventListener('change', handleImportFile);

    els.resetDefaultBtn.addEventListener('click', () => {
      els.dataMenu.hidden = true;
      resetToDefault();
    });

    els.addProjectBtn.addEventListener('click', () => openFormModal());
    els.emptyAddBtn.addEventListener('click', () => openFormModal());
    els.closeFormBtn.addEventListener('click', closeFormModal);
    els.cancelFormBtn.addEventListener('click', closeFormModal);
    els.deleteProjectBtn.addEventListener('click', handleDeleteProject);
    els.projectForm.addEventListener('submit', handleFormSubmit);

    els.formModal.addEventListener('click', (e) => {
      if (e.target === els.formModal) closeFormModal();
    });

    // Preview modal events
    els.closePreviewBtn.addEventListener('click', closePreview);
    els.previewModal.addEventListener('click', (e) => {
      if (e.target === els.previewModal) closePreview();
    });

    els.viewportSwitch.addEventListener('click', (e) => {
      const btn = e.target.closest('.vp-btn');
      if (btn) setViewport(btn.dataset.vp);
    });

    els.reloadPreviewBtn.addEventListener('click', () => {
      const proj = state.catalog.projects.find((p) => p.id === state.previewProjectId);
      if (proj && canEmbedLive(proj.url)) {
        els.previewFrame.src = safeUrl(proj.url);
      }
    });

    els.copyCmdBtn.addEventListener('click', () => {
      copyText(els.detailCommand.textContent, 'Comando copiato!');
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.previewModal.hidden) closePreview();
        else if (!els.formModal.hidden) closeFormModal();
        else if (!els.dataMenu.hidden) els.dataMenu.hidden = true;
      } else if ((e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) && document.activeElement !== els.searchInput) {
        if (els.previewModal.hidden && els.formModal.hidden) {
          e.preventDefault();
          els.searchInput.focus();
        }
      }
    });
  }

  async function boot() {
    initTheme();
    bindEvents();
    await initCatalog();
    render();
  }

  boot();
})();
