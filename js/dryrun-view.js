/* ==========================================================================
   Tab 2 Controller: Upgraded Live Code Dry Run Lab (Sieve of Eratosthenes)
   Supports Java / Python / C++ / JS, Optimal vs Naive, Custom n, Scrubber
   ========================================================================== */
(function (global) {
  'use strict';

  const PrimeLab = (global.PrimeLab = global.PrimeLab || {});
  const { SIEVE_TEMPLATES, renderCodeBox } = PrimeLab.CodeTemplates;
  const { buildDryRunSteps } = PrimeLab.Engine;

  let n = 10;
  let lang = 'java';
  let variant = 'optimal'; // 'optimal' | 'naive'
  let steps = [];
  let stepIdx = 0;
  let timer = null;

  const els = {};

  function cacheDom() {
    els.codeBox = document.getElementById('drCodeBox');
    els.codeHeader = document.getElementById('drCodeHeader');
    els.milestones = document.getElementById('drMilestones');
    els.narration = document.getElementById('drNarration');
    els.valI = document.getElementById('drValI');
    els.valJ = document.getElementById('drValJ');
    els.valCond = document.getElementById('drValCond');
    els.valOps = document.getElementById('drValOps');
    els.arrayTitle = document.getElementById('drArrayTitle');
    els.arrayWrap = document.getElementById('drArrayWrap');
    els.listTitle = document.getElementById('drListTitle');
    els.listSize = document.getElementById('drListSize');
    els.listBox = document.getElementById('drListBox');
    els.timeBadge = document.getElementById('drTimeBadge');
    els.nBadge = document.getElementById('drNBadge');
    els.copyBtn = document.getElementById('drCopyBtn');
    els.scrubber = document.getElementById('drScrubber');
    els.stepBadge = document.getElementById('drStepBadge');
    els.playBtn = document.getElementById('drPlayBtn');
    els.backBtn = document.getElementById('drBackBtn');
    els.stepBtn = document.getElementById('drStepBtn');
    els.resetBtn = document.getElementById('drResetBtn');
    els.endBtn = document.getElementById('drEndBtn');
    els.speedInput = document.getElementById('drSpeed');
    els.speedVal = document.getElementById('drSpeedVal');
  }

  function renderCodePanel() {
    const tpl = SIEVE_TEMPLATES[lang][variant];
    els.codeHeader.textContent = `${SIEVE_TEMPLATES[lang].label} Code`;
    els.timeBadge.textContent = variant === 'optimal' ? 'O(N log log N)' : 'O(N log N)';
    renderCodeBox(els.codeBox, tpl.lines, 'dr');
  }

  function renderMilestones() {
    const found = [];
    steps.forEach((st, index) => {
      if (st.milestone) {
        const labelMap = { init: 'Init', exit: 'Loop Exit', collect: 'Collect', done: 'Return' };
        found.push({ index, label: labelMap[st.milestone] || st.milestone });
      }
    });

    els.milestones.innerHTML = found
      .map((m) => `<button class="btn btn-ghost btn-sm" data-step="${m.index}">${m.label}</button>`)
      .join('');

    els.milestones.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        stop();
        stepIdx = Number(btn.dataset.step);
        renderState();
      });
    });
  }

  function renderState() {
    const tpl = SIEVE_TEMPLATES[lang][variant];
    const st = steps[stepIdx];

    els.codeBox.querySelectorAll('.code-line').forEach((el) => el.classList.remove('active'));
    if (st.lineKey && tpl.map[st.lineKey]) {
      const activeLine = document.getElementById(`dr-cl-${tpl.map[st.lineKey]}`);
      if (activeLine) activeLine.classList.add('active');
    }

    els.narration.innerHTML = st.msg;
    els.valI.textContent = st.i !== null ? st.i : '—';
    els.valJ.textContent = st.j !== null ? st.j : '—';
    els.valCond.textContent = st.cond;
    els.valOps.textContent = st.ops;

    const arrayTitleMap = {
      java: `boolean[] isPrime (size n + 1 = ${n + 1})`,
      python: `is_prime: list[bool] (len = ${n + 1})`,
      cpp: `vector<bool> isPrime (size = ${n + 1})`,
      js: `const isPrime = Array(${n + 1})`
    };
    els.arrayTitle.textContent = arrayTitleMap[lang] || arrayTitleMap.java;
    els.arrayWrap.innerHTML = st.arr
      .map((v, k) => {
        const ptrs = [];
        if (st.i === k) ptrs.push('<span class="ptr ptr-i">i</span>');
        if (st.j === k) ptrs.push('<span class="ptr ptr-j">j</span>');
        const cls = v === true ? 'is-true' : v === false ? 'is-false' : '';
        const pulseCls = st.pulse === k ? (st.redundant ? 'redundant' : 'pulse') : '';
        const txt = v === null ? '?' : v ? 'T' : 'F';
        return `
          <div class="slot">
            <div class="ptr-row">${ptrs.join('')}</div>
            <div class="arr-box ${cls} ${pulseCls}">${txt}</div>
            <div class="idx-label">${k}</div>
          </div>
        `;
      })
      .join('');

    const listTitleMap = {
      java: 'ArrayList<Integer> prime',
      python: 'prime: list[int]',
      cpp: 'vector<int> prime',
      js: 'const prime = []'
    };
    els.listTitle.textContent = listTitleMap[lang] || listTitleMap.java;
    els.listSize.textContent = `size = ${st.list.length}`;
    if (st.list.length === 0) {
      els.listBox.innerHTML = '<span class="output-empty">[ ] (empty)</span>';
    } else {
      els.listBox.innerHTML = st.list.map((v) => `<span class="output-chip">${v}</span>`).join('');
    }

    els.scrubber.max = String(steps.length - 1);
    els.scrubber.value = String(stepIdx);
    els.stepBadge.textContent = `Step ${stepIdx} / ${steps.length - 1}`;
    els.backBtn.disabled = stepIdx === 0;
    els.stepBtn.disabled = stepIdx >= steps.length - 1;
  }

  function rebuild() {
    stop();
    const coreSteps = buildDryRunSteps(n, variant);
    const initialStep = {
      lineKey: null,
      msg: `Ready for dry run with <strong>n = ${n}</strong>. Press <strong>Step →</strong> or <strong>Play</strong> to begin.`,
      arr: Array(n + 1).fill(null),
      list: [],
      i: null,
      j: null,
      cond: '—',
      pulse: null,
      redundant: false,
      phase: 'Ready',
      milestone: null,
      ops: 0
    };
    steps = [initialStep, ...coreSteps];
    stepIdx = 0;
    els.nBadge.textContent = `n = ${n}`;
    renderCodePanel();
    renderMilestones();
    renderState();
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    els.playBtn.textContent = '▶ Play';
  }

  function getDelayMs() {
    return Math.max(80, 1700 - Number(els.speedInput.value));
  }

  function stepForward() {
    if (stepIdx >= steps.length - 1) {
      stop();
      return;
    }
    stepIdx++;
    renderState();
    if (stepIdx >= steps.length - 1) stop();
  }

  function stepBack() {
    stop();
    if (stepIdx > 0) {
      stepIdx--;
      renderState();
    }
  }

  function togglePlay() {
    if (timer) {
      stop();
      return;
    }
    if (stepIdx >= steps.length - 1) {
      stepIdx = 0;
      renderState();
    }
    els.playBtn.textContent = '⏸ Pause';
    stepForward();
    if (stepIdx < steps.length - 1) {
      timer = setInterval(stepForward, getDelayMs());
    }
  }

  function setN(newN) {
    n = Math.max(5, Math.min(30, Math.round(newN || 10)));
    document.querySelectorAll('#drNPresets .pill-btn').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.n) === n);
    });
    rebuild();
  }

  function bindEvents() {
    document.querySelectorAll('#drLangTabs .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lang = btn.dataset.lang;
        document.querySelectorAll('#drLangTabs .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCodePanel();
        renderState();
      });
    });

    document.querySelectorAll('#drVariantToggle .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        variant = btn.dataset.variant;
        document.querySelectorAll('#drVariantToggle .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        rebuild();
      });
    });

    document.querySelectorAll('#drNPresets .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => setN(Number(btn.dataset.n)));
    });

    document.getElementById('drNMinus').addEventListener('click', () => setN(n - 1));
    document.getElementById('drNPlus').addEventListener('click', () => setN(n + 1));

    els.copyBtn.addEventListener('click', () => {
      const code = SIEVE_TEMPLATES[lang][variant].lines.join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      els.copyBtn.textContent = '✓ Copied';
      setTimeout(() => {
        els.copyBtn.textContent = 'Copy';
      }, 1200);
    });

    els.playBtn.addEventListener('click', togglePlay);
    els.backBtn.addEventListener('click', stepBack);
    els.stepBtn.addEventListener('click', () => { stop(); stepForward(); });
    els.resetBtn.addEventListener('click', () => { stop(); stepIdx = 0; renderState(); });
    els.endBtn.addEventListener('click', () => { stop(); stepIdx = steps.length - 1; renderState(); });

    els.scrubber.addEventListener('input', () => {
      stop();
      stepIdx = Number(els.scrubber.value);
      renderState();
    });

    els.speedInput.addEventListener('input', () => {
      const delay = getDelayMs();
      els.speedVal.textContent = `${(800 / delay).toFixed(1)}×`;
      if (timer) {
        clearInterval(timer);
        timer = setInterval(stepForward, delay);
      }
    });
  }

  function init() {
    cacheDom();
    bindEvents();
    rebuild();
  }

  function handleKey(key) {
    if (key === ' ') togglePlay();
    else if (key === 'ArrowRight') { stop(); stepForward(); }
    else if (key === 'ArrowLeft') stepBack();
    else if (key.toLowerCase() === 'r') { stop(); stepIdx = 0; renderState(); }
  }

  PrimeLab.DryRunView = { init, stop, handleKey };
})(window);
