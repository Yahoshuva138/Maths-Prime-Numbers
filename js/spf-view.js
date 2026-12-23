/* ==========================================================================
   Tab 4 Controller: Smallest Prime Factor (SPF) & O(log N) Factorization
   ========================================================================== */
(function (global) {
  'use strict';

  const PrimeLab = (global.PrimeLab = global.PrimeLab || {});
  const { SPF_TEMPLATES, renderCodeBox } = PrimeLab.CodeTemplates;
  const { buildSpfSteps, computeFullSpf, traceSpfFactorization } = PrimeLab.Engine;

  let N = 10;
  let lang = 'java';
  let steps = [];
  let stepIdx = 0;
  let timer = null;
  let factorTarget = 10;
  let fullSpf = [];

  const els = {};

  function cacheDom() {
    els.codeBox = document.getElementById('spfCodeBox');
    els.codeHeader = document.getElementById('spfCodeHeader');
    els.nBadge = document.getElementById('spfNBadge');
    els.copyBtn = document.getElementById('spfCopyBtn');
    els.narration = document.getElementById('spfNarration');
    els.valI = document.getElementById('spfValI');
    els.valJ = document.getElementById('spfValJ');
    els.valGuard = document.getElementById('spfValGuard');
    els.valUpdates = document.getElementById('spfValUpdates');
    els.arrayTitle = document.getElementById('spfArrayTitle');
    els.arrayWrap = document.getElementById('spfArrayWrap');
    els.factorInput = document.getElementById('spfFactorInput');
    els.factorChain = document.getElementById('spfFactorChain');
    els.scrubber = document.getElementById('spfScrubber');
    els.stepBadge = document.getElementById('spfStepBadge');
    els.playBtn = document.getElementById('spfPlayBtn');
    els.backBtn = document.getElementById('spfBackBtn');
    els.stepBtn = document.getElementById('spfStepBtn');
    els.nextIBtn = document.getElementById('spfNextIBtn');
    els.resetBtn = document.getElementById('spfResetBtn');
    els.endBtn = document.getElementById('spfEndBtn');
    els.speedInput = document.getElementById('spfSpeed');
    els.speedVal = document.getElementById('spfSpeedVal');
  }

  function renderCodePanel() {
    const tpl = SPF_TEMPLATES[lang];
    els.codeHeader.textContent = `${tpl.label} Code`;
    renderCodeBox(els.codeBox, tpl.lines, 'spf');
  }

  function renderFactorChain() {
    const x = Math.max(2, Math.min(N, Math.round(factorTarget || N)));
    factorTarget = x;
    els.factorInput.max = String(N);
    els.factorInput.value = String(x);

    const trace = traceSpfFactorization(x, fullSpf);
    const pills = trace.chain
      .map(
        (step) =>
          `<span class="spf-step-pill">${step.x} <span class="spf-p">÷ spf=${step.p}</span> → ${step.nextX}</span>`
      )
      .join('<span class="spf-chain-arrow">›</span>');

    els.factorChain.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <span style="font-size:0.86rem;font-weight:700;">
          O(log N) Factorization of <span class="mono">${x}</span>:
          <strong style="color:var(--prime-ok-text);background:var(--prime-ok-bg);padding:2px 8px;border-radius:6px;margin-left:4px;">${trace.primes.join(' × ')}</strong>
        </span>
        <span class="step-badge">${trace.chain.length} division step${trace.chain.length === 1 ? '' : 's'}</span>
      </div>
      <div class="spf-chain-row">${pills}</div>
    `;
  }

  function renderState() {
    const tpl = SPF_TEMPLATES[lang];
    const st = steps[stepIdx];

    els.codeBox.querySelectorAll('.code-line').forEach((el) => el.classList.remove('active'));
    if (st.lineKey && tpl.map[st.lineKey]) {
      const lineEl = document.getElementById(`spf-cl-${tpl.map[st.lineKey]}`);
      if (lineEl) lineEl.classList.add('active');
    }

    els.narration.innerHTML = st.msg;
    els.valI.textContent = st.i !== null ? st.i : '—';
    els.valJ.textContent = st.j !== null ? st.j : '—';
    els.valGuard.textContent = st.guardCond;
    els.valUpdates.textContent = `${st.updates} (${st.skips} kept)`;

    const titleMap = {
      java: `int[] spf (indices 2..${N})`,
      python: `spf: list[int] (indices 2..${N})`,
      cpp: `vector<int> spf (indices 2..${N})`,
      js: `const spf (indices 2..${N})`
    };
    els.arrayTitle.textContent = titleMap[lang] || titleMap.java;

    let html = '';
    for (let k = 2; k <= N; k++) {
      const ptrs = [];
      if (st.i === k) ptrs.push('<span class="ptr ptr-i">i</span>');
      if (st.j === k) ptrs.push('<span class="ptr ptr-j">j</span>');

      const cls = [
        'spf-box',
        st.state[k] || '',
        st.pulse === k ? 'pulse' : '',
        st.protectedIdx === k ? 'is-protected' : '',
        factorTarget === k ? 'is-factor-target' : ''
      ]
        .filter(Boolean)
        .join(' ');

      html += `
        <div class="spf-slot">
          <div class="ptr-row">${ptrs.join('')}</div>
          <button type="button" class="${cls}" data-k="${k}" title="Click to factorize ${k} using SPF">${st.spf[k] || '—'}</button>
          <div class="idx-label">[${k}]</div>
        </div>
      `;
    }
    els.arrayWrap.innerHTML = html;

    els.arrayWrap.querySelectorAll('.spf-box').forEach((btn) => {
      btn.addEventListener('click', () => {
        factorTarget = Number(btn.dataset.k);
        renderState();
        renderFactorChain();
      });
    });

    els.scrubber.max = String(steps.length - 1);
    els.scrubber.value = String(stepIdx);
    els.stepBadge.textContent = `Step ${stepIdx} / ${steps.length - 1}`;
    els.backBtn.disabled = stepIdx === 0;
    els.stepBtn.disabled = stepIdx >= steps.length - 1;
    els.nextIBtn.disabled = stepIdx >= steps.length - 1;
  }

  function rebuild() {
    stop();
    const core = buildSpfSteps(N);
    fullSpf = computeFullSpf(N);
    if (factorTarget > N || factorTarget < 2) factorTarget = N;

    const initStep = {
      lineKey: null,
      msg: `Ready for SPF dry run (<strong>N = ${N}</strong>). Notice <code>if (spf[j] == j)</code> preserves the smallest prime factor!`,
      spf: Array(N + 1).fill(0),
      state: Array(N + 1).fill(''),
      i: null,
      j: null,
      pulse: null,
      guardCond: '—',
      updates: 0,
      skips: 0,
      done: false,
      isNewI: false,
      protectedIdx: null
    };
    steps = [initStep, ...core];
    stepIdx = 0;
    els.nBadge.textContent = `N = ${N}`;
    renderCodePanel();
    renderState();
    renderFactorChain();
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    els.playBtn.textContent = '▶ Play';
  }

  function getDelayMs() {
    return Math.max(80, 1380 - Number(els.speedInput.value));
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

  function jumpNextI() {
    stop();
    for (let idx = stepIdx + 1; idx < steps.length; idx++) {
      if (steps[idx].isNewI || steps[idx].done) {
        stepIdx = idx;
        renderState();
        break;
      }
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

  function bindEvents() {
    document.querySelectorAll('#spfLangTabs .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lang = btn.dataset.lang;
        document.querySelectorAll('#spfLangTabs .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCodePanel();
        renderState();
      });
    });

    document.querySelectorAll('#spfNPresets .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        N = Number(btn.dataset.n);
        factorTarget = N === 10 ? 10 : Math.min(N, 12);
        document.querySelectorAll('#spfNPresets .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        rebuild();
      });
    });

    els.factorInput.addEventListener('change', () => {
      factorTarget = Number(els.factorInput.value);
      renderState();
      renderFactorChain();
    });

    els.copyBtn.addEventListener('click', () => {
      const code = SPF_TEMPLATES[lang].lines.join('\n');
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
    els.nextIBtn.addEventListener('click', jumpNextI);
    els.resetBtn.addEventListener('click', () => { stop(); stepIdx = 0; renderState(); });
    els.endBtn.addEventListener('click', () => { stop(); stepIdx = steps.length - 1; renderState(); });

    els.scrubber.addEventListener('input', () => {
      stop();
      stepIdx = Number(els.scrubber.value);
      renderState();
    });

    els.speedInput.addEventListener('input', () => {
      const delay = getDelayMs();
      els.speedVal.textContent = `${(600 / delay).toFixed(1)}×`;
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

  PrimeLab.SpfView = { init, stop, handleKey };
})(window);
