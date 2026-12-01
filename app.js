(() => {
  'use strict';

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
    owner: 'Ricky',
    title: 'RICAPP',
    subtitle: 'Il recap personale di tutte le app, gli script e i progetti di Ricky',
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
    ],
  };

  let state = {
    catalog: structuredClone(DEFAULT_CATALOG),
    filter: 'all',
    search: '',
    previewProjectId: null,
  };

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

  async function loadCatalog() {
    try {
      const res = await fetch('./projects.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP error');
      const data = await res.json();
      if (data && Array.isArray(data.projects)) {
        state.catalog = data;
        return;
      }
    } catch {
      // Fallback when opened directly via file://
    }
    state.catalog = structuredClone(DEFAULT_CATALOG);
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

    const preview = document.createElement('div');
    preview.className = 'card-preview';
    preview.addEventListener('click', () => openPreview(project.id));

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
    } else if (canEmbedLive(project.url)) {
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

    if (project.pinned) {
      const pinBadge = document.createElement('span');
      pinBadge.className = 'card-pin-badge';
      pinBadge.title = 'Preferito';
      pinBadge.textContent = '★';
      preview.appendChild(pinBadge);
    }

    const overlay = document.createElement('span');
    overlay.className = 'card-preview-overlay';
    overlay.textContent = canEmbedLive(project.url) ? 'Anteprima live' : 'Dettagli';
    preview.appendChild(overlay);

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
    }

    if (cleanRepo) {
      const repoLink = document.createElement('a');
      repoLink.className = 'btn btn-ghost btn-sm';
      repoLink.href = cleanRepo;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      repoLink.textContent = 'Repo ↗';
      actions.appendChild(repoLink);
    }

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
    const canSplitPinned = state.filter === 'all' && !state.search.trim();
    const rawPinned = canSplitPinned ? filtered.filter((p) => p.pinned) : [];
    const rawUnpinned = canSplitPinned ? filtered.filter((p) => !p.pinned) : filtered;
    const showPinnedSplit = rawPinned.length > 0 && rawUnpinned.length > 0;
    const pinnedItems = showPinnedSplit ? rawPinned : [];
    const mainItems = showPinnedSplit ? rawUnpinned : filtered;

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

    els.emptyState.hidden = filtered.length > 0;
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

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.previewModal.hidden) {
        closePreview();
      } else if ((e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) && document.activeElement !== els.searchInput) {
        if (els.previewModal.hidden) {
          e.preventDefault();
          els.searchInput.focus();
        }
      }
    });
  }

  async function boot() {
    bindEvents();
    await loadCatalog();
    render();
  }

  boot();
})();
