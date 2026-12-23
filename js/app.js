/* ==========================================================================
   PrimeLab App Shell: Navigation Tabs, Theme Toggle & Global Shortcuts
   ========================================================================== */
(function (global) {
  'use strict';

  const PrimeLab = (global.PrimeLab = global.PrimeLab || {});
  const THEME_KEY = 'primelab-theme';
  const TABS = ['whiteboard', 'dryrun', 'divisors', 'ladder', 'spf', 'insights', 'videos'];
  let activeTab = 'whiteboard';

  function applyTheme(theme) {
    const clean = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', clean);
    try {
      localStorage.setItem(THEME_KEY, clean);
    } catch (_) {}
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.innerHTML = clean === 'dark' ? '☀️ Whiteboard' : '🌙 Code Lab';
      btn.setAttribute('aria-label', `Switch to ${clean === 'dark' ? 'Whiteboard Light' : 'Code Lab Dark'} theme`);
    }
  }

  function switchTab(tabId) {
    if (!TABS.includes(tabId)) return;
    activeTab = tabId;

    // Pause background timers when switching away
    if (tabId !== 'whiteboard' && PrimeLab.SieveView) PrimeLab.SieveView.stop();
    if (tabId !== 'dryrun' && PrimeLab.DryRunView) PrimeLab.DryRunView.stop();
    if (tabId !== 'divisors' && PrimeLab.DivisorsView) PrimeLab.DivisorsView.stop();
    if (tabId !== 'ladder' && PrimeLab.LadderView) PrimeLab.LadderView.stop();
    if (tabId !== 'spf' && PrimeLab.SpfView) PrimeLab.SpfView.stop();
    if (tabId !== 'videos' && PrimeLab.VideosView) PrimeLab.VideosView.stop();

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const isAct = btn.dataset.tab === tabId;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });

    document.querySelectorAll('.view-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === `view-${tabId}`);
    });

    if (history.replaceState) {
      history.replaceState(null, '', `#${tabId}`);
    }
  }

  function toggleModal(open) {
    const modal = document.getElementById('shortcutsModal');
    if (!modal) return;
    modal.classList.toggle('is-open', open);
  }

  function init() {
    // Theme init
    let savedTheme = 'light';
    try {
      savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    } catch (_) {}
    applyTheme(savedTheme);

    // Initialize all views
    PrimeLab.SieveView.init();
    PrimeLab.DryRunView.init();
    PrimeLab.DivisorsView.init();
    PrimeLab.LadderView.init();
    PrimeLab.SpfView.init();
    PrimeLab.InsightsView.init();
    PrimeLab.VideosView.init();

    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Hash routing
    const hash = (location.hash || '').replace('#', '');
    if (TABS.includes(hash)) switchTab(hash);

    // Theme button
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });

    // Shortcuts modal
    document.getElementById('shortcutsBtn').addEventListener('click', () => toggleModal(true));
    document.getElementById('closeShortcutsBtn').addEventListener('click', () => toggleModal(false));
    document.getElementById('shortcutsModal').addEventListener('click', (e) => {
      if (e.target.id === 'shortcutsModal') toggleModal(false);
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        toggleModal(false);
        return;
      }
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        toggleModal(true);
        return;
      }
      if (e.key === '1') return switchTab('whiteboard');
      if (e.key === '2') return switchTab('dryrun');
      if (e.key === '3') return switchTab('divisors');
      if (e.key === '4') return switchTab('ladder');
      if (e.key === '5') return switchTab('spf');
      if (e.key === '6') return switchTab('insights');
      if (e.key === '7') return switchTab('videos');
      if (e.key.toLowerCase() === 't') {
        const cur = document.documentElement.getAttribute('data-theme');
        return applyTheme(cur === 'dark' ? 'light' : 'dark');
      }

      if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key.toLowerCase() === 'r') {
        if (activeTab === 'whiteboard') {
          if (e.key === ' ') e.preventDefault();
          PrimeLab.SieveView.handleKey(e.key);
        } else if (activeTab === 'dryrun') {
          if (e.key === ' ') e.preventDefault();
          PrimeLab.DryRunView.handleKey(e.key);
        } else if (activeTab === 'divisors') {
          if (e.key === ' ') e.preventDefault();
          PrimeLab.DivisorsView.handleKey(e.key);
        } else if (activeTab === 'ladder') {
          if (e.key === ' ') e.preventDefault();
          PrimeLab.LadderView.handleKey(e.key);
        } else if (activeTab === 'spf') {
          if (e.key === ' ') e.preventDefault();
          PrimeLab.SpfView.handleKey(e.key);
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
