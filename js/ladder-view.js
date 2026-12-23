/* ==========================================================================
   Tab 4 Controller: Prime Factorization Division Ladder
   ========================================================================== */
(function (global) {
  'use strict';

  const PrimeLab = (global.PrimeLab = global.PrimeLab || {});
  const { LADDER_TEMPLATES, renderCodeBox } = PrimeLab.CodeTemplates;
  const { buildLadderSteps } = PrimeLab.Engine;

  let n = 48;
  let lang = 'java';
  let variant = 'optimal'; // 'optimal' (O(sqrt n)) | 'basic' (O(n))
  let steps = [];
  let stepIdx = 0;
  let timer = null;

  const els = {};

  function cacheDom() {
    els.codeBox = document.getElementById('ldCodeBox');
    els.codeHeader = document.getElementById('ldCodeHeader');
    els.nBadge = document.getElementById('ldNBadge');
    els.timeBadge = document.getElementById('ldTimeBadge');
    els.copyBtn = document.getElementById('ldCopyBtn');
    els.nInput = document.getElementById('ldNInput');
    els.narration = document.getElementById('ldNarration');
    els.valD = document.getElementById('ldValD');
    els.valCur = document.getElementById('ldValCur');
    els.valCount = document.getElementById('ldValCount');
    els.valChecks = document.getElementById('ldValChecks');
    els.ladderCols = document.getElementById('ldLadderCols');
    els.eqLine = document.getElementById('ldEqLine');
    els.expBox = document.getElementById('ldExpBox');
    els.divBridge = document.getElementById('ldDivBridge');
    els.scrubber = document.getElementById('ldScrubber');
    els.stepBadge = document.getElementById('ldStepBadge');
    els.playBtn = document.getElementById('ldPlayBtn');
    els.backBtn = document.getElementById('ldBackBtn');
    els.stepBtn = document.getElementById('ldStepBtn');
    els.resetBtn = document.getElementById('ldResetBtn');
    els.endBtn = document.getElementById('ldEndBtn');
    els.speedInput = document.getElementById('ldSpeed');
    els.speedVal = document.getElementById('ldSpeedVal');
  }

  function renderCodePanel() {
    const tpl = LADDER_TEMPLATES[lang][variant];
    els.codeHeader.textContent = `${LADDER_TEMPLATES[lang].label} Code`;
    els.timeBadge.textContent = variant === 'optimal' ? 'O(√n)' : 'O(n) worst-case';
    renderCodeBox(els.codeBox, tpl.lines, 'ld');
  }

  function renderState() {
    const tpl = LADDER_TEMPLATES[lang][variant];
    const st = steps[stepIdx];

    els.codeBox.querySelectorAll('.code-line').forEach((el) => el.classList.remove('active'));
    if (st.lineKey && tpl.map[st.lineKey]) {
      const lineEl = document.getElementById(`ld-cl-${tpl.map[st.lineKey]}`);
      if (lineEl) lineEl.classList.add('active');
    }

    els.narration.innerHTML = st.msg;
    els.valD.textContent = st.d !== null ? st.d : '—';
    els.valCur.textContent = st.cur;
    els.valCount.textContent = st.factors.length;
    els.valChecks.textContent = st.checks;

    if (st.rows.length === 0) {
      els.ladderCols.innerHTML = `
        <div class="ladder-row">
          <div class="ladder-div" style="opacity:0.4;">?</div>
          <div class="ladder-num">${n}</div>
        </div>
      `;
    } else {
      els.ladderCols.innerHTML = st.rows
        .map(
          (r) => `
          <div class="ladder-row ${r.final ? 'is-final' : ''}">
            <div class="ladder-div">${r.final ? '·' : r.div}</div>
            <div class="ladder-num">${r.num}</div>
          </div>
        `
        )
        .join('');
    }

    if (st.factors.length === 0) {
      els.eqLine.innerHTML = `<span style="color:var(--text-muted);font-size:0.95rem;">${n} = …</span>`;
      els.expBox.textContent = '';
      els.divBridge.innerHTML = 'Step through to extract prime factors and compute total divisors <code>τ(n)</code>.';
    } else {
      els.eqLine.innerHTML =
        `<span>${n} =</span>` +
        st.factors.map((f) => `<span class="ladder-chip">${f}</span>`).join('<span>×</span>');
      els.expBox.textContent = st.done ? `= ${st.expStr}` : `So far: ${st.expStr}`;
      els.divBridge.innerHTML = st.done
        ? `<strong>Divisor Count Bridge:</strong> From exponents <code>${st.expCaret}</code>, total divisors <code>τ(${n})</code> = <strong>${st.divisorFormula}</strong>.`
        : `Current exponent product: <code>${st.expStr}</code>`;
    }

    els.scrubber.max = String(steps.length - 1);
    els.scrubber.value = String(stepIdx);
    els.stepBadge.textContent = `Step ${stepIdx} / ${steps.length - 1}`;
    els.backBtn.disabled = stepIdx === 0;
    els.stepBtn.disabled = stepIdx >= steps.length - 1;
  }

  function rebuild() {
    stop();
    const core = buildLadderSteps(n, variant);
    const initStep = {
      lineKey: null,
      msg: `Ready to factorize <strong>n = ${n}</strong> via Division Ladder. Press <strong>Step ▶</strong> or <strong>Play</strong>!`,
      n,
      cur: n,
      d: null,
      rows: [],
      factors: [],
      checks: 0,
      done: false,
      expStr: '',
      expCaret: '',
      divisorCount: 1,
      divisorFormula: '1'
    };
    steps = [initStep, ...core];
    stepIdx = 0;
    els.nBadge.textContent = `n = ${n}`;
    els.nInput.value = String(n);
    renderCodePanel();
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
    n = Math.max(2, Math.min(10000, Math.round(newN || 48)));
    document.querySelectorAll('#ldNPresets .pill-btn').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.n) === n);
    });
    rebuild();
  }

  function bindEvents() {
    document.querySelectorAll('#ldLangTabs .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lang = btn.dataset.lang;
        document.querySelectorAll('#ldLangTabs .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCodePanel();
        renderState();
      });
    });

    document.querySelectorAll('#ldVariantToggle .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        variant = btn.dataset.variant;
        document.querySelectorAll('#ldVariantToggle .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        rebuild();
      });
    });

    document.querySelectorAll('#ldNPresets .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => setN(Number(btn.dataset.n)));
    });

    els.nInput.addEventListener('change', () => setN(Number(els.nInput.value)));

    els.copyBtn.addEventListener('click', () => {
      const code = LADDER_TEMPLATES[lang][variant].lines.join('\n');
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

  PrimeLab.LadderView = { init, stop, handleKey };
})(window);
