/* ==========================================================================
   Tab 3 Controller: Count Divisors (1..N) — Harmonic O(N log N) Companion
   Upgrades Count Divisors.html with multi-lang code, custom N, Back & Primes highlight
   ========================================================================== */
(function (global) {
  'use strict';

  const PrimeLab = (global.PrimeLab = global.PrimeLab || {});
  const { DIVISOR_TEMPLATES, renderCodeBox } = PrimeLab.CodeTemplates;
  const { buildDivisorsSteps } = PrimeLab.Engine;

  let N = 12;
  let lang = 'java';
  let steps = [];
  let stepIdx = 0;
  let timer = null;

  const els = {};

  function cacheDom() {
    els.codeBox = document.getElementById('dvCodeBox');
    els.codeHeader = document.getElementById('dvCodeHeader');
    els.nBadge = document.getElementById('dvNBadge');
    els.narration = document.getElementById('dvNarration');
    els.valI = document.getElementById('dvValI');
    els.valJ = document.getElementById('dvValJ');
    els.valJump = document.getElementById('dvValJump');
    els.valHits = document.getElementById('dvValHits');
    els.arrayTitle = document.getElementById('dvArrayTitle');
    els.arrayWrap = document.getElementById('dvArrayWrap');
    els.copyBtn = document.getElementById('dvCopyBtn');
    els.scrubber = document.getElementById('dvScrubber');
    els.stepBadge = document.getElementById('dvStepBadge');
    els.playBtn = document.getElementById('dvPlayBtn');
    els.backBtn = document.getElementById('dvBackBtn');
    els.stepBtn = document.getElementById('dvStepBtn');
    els.nextIBtn = document.getElementById('dvNextIBtn');
    els.resetBtn = document.getElementById('dvResetBtn');
    els.endBtn = document.getElementById('dvEndBtn');
    els.speedInput = document.getElementById('dvSpeed');
    els.speedVal = document.getElementById('dvSpeedVal');
  }

  function renderCodePanel() {
    const tpl = DIVISOR_TEMPLATES[lang];
    els.codeHeader.textContent = `${tpl.label} Code`;
    renderCodeBox(els.codeBox, tpl.lines, 'dv');
  }

  function renderState() {
    const tpl = DIVISOR_TEMPLATES[lang];
    const st = steps[stepIdx];

    els.codeBox.querySelectorAll('.code-line').forEach((el) => el.classList.remove('active'));
    if (st.lineKey && tpl.map[st.lineKey]) {
      const lineEl = document.getElementById(`dv-cl-${tpl.map[st.lineKey]}`);
      if (lineEl) lineEl.classList.add('active');
    }

    els.narration.innerHTML = st.msg;
    els.valI.textContent = st.i !== null ? st.i : '—';
    els.valJ.textContent = st.j !== null ? st.j : '—';
    els.valJump.textContent = st.i !== null ? `+${st.i}` : '—';
    els.valHits.textContent = st.hits;
    const countTitleMap = {
      java: `int[] count (indices 1..${N})`,
      python: `count: list[int] (indices 1..${N})`,
      cpp: `vector<int> count (indices 1..${N})`,
      js: `const count (indices 1..${N})`
    };
    els.arrayTitle.textContent = countTitleMap[lang] || countTitleMap.java;

    let html = '';
    for (let k = 1; k <= N; k++) {
      const ptrs = [];
      if (st.i === k) ptrs.push('<span class="ptr ptr-i">i</span>');
      if (st.j === k) ptrs.push('<span class="ptr ptr-j">j</span>');

      let boxCls = 'div-box';
      if (st.done) {
        boxCls += st.count[k] === 2 ? ' is-done-prime' : ' is-done-composite';
      } else {
        if (st.count[k] > 0) boxCls += ' has-hits';
        if (st.pulse === k) boxCls += ' pulse';
      }

      let roleTag = '';
      if (st.done) {
        if (st.count[k] === 2) roleTag = '<span class="prime-tag">PRIME</span>';
        else if (k === 1) roleTag = '<span class="prime-tag">UNIT</span>';
        else roleTag = '<span class="prime-tag">COMP</span>';
      }

      html += `
        <div class="slot">
          <div class="ptr-row">${ptrs.join('')}</div>
          <div class="${boxCls}">
            <span class="count-val">${st.count[k]}</span>
            <span class="divs-list">${st.divs[k].length ? st.divs[k].join(',') : '—'}</span>
            ${roleTag}
          </div>
          <div class="idx-label">[${k}]</div>
        </div>
      `;
    }
    els.arrayWrap.innerHTML = html;

    els.scrubber.max = String(steps.length - 1);
    els.scrubber.value = String(stepIdx);
    els.stepBadge.textContent = `Step ${stepIdx} / ${steps.length - 1}`;
    els.backBtn.disabled = stepIdx === 0;
    els.stepBtn.disabled = stepIdx >= steps.length - 1;
    els.nextIBtn.disabled = stepIdx >= steps.length - 1;
  }

  function rebuild() {
    stop();
    const core = buildDivisorsSteps(N);
    const initStep = {
      lineKey: null,
      msg: `Ready to count divisors for <strong>1..${N}</strong>. Notice primes end up with <strong>count == 2</strong>!`,
      count: Array(N + 1).fill(0),
      divs: Array.from({ length: N + 1 }, () => []),
      i: null,
      j: null,
      pulse: null,
      hits: 0,
      done: false,
      isNewI: false
    };
    steps = [initStep, ...core];
    stepIdx = 0;
    els.nBadge.textContent = `N = ${N}`;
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
    return Math.max(60, 1280 - Number(els.speedInput.value));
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
    document.querySelectorAll('#dvLangTabs .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lang = btn.dataset.lang;
        document.querySelectorAll('#dvLangTabs .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCodePanel();
        renderState();
      });
    });

    document.querySelectorAll('#dvNPresets .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        N = Number(btn.dataset.n);
        document.querySelectorAll('#dvNPresets .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        rebuild();
      });
    });

    els.copyBtn.addEventListener('click', () => {
      const code = DIVISOR_TEMPLATES[lang].lines.join('\n');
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

  PrimeLab.DivisorsView = { init, stop, handleKey };
})(window);
