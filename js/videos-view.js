/* ==========================================================================
   Tab 7 Controller: Video Lessons (Explainroo EN/HI + Updated Class Video)
   ========================================================================== */
(function (global) {
  'use strict';

  const PrimeLab = (global.PrimeLab = global.PrimeLab || {});

  const LESSONS = [
    {
      id: 'en',
      title: 'Sieve of Eratosthenes & SPF (English)',
      subtitle: 'Explainroo AI Video · Kokoro am_michael · 1080p',
      langTag: 'English · 1:10 · CC',
      src: 'assets/videos/sieve-explainer-en.mp4',
      poster: 'assets/videos/sieve-explainer-en.jpg',
      vtt: 'assets/videos/sieve-explainer-en.vtt',
      vttLabel: 'English',
      vttLang: 'en',
      desc: 'Covers initial prime assumption, why we jump straight to i² and stop at √N (O(N log log N)), Division Ladder factorization (48 = 2⁴ × 3¹), and Smallest Prime Factor O(log N) queries.',
      chapters: [
        { t: 0, label: '0:00 The Sieve Assumption' },
        { t: 16, label: '0:16 Why Start at i²?' },
        { t: 35, label: '0:35 Division Ladder & Divisors' },
        { t: 51, label: '0:51 Smallest Prime Factor (SPF)' }
      ]
    },
    {
      id: 'hi',
      title: 'सीव ऑफ़ इराटोस्थनीज़ और SPF (हिंदी)',
      subtitle: 'Explainroo हिंदी वीडियो · Kokoro hm_omega · 1080p',
      langTag: 'हिन्दी · 1:14 · CC',
      src: 'assets/videos/sieve-explainer-hi.mp4',
      poster: 'assets/videos/sieve-explainer-hi.jpg',
      vtt: 'assets/videos/sieve-explainer-hi.vtt',
      vttLabel: 'हिन्दी',
      vttLang: 'hi',
      desc: 'हिंदी में पूरा कॉन्सेप्ट: प्राइम की शुरुआत, i² और √N ऑप्टिमाइज़ेशन, डिवीज़न लैडर से प्राइम फ़ैक्टर व डिवीज़र गिनती, और स्मॉलेस्ट प्राइम फ़ैक्टर (SPF) से O(log N) फ़ैक्टराइज़ेशन।',
      chapters: [
        { t: 0, label: '0:00 सीव की शुरुआत' },
        { t: 17, label: '0:17 i² और √N नियम' },
        { t: 36, label: '0:36 डिवीज़न लैडर और डिवीज़र' },
        { t: 52, label: '0:52 स्मॉलेस्ट प्राइम फ़ैक्टर (SPF)' }
      ]
    },
    {
      id: 'class',
      title: 'Class 15 Whiteboard & SPF Walkthrough (Updated)',
      subtitle: 'Original Classroom Audio · Upgraded 1080p PrimeLab Visuals',
      langTag: 'Hinglish · 1:20 · Updated',
      src: 'sievevisualizer.mp4',
      poster: 'assets/videos/sievevisualizer-cover.jpg',
      vtt: null,
      desc: 'Updated version of sievevisualizer.mp4 replacing the legacy screen recording with crisp PrimeLab Studio 0–37 Whiteboard & SPF visuals synced to the instructor lecture audio.',
      chapters: [
        { t: 0, label: '0:00 Initial Assumption' },
        { t: 16, label: '0:16 Multiples of 2 (spf=2)' },
        { t: 34, label: '0:34 Check spf[3] == 3' },
        { t: 46, label: '0:46 Why Skip 6 & Start at 9?' },
        { t: 66, label: '1:06 Sequence 9, 12, 15...' }
      ]
    }
  ];

  let activeId = 'en';
  let playbackRate = 1;
  const els = {};

  function cacheDom() {
    els.player = document.getElementById('vidPlayer');
    els.title = document.getElementById('vidTitle');
    els.desc = document.getElementById('vidDesc');
    els.chapters = document.getElementById('vidChapters');
    els.playlist = document.getElementById('vidPlaylist');
    els.downloadMp4 = document.getElementById('vidDownloadMp4');
    els.downloadVtt = document.getElementById('vidDownloadVtt');
  }

  function renderPlaylist() {
    els.playlist.innerHTML = LESSONS.map(
      (item) => `
      <button type="button" class="video-card-btn ${item.id === activeId ? 'is-active' : ''}" data-vid="${item.id}">
        <img class="video-thumb" src="${item.poster}" alt="${item.title}" loading="lazy" />
        <div>
          <div class="video-meta-title">${item.title}</div>
          <div class="video-meta-sub">${item.subtitle}</div>
          <span class="video-lang-badge">${item.langTag}</span>
        </div>
      </button>
    `
    ).join('');

    els.playlist.querySelectorAll('.video-card-btn').forEach((btn) => {
      btn.addEventListener('click', () => selectLesson(btn.dataset.vid, true));
    });
  }

  function renderChapters(lesson) {
    els.chapters.innerHTML = lesson.chapters
      .map(
        (ch, idx) =>
          `<button type="button" class="chapter-pill ${idx === 0 ? 'is-active' : ''}" data-time="${ch.t}">${ch.label}</button>`
      )
      .join('');

    els.chapters.querySelectorAll('.chapter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        els.player.currentTime = Number(btn.dataset.time);
        els.player.play().catch(() => {});
        updateActiveChapter();
      });
    });
  }

  function updateActiveChapter() {
    const lesson = LESSONS.find((l) => l.id === activeId);
    if (!lesson) return;
    const t = els.player.currentTime || 0;
    let activeTime = 0;
    lesson.chapters.forEach((ch) => {
      if (t >= ch.t - 0.3) activeTime = ch.t;
    });
    els.chapters.querySelectorAll('.chapter-pill').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.time) === activeTime);
    });
  }

  function selectLesson(id, autoPlay = false) {
    const lesson = LESSONS.find((l) => l.id === id) || LESSONS[0];
    activeId = lesson.id;

    els.player.pause();
    // Explicitly disable all existing textTracks before removing <track> nodes so cues don't linger
    Array.from(els.player.textTracks || []).forEach((t) => {
      t.mode = 'disabled';
    });
    Array.from(els.player.querySelectorAll('track')).forEach((tr) => tr.remove());

    els.player.poster = lesson.poster;
    els.player.src = lesson.src;

    if (lesson.vtt) {
      const track = document.createElement('track');
      track.kind = 'subtitles';
      track.label = lesson.vttLabel;
      track.srclang = lesson.vttLang;
      track.src = lesson.vtt;
      track.default = true;
      els.player.appendChild(track);
      track.track.mode = 'showing';
    }

    els.player.load();
    els.player.playbackRate = playbackRate;
    if (autoPlay) {
      els.player.play().catch(() => {});
    }

    els.title.textContent = lesson.title;
    els.desc.textContent = lesson.desc;
    els.downloadMp4.href = lesson.src;
    if (lesson.vtt) {
      els.downloadVtt.style.display = 'inline-flex';
      els.downloadVtt.href = lesson.vtt;
    } else {
      els.downloadVtt.style.display = 'none';
    }

    renderPlaylist();
    renderChapters(lesson);
  }

  function stop() {
    if (els.player && !els.player.paused) {
      els.player.pause();
    }
  }

  function bindEvents() {
    document.querySelectorAll('#vidSpeedPills .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        playbackRate = Number(btn.dataset.rate);
        els.player.playbackRate = playbackRate;
        document.querySelectorAll('#vidSpeedPills .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    els.player.addEventListener('timeupdate', updateActiveChapter);
  }

  function init() {
    cacheDom();
    bindEvents();
    selectLesson('en', false);
  }

  PrimeLab.VideosView = { init, stop };
})(window);
