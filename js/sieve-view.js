/* ==========================================================================
   Tab 1 Controller: Unified Whiteboard Sieve Studio
   ========================================================================== */
(function (global) {
  'use strict';

  const PrimeLab = (global.PrimeLab = global.PrimeLab || {});
  const { getPrimeColor, formatFactorization, getDivisors, buildWhiteboardSteps } = PrimeLab.Engine;

  let N = 37;
  let mode = 'optimal'; // 'optimal' | 'naive'
  let layout = 'columns'; // 'columns' | 'grid'
  let steps = [];
  let stepIdx = 0;
  let timer = null;
  let selectedNum = null;
  let activeFilterPrime = null;
  let cellEls = [];

  const els = {};

  function cacheDom() {
    els.board = document.getElementById('wbBoard');
    els.narration = document.getElementById('wbNarration');
    els.kpiCurrent = document.getElementById('wbKpiCurrent');
    els.kpiLimit = document.getElementById('wbKpiLimit');
    els.kpiPrimes = document.getElementById('wbKpiPrimes');
    els.kpiOps = document.getElementById('wbKpiOps');
    els.primeFilters = document.getElementById('wbPrimeFilters');
    els.primesOut = document.getElementById('wbPrimesOut');
    els.inspectorBox = document.getElementById('wbInspector');
    els.nInput = document.getElementById('wbNInput');
    els.scrubber = document.getElementById('wbScrubber');
    els.stepBadge = document.getElementById('wbStepBadge');
    els.playBtn = document.getElementById('wbPlayBtn');
    els.backBtn = document.getElementById('wbBackBtn');
    els.stepBtn = document.getElementById('wbStepBtn');
    els.resetBtn = document.getElementById('wbResetBtn');
    els.endBtn = document.getElementById('wbEndBtn');
    els.speedInput = document.getElementById('wbSpeed');
    els.speedVal = document.getElementById('wbSpeedVal');
  }

  function buildBoardDom() {
    els.board.className = `sieve-board layout-${layout}`;
    els.board.innerHTML = '';
    cellEls = [];

    const frag = document.createDocumentFragment();
    for (let i = 0; i <= N; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.num = String(i);
      cell.innerHTML = `
        <span class="pointer" aria-hidden="true">→</span>
        <span class="num">${i}</span>
        <span class="dot" aria-hidden="true"></span>
        <span class="factor-tag"></span>
      `;
      cell.addEventListener('click', () => {
        selectedNum = selectedNum === i ? null : i;
        renderStep();
      });
      cell.addEventListener('mouseenter', () => {
        if (selectedNum === null) renderInspector(i);
      });
      frag.appendChild(cell);
      cellEls.push(cell);
    }
    els.board.appendChild(frag);
  }

  function renderInspector(num) {
    const st = steps[stepIdx];
    if (num === null || num === undefined || num < 0 || num > N) {
      els.inspectorBox.innerHTML = `
        <div class="inspector-detail">
          Click or hover any number <strong>0–${N}</strong> on the board to inspect its factorization, divisors, and which prime crossed it out.
        </div>
      `;
      return;
    }

    const state = st.states[num];
    const crossedBy = st.crossedBy[num];
    let statusLabel = 'Assumed Prime';
    let statusCls = 'pending';

    if (num < 2) {
      statusLabel = 'Neither (0 / 1)';
      statusCls = 'base';
    } else if (state === 'confirmed') {
      statusLabel = 'Confirmed Prime';
      statusCls = 'prime';
    } else if (state === 'composite') {
      statusLabel = 'Composite';
      statusCls = 'composite';
    }

    const divs = num === 0 ? ['All integers'] : getDivisors(num);
    const reason =
      num < 2
        ? `${num} is excluded by definition (primes have exactly 2 positive divisors).`
        : state === 'confirmed'
          ? `Survived all prime multiples ≤ √${num} (${Math.floor(Math.sqrt(num))}).`
          : state === 'composite'
            ? `Eliminated by prime <strong>${crossedBy}</strong> (${crossedBy} × ${num / crossedBy} = ${num}).`
            : `Not yet confirmed — still marked green under initial assumption.`;

    els.inspectorBox.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <span class="inspector-number">${num}</span>
        <span class="inspector-status ${statusCls}">${statusLabel}</span>
      </div>
      <div class="inspector-detail">
        <div><strong>Factorization:</strong> <span class="mono">${formatFactorization(num)}</span></div>
        <div><strong>Divisors (${num === 0 ? '∞' : divs.length}):</strong> <span class="mono">${divs.join(', ')}</span></div>
        <div style="margin-top:4px;">${reason}</div>
      </div>
    `;
  }

  function renderStep() {
    const st = steps[stepIdx];
    const justSet = new Set(Array.isArray(st.justMarked) ? st.justMarked : st.justMarked !== null ? [st.justMarked] : []);

    for (let i = 0; i <= N; i++) {
      const cell = cellEls[i];
      const state = st.states[i];
      const crossed = st.crossedBy[i];

      let cls = 'cell';
      if (state === 'confirmed') cls += ' is-confirmed-prime';
      if (state === 'composite') cls += ' is-not-prime is-crossed';
      if (st.current === i) cls += ' is-current';
      if (justSet.has(i)) cls += ' is-just-marked';
      if (st.i2Target === i) cls += ' is-i2-target';
      if (st.redundantHit === i) cls += ' is-redundant-hit';
      if (selectedNum === i) cls += ' is-selected';

      if (activeFilterPrime !== null) {
        const matchesFilter = i === activeFilterPrime || crossed === activeFilterPrime;
        if (!matchesFilter) cls += ' is-dimmed';
      }

      cell.className = cls;

      const tagEl = cell.querySelector('.factor-tag');
      if (crossed && crossed !== 'base') {
        const color = getPrimeColor(crossed);
        cell.style.setProperty('--marker-color', color);
        tagEl.textContent = `×${crossed}`;
      } else if (crossed === 'base') {
        cell.style.setProperty('--marker-color', '#ef4444');
        tagEl.textContent = 'base';
      } else {
        cell.style.removeProperty('--marker-color');
        tagEl.textContent = '';
      }
    }

    // Narration & KPIs
    els.narration.innerHTML = st.msg;
    els.kpiCurrent.textContent = st.current !== null ? st.current : '—';
    els.kpiLimit.textContent = `⌊√${N}⌋ = ${Math.floor(Math.sqrt(N))}`;
    els.kpiPrimes.textContent = st.primesFound.length;
    els.kpiOps.textContent = mode === 'optimal' ? `${st.opsCount} (-${st.opsSaved} skipped)` : `${st.opsCount}`;

    // Prime Marker Filters
    if (st.sievingPrimes.length === 0) {
      els.primeFilters.innerHTML = '<span class="toolbar-label" style="font-weight:600;text-transform:none;">Prime markers appear here as sieving runs…</span>';
    } else {
      els.primeFilters.innerHTML = st.sievingPrimes
        .map(({ p, count }) => {
          const color = getPrimeColor(p);
          const activeCls = activeFilterPrime === p ? 'is-active' : '';
          return `<button class="prime-chip ${activeCls}" data-prime="${p}" style="--chip-color:${color}" title="Click to isolate multiples crossed by ${p}">
            <span class="swatch"></span>×${p} <span style="opacity:.7">(${count})</span>
          </button>`;
        })
        .join('');

      els.primeFilters.querySelectorAll('.prime-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = Number(btn.dataset.prime);
          activeFilterPrime = activeFilterPrime === p ? null : p;
          renderStep();
        });
      });
    }

    // Primes Found Pills
    if (st.primesFound.length === 0) {
      els.primesOut.innerHTML = '<span class="output-empty">No primes confirmed yet</span>';
    } else {
      els.primesOut.innerHTML = st.primesFound
        .map((p) => `<button class="prime-pill-out" data-num="${p}" title="Inspect prime ${p}">${p}</button>`)
        .join('');

      els.primesOut.querySelectorAll('.prime-pill-out').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = Number(btn.dataset.num);
          selectedNum = val;
          renderStep();
        });
      });
    }

    // Scrubber & Transport States
    els.scrubber.max = String(steps.length - 1);
    els.scrubber.value = String(stepIdx);
    els.stepBadge.textContent = `Step ${stepIdx} / ${steps.length - 1}`;
    els.backBtn.disabled = stepIdx === 0;
    els.stepBtn.disabled = stepIdx >= steps.length - 1;

    renderInspector(selectedNum !== null ? selectedNum : st.current);
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    els.playBtn.textContent = '▶ Play';
  }

  function getDelayMs() {
    const val = Number(els.speedInput.value);
    return Math.max(40, 1240 - val);
  }

  function stepForward() {
    if (stepIdx >= steps.length - 1) {
      stop();
      return;
    }
    stepIdx++;
    renderStep();
    if (stepIdx >= steps.length - 1) stop();
  }

  function stepBack() {
    stop();
    if (stepIdx > 0) {
      stepIdx--;
      renderStep();
    }
  }

  function togglePlay() {
    if (timer) {
      stop();
      return;
    }
    if (stepIdx >= steps.length - 1) {
      stepIdx = 0;
      renderStep();
    }
    els.playBtn.textContent = '⏸ Pause';
    stepForward();
    if (stepIdx < steps.length - 1) {
      timer = setInterval(stepForward, getDelayMs());
    }
  }

  function rebuild(preserveEnd = false) {
    stop();
    activeFilterPrime = null;
    selectedNum = null;
    steps = buildWhiteboardSteps(N, mode);
    stepIdx = preserveEnd ? steps.length - 1 : 0;
    buildBoardDom();
    renderStep();
  }

  function setN(newN) {
    const clamped = Math.max(10, Math.min(200, Math.round(newN || 37)));
    N = clamped;
    els.nInput.value = String(N);
    document.querySelectorAll('#wbNPresets .pill-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.n) === N);
    });
    // Auto-pick grid layout when N is large (>72) unless user switches back
    if (N > 72 && layout === 'columns') {
      layout = 'grid';
      document.querySelectorAll('#wbLayoutToggle .pill-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.layout === layout);
      });
    }
    rebuild(false);
  }

  function bindEvents() {
    document.querySelectorAll('#wbNPresets .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => setN(Number(btn.dataset.n)));
    });

    els.nInput.addEventListener('change', () => setN(Number(els.nInput.value)));

    document.querySelectorAll('#wbLayoutToggle .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        layout = btn.dataset.layout;
        document.querySelectorAll('#wbLayoutToggle .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        buildBoardDom();
        renderStep();
      });
    });

    document.querySelectorAll('#wbModeToggle .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.mode;
        document.querySelectorAll('#wbModeToggle .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        rebuild(false);
      });
    });

    els.playBtn.addEventListener('click', togglePlay);
    els.backBtn.addEventListener('click', stepBack);
    els.stepBtn.addEventListener('click', () => { stop(); stepForward(); });
    els.resetBtn.addEventListener('click', () => { stop(); stepIdx = 0; activeFilterPrime = null; renderStep(); });
    els.endBtn.addEventListener('click', () => { stop(); stepIdx = steps.length - 1; renderStep(); });

    els.scrubber.addEventListener('input', () => {
      stop();
      stepIdx = Number(els.scrubber.value);
      renderStep();
    });

    els.speedInput.addEventListener('input', () => {
      const delay = getDelayMs();
      const mult = (540 / delay).toFixed(1);
      els.speedVal.textContent = `${mult}×`;
      if (timer) {
        clearInterval(timer);
        timer = setInterval(stepForward, delay);
      }
    });
  }

  function init() {
    cacheDom();
    bindEvents();
    rebuild(false);
  }

  function handleKey(key) {
    if (key === ' ') togglePlay();
    else if (key === 'ArrowRight') { stop(); stepForward(); }
    else if (key === 'ArrowLeft') stepBack();
    else if (key.toLowerCase() === 'r') { stop(); stepIdx = 0; renderStep(); }
  }

  PrimeLab.SieveView = { init, stop, handleKey };
})(window);
