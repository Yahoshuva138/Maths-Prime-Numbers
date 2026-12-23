/* ==========================================================================
   Tab 5 Controller: Smallest Prime Factor (SPF) + countFactors(N, spf)
   Sub-mode 1: Build spf[] O(N log log N) + O(log N) Factorization Chain
   Sub-mode 2: countFactors(N, spf) O(log N) Live Dry Run (ans = ∏ (cnt + 1))
   ========================================================================== */
(function (global) {
  'use strict';

  const PrimeLab = (global.PrimeLab = global.PrimeLab || {});
  const { SPF_TEMPLATES, COUNT_FACTORS_TEMPLATES, renderCodeBox } = PrimeLab.CodeTemplates;
  const { buildSpfSteps, computeFullSpf, traceSpfFactorization, buildCountFactorsSteps } = PrimeLab.Engine;

  let subMode = 'build'; // 'build' | 'countFactors'
  let lang = 'java';
  let timer = null;

  // Sub-mode 1: Build SPF
  let N = 10;
  let buildSteps = [];
  let buildIdx = 0;
  let factorTarget = 10;
  let fullSpf = [];

  // Sub-mode 2: countFactors(N, spf)
  let cfN = 12;
  let cfSteps = [];
  let cfIdx = 0;

  const els = {};

  function cacheDom() {
    els.buildControls = document.getElementById('spfBuildControls');
    els.cfControls = document.getElementById('spfCfControls');
    els.buildPane = document.getElementById('spfBuildPane');
    els.cfPane = document.getElementById('spfCfPane');

    // Build SPF pane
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

    // countFactors pane
    els.cfCodeBox = document.getElementById('cfCodeBox');
    els.cfCodeHeader = document.getElementById('cfCodeHeader');
    els.cfNBadge = document.getElementById('cfNBadge');
    els.cfCopyBtn = document.getElementById('cfCopyBtn');
    els.cfNInput = document.getElementById('cfNInput');
    els.cfNarration = document.getElementById('cfNarration');
    els.cfMetricN = document.getElementById('cfMetricN');
    els.cfMetricX = document.getElementById('cfMetricX');
    els.cfMetricCnt = document.getElementById('cfMetricCnt');
    els.cfMetricAns = document.getElementById('cfMetricAns');
    els.cfValN = document.getElementById('cfValN');
    els.cfValX = document.getElementById('cfValX');
    els.cfValCnt = document.getElementById('cfValCnt');
    els.cfValAns = document.getElementById('cfValAns');
    els.cfFormulaBox = document.getElementById('cfFormulaBox');
    els.cfDivisorsBox = document.getElementById('cfDivisorsBox');

    // Shared Transport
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

  function renderCodePanels() {
    const spfTpl = SPF_TEMPLATES[lang];
    els.codeHeader.textContent = `${spfTpl.label} Code`;
    renderCodeBox(els.codeBox, spfTpl.lines, 'spf');

    const cfTpl = COUNT_FACTORS_TEMPLATES[lang];
    els.cfCodeHeader.textContent = `${cfTpl.label} Code`;
    renderCodeBox(els.cfCodeBox, cfTpl.lines, 'cf');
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
        <div style="display:flex;align-items:center;gap:6px;">
          <span class="step-badge">${trace.chain.length} division step${trace.chain.length === 1 ? '' : 's'}</span>
          <button type="button" class="btn btn-ghost btn-sm" id="spfOpenCountFactorsBtn">countFactors(${x}) →</button>
        </div>
      </div>
      <div class="spf-chain-row">${pills}</div>
    `;

    const jumpBtn = document.getElementById('spfOpenCountFactorsBtn');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        setCfN(x);
        switchSubMode('countFactors');
      });
    }
  }

  function renderBuildState() {
    const tpl = SPF_TEMPLATES[lang];
    const st = buildSteps[buildIdx];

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
        renderBuildState();
        renderFactorChain();
      });
    });

    if (subMode === 'build') {
      els.scrubber.max = String(buildSteps.length - 1);
      els.scrubber.value = String(buildIdx);
      els.stepBadge.textContent = `Step ${buildIdx} / ${buildSteps.length - 1}`;
      els.backBtn.disabled = buildIdx === 0;
      els.stepBtn.disabled = buildIdx >= buildSteps.length - 1;
      els.nextIBtn.disabled = buildIdx >= buildSteps.length - 1;
    }
  }

  function renderCfState() {
    const tpl = COUNT_FACTORS_TEMPLATES[lang];
    const st = cfSteps[cfIdx];

    els.cfCodeBox.querySelectorAll('.code-line').forEach((el) => el.classList.remove('active'));
    if (st.lineKey && tpl.map[st.lineKey]) {
      const lineEl = document.getElementById(`cf-cl-${tpl.map[st.lineKey]}`);
      if (lineEl) lineEl.classList.add('active');
    }

    [els.cfMetricN, els.cfMetricX, els.cfMetricCnt, els.cfMetricAns].forEach((m) => m.classList.remove('cf-metric-pulse'));
    if (st.pulse) {
      const map = { mN: els.cfMetricN, mX: els.cfMetricX, mCnt: els.cfMetricCnt, mAns: els.cfMetricAns };
      if (map[st.pulse]) map[st.pulse].classList.add('cf-metric-pulse');
    }

    els.cfNarration.innerHTML = st.msg;
    els.cfValN.textContent = st.N;
    els.cfValX.textContent = st.x;
    els.cfValCnt.textContent = st.cnt;
    els.cfValAns.textContent = st.ans;
    els.cfFormulaBox.textContent = st.formula;

    if (st.done) {
      els.cfDivisorsBox.innerHTML =
        `<strong>All ${st.divisors.length} divisors of ${cfN}:</strong>` +
        st.divisors.map((d) => `<span class="cf-div-chip">${d}</span>`).join('');
    } else if (st.parts.length > 0) {
      els.cfDivisorsBox.innerHTML = `<strong>Prime Powers Extracted:</strong> <span class="mono">${st.expSummary.join(' × ')}</span>`;
    } else {
      els.cfDivisorsBox.innerHTML = `Formula: <code>ans = ∏ (exponent + 1)</code> using precomputed <code>spf[]</code> in <strong>O(log N)</strong>.`;
    }

    if (subMode === 'countFactors') {
      els.scrubber.max = String(cfSteps.length - 1);
      els.scrubber.value = String(cfIdx);
      els.stepBadge.textContent = `Step ${cfIdx} / ${cfSteps.length - 1}`;
      els.backBtn.disabled = cfIdx === 0;
      els.stepBtn.disabled = cfIdx >= cfSteps.length - 1;
    }
  }

  function renderActive() {
    if (subMode === 'build') renderBuildState();
    else renderCfState();
  }

  function rebuildBuild() {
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
    buildSteps = [initStep, ...core];
    buildIdx = 0;
    els.nBadge.textContent = `N = ${N}`;
    renderBuildState();
    renderFactorChain();
  }

  function rebuildCf() {
    stop();
    const core = buildCountFactorsSteps(cfN);
    const initStep = {
      lineKey: null,
      msg: `Ready to count factors of <strong>N = ${cfN}</strong> using <code>spf[]</code>. Press <strong>Step ▶</strong> or <strong>Play</strong>.`,
      startN: cfN,
      N: cfN,
      ans: 1,
      x: '—',
      cnt: '—',
      formula: 'ans = 1',
      pulse: null,
      parts: [],
      expSummary: [],
      done: false,
      divisors: []
    };
    cfSteps = [initStep, ...core];
    cfIdx = 0;
    els.cfNBadge.textContent = `N = ${cfN}`;
    els.cfNInput.value = String(cfN);
    renderCfState();
  }

  function switchSubMode(nextMode) {
    stop();
    subMode = nextMode === 'countFactors' ? 'countFactors' : 'build';
    document.querySelectorAll('#spfSubModeTabs .pill-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.submode === subMode);
    });
    const isBuild = subMode === 'build';
    els.buildControls.style.display = isBuild ? 'flex' : 'none';
    els.cfControls.style.display = isBuild ? 'none' : 'flex';
    els.buildPane.style.display = isBuild ? 'grid' : 'none';
    els.cfPane.style.display = isBuild ? 'none' : 'grid';
    els.nextIBtn.style.display = isBuild ? 'inline-flex' : 'none';
    renderActive();
  }

  function setCfN(newN) {
    cfN = Math.max(2, Math.min(200, Math.round(newN || 12)));
    document.querySelectorAll('#spfCfPresets .pill-btn').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.n) === cfN);
    });
    rebuildCf();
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
    if (subMode === 'build') {
      if (buildIdx >= buildSteps.length - 1) return stop();
      buildIdx++;
      renderBuildState();
      if (buildIdx >= buildSteps.length - 1) stop();
    } else {
      if (cfIdx >= cfSteps.length - 1) return stop();
      cfIdx++;
      renderCfState();
      if (cfIdx >= cfSteps.length - 1) stop();
    }
  }

  function stepBack() {
    stop();
    if (subMode === 'build' && buildIdx > 0) {
      buildIdx--;
      renderBuildState();
    } else if (subMode === 'countFactors' && cfIdx > 0) {
      cfIdx--;
      renderCfState();
    }
  }

  function jumpNextI() {
    if (subMode !== 'build') return;
    stop();
    for (let idx = buildIdx + 1; idx < buildSteps.length; idx++) {
      if (buildSteps[idx].isNewI || buildSteps[idx].done) {
        buildIdx = idx;
        renderBuildState();
        break;
      }
    }
  }

  function togglePlay() {
    if (timer) {
      stop();
      return;
    }
    if (subMode === 'build' && buildIdx >= buildSteps.length - 1) {
      buildIdx = 0;
      renderBuildState();
    } else if (subMode === 'countFactors' && cfIdx >= cfSteps.length - 1) {
      cfIdx = 0;
      renderCfState();
    }
    els.playBtn.textContent = '⏸ Pause';
    stepForward();
    const atEnd = subMode === 'build' ? buildIdx >= buildSteps.length - 1 : cfIdx >= cfSteps.length - 1;
    if (!atEnd) {
      timer = setInterval(stepForward, getDelayMs());
    }
  }

  function bindEvents() {
    document.querySelectorAll('#spfSubModeTabs .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchSubMode(btn.dataset.submode));
    });

    document.querySelectorAll('#spfLangTabs .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lang = btn.dataset.lang;
        document.querySelectorAll('#spfLangTabs .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCodePanels();
        renderActive();
      });
    });

    document.querySelectorAll('#spfNPresets .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        N = Number(btn.dataset.n);
        factorTarget = N === 10 ? 10 : Math.min(N, 12);
        document.querySelectorAll('#spfNPresets .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        rebuildBuild();
      });
    });

    document.querySelectorAll('#spfCfPresets .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => setCfN(Number(btn.dataset.n)));
    });

    els.cfNInput.addEventListener('change', () => setCfN(Number(els.cfNInput.value)));

    els.factorInput.addEventListener('change', () => {
      factorTarget = Number(els.factorInput.value);
      renderBuildState();
      renderFactorChain();
    });

    const wireCopy = (btn, getText) => {
      btn.addEventListener('click', () => {
        const text = getText();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
        btn.textContent = '✓ Copied';
        setTimeout(() => { btn.textContent = 'Copy'; }, 1200);
      });
    };
    wireCopy(els.copyBtn, () => SPF_TEMPLATES[lang].lines.join('\n'));
    wireCopy(els.cfCopyBtn, () => COUNT_FACTORS_TEMPLATES[lang].lines.join('\n'));

    els.playBtn.addEventListener('click', togglePlay);
    els.backBtn.addEventListener('click', stepBack);
    els.stepBtn.addEventListener('click', () => { stop(); stepForward(); });
    els.nextIBtn.addEventListener('click', jumpNextI);
    els.resetBtn.addEventListener('click', () => {
      stop();
      if (subMode === 'build') buildIdx = 0;
      else cfIdx = 0;
      renderActive();
    });
    els.endBtn.addEventListener('click', () => {
      stop();
      if (subMode === 'build') buildIdx = buildSteps.length - 1;
      else cfIdx = cfSteps.length - 1;
      renderActive();
    });

    els.scrubber.addEventListener('input', () => {
      stop();
      const val = Number(els.scrubber.value);
      if (subMode === 'build') buildIdx = val;
      else cfIdx = val;
      renderActive();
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
    renderCodePanels();
    rebuildBuild();
    rebuildCf();
    switchSubMode('build');
  }

  function handleKey(key) {
    if (key === ' ') togglePlay();
    else if (key === 'ArrowRight') { stop(); stepForward(); }
    else if (key === 'ArrowLeft') stepBack();
    else if (key.toLowerCase() === 'r') {
      stop();
      if (subMode === 'build') buildIdx = 0;
      else cfIdx = 0;
      renderActive();
    }
  }

  PrimeLab.SpfView = { init, stop, handleKey };
})(window);
