/* ==========================================================================
   Tab 4 Controller: Algorithm Insights, Mathematical Proofs, Complexity Race & Quiz
   ========================================================================== */
(function (global) {
  'use strict';

  const PrimeLab = (global.PrimeLab = global.PrimeLab || {});
  const { getFactorPairs, factorize, runComplexityRace } = PrimeLab.Engine;

  let proofM = 36;
  let proofPrimeI = 5;
  let raceN = 10000;

  const QUIZ_ITEMS = [
    {
      q: 'Why can the outer loop of the Sieve stop at i * i ≤ N instead of N?',
      options: [
        'Every composite ≤ N has at least one prime factor ≤ √N',
        'There are no prime numbers larger than √N',
        'Multiples of primes > √N are always odd'
      ],
      answer: 0,
      explain: 'If M = a × b ≤ N and both a, b > √N, then a × b > N — contradiction! So one factor must be ≤ √N.'
    },
    {
      q: 'When i = 7 is prime, why does the inner loop start at j = 49 instead of 14?',
      options: [
        'Because 14, 21, 28, 35, 42 are all odd numbers',
        'Because 2×7, 3×7, 4×7, 5×7, 6×7 were already crossed by 2, 3, and 5',
        'Because 49 is always the largest multiple of 7'
      ],
      answer: 1,
      explain: 'Every multiple k × i with 2 ≤ k < i has a prime factor ≤ k < i, so it was already eliminated earlier!'
    },
    {
      q: 'Compare Count Divisors (1..N) vs Sieve of Eratosthenes:',
      options: [
        'Count Divisors is O(N log N); Sieve is O(N log log N) — much faster',
        'Both have identical O(N log N) time complexity',
        'Count Divisors is faster because it has no if-check'
      ],
      answer: 0,
      explain: 'Count Divisors sums N/1 + N/2 + ... + N/N = O(N log N), while Sieve only sums N/p over primes p ≤ √N = O(N log log N).'
    },
    {
      q: 'In the Smallest Prime Factor (SPF) Sieve, why check if (spf[j] == j) before writing spf[j] = i?',
      options: [
        'So larger primes never overwrite a smaller prime factor already stored in spf[j]',
        'Because spf[j] starts at 0 and must stay 0 for primes',
        'To make prime factorization take O(N) time instead of O(log N)'
      ],
      answer: 0,
      explain: 'For example, 12 gets spf[12] = 2 first. When i = 3 visits j = 12, spf[12] != 12 prevents 3 from overwriting 2 — enabling O(log N) factorization!'
    }
  ];

  function renderSqrtProof() {
    const m = Math.max(4, Math.min(200, Math.round(proofM || 36)));
    proofM = m;
    const sqrtM = Math.sqrt(m);
    const pairs = getFactorPairs(m);
    const container = document.getElementById('sqrtProofPairs');
    const summary = document.getElementById('sqrtProofSummary');

    summary.innerHTML = `For <strong>M = ${m}</strong>, <strong>√${m} ≈ ${sqrtM.toFixed(2)}</strong>. Notice that in <em>every</em> factor pair <code>(a, b)</code>, the smaller factor satisfies <strong>a ≤ ${sqrtM.toFixed(2)}</strong>:`;

    container.innerHTML = pairs
      .map(([a, b]) => {
        const pct = Math.max(6, Math.min(100, (a / m) * 100));
        const isRoot = a === b;
        return `
          <div class="factor-pair-row ${isRoot ? 'is-root' : ''}">
            <span><strong>${a}</strong> × ${b} = ${m}</span>
            <div class="factor-bar-track" title="a = ${a} ≤ √${m}">
              <div class="factor-bar-a" style="width:${pct}%"></div>
            </div>
            <span style="text-align:right;">${a} ≤ ${sqrtM.toFixed(1)} ✅</span>
          </div>
        `;
      })
      .join('');
  }

  function renderI2Proof() {
    const p = proofPrimeI;
    const grid = document.getElementById('i2ProofGrid');
    const summary = document.getElementById('i2ProofSummary');

    summary.innerHTML = `When sieving with prime <strong>i = ${p}</strong>, look at every multiple <code>k × ${p}</code> before <strong>${p}² = ${p * p}</strong>:`;

    const tiles = [];
    for (let k = 2; k <= p + 2; k++) {
      const val = k * p;
      const isFresh = k >= p;
      const factors = factorize(k);
      const killerPrime = factors.length ? factors[0].prime : k;
      const why =
        k < p
          ? `Already crossed by p = ${killerPrime}`
          : k === p
            ? `First fresh! Start at i² = ${val}`
            : `Fresh step (+${p})`;

      tiles.push(`
        <div class="i2-tile ${isFresh ? 'is-fresh' : 'is-skipped'}">
          <span class="expr">${k} × ${p}</span>
          <span class="val">${val}</span>
          <span class="why">${why}</span>
        </div>
      `);
    }
    grid.innerHTML = tiles.join('');
  }

  function renderRaceChart(N) {
    const svg = document.getElementById('raceChartSvg');
    const W = 620;
    const H = 224;
    const padL = 48;
    const padR = 18;
    const padT = 18;
    const padB = 56;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const samples = 14;
    const xs = [];
    for (let s = 1; s <= samples; s++) {
      xs.push(Math.max(10, Math.round((N * s) / samples)));
    }

    const curves = [
      { label: 'O(N²)', color: '#ef4444', fn: (x) => x * x },
      { label: 'O(N√N)', color: '#f59e0b', fn: (x) => x * Math.sqrt(x) },
      { label: 'O(N log N)', color: '#38bdf8', fn: (x) => x * Math.log2(x) },
      { label: 'O(N log log N)', color: '#22c55e', fn: (x) => x * Math.log2(Math.max(2, Math.log2(x))) }
    ];

    // Log-scale Y so all 4 curves remain clearly legible together!
    const maxLog = Math.log10(curves[0].fn(N));
    const minLog = Math.log10(curves[3].fn(xs[0]));

    const toX = (idx) => padL + (idx / (xs.length - 1)) * plotW;
    const toY = (val) => {
      const lv = Math.log10(Math.max(1, val));
      const norm = (lv - minLog) / Math.max(0.1, maxLog - minLog);
      return padT + plotH - norm * plotH;
    };

    const gridLines = [0, 0.25, 0.5, 0.75, 1]
      .map((t) => {
        const y = padT + plotH * (1 - t);
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="currentColor" stroke-opacity="0.12" stroke-dasharray="3 3" />`;
      })
      .join('');

    const paths = curves
      .map((c) => {
        const d = xs
          .map((xVal, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(idx).toFixed(1)} ${toY(c.fn(xVal)).toFixed(1)}`)
          .join(' ');
        const endY = toY(c.fn(N)).toFixed(1);
        return `
          <path d="${d}" fill="none" stroke="${c.color}" stroke-width="2.8" stroke-linecap="round" />
          <circle cx="${(W - padR).toFixed(1)}" cy="${endY}" r="4" fill="${c.color}" />
        `;
      })
      .join('');

    const legend = curves
      .map((c, idx) => {
        const lx = padL + idx * 140;
        return `
          <g transform="translate(${lx}, ${H - 10})">
            <rect x="0" y="-8" width="12" height="4" rx="2" fill="${c.color}" />
            <text x="17" y="-3" fill="currentColor" font-size="10.5" font-weight="700" font-family="monospace">${c.label}</text>
          </g>
        `;
      })
      .join('');

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = `
      ${gridLines}
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="currentColor" stroke-opacity="0.25" />
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="currentColor" stroke-opacity="0.25" />
      <text x="${padL - 6}" y="${padT + 8}" text-anchor="end" fill="currentColor" fill-opacity="0.6" font-size="9.5" font-family="monospace">10^${Math.round(maxLog)}</text>
      <text x="${padL - 6}" y="${padT + plotH}" text-anchor="end" fill="currentColor" fill-opacity="0.6" font-size="9.5" font-family="monospace">low</text>
      <text x="${W - padR}" y="${padT + plotH + 16}" text-anchor="end" fill="currentColor" fill-opacity="0.65" font-size="10" font-family="monospace">N = ${N.toLocaleString()} (log scale)</text>
      ${paths}
      ${legend}
    `;
  }

  function runRace() {
    const out = runComplexityRace(raceN);
    const lanesEl = document.getElementById('raceLanes');
    const summaryEl = document.getElementById('raceSummary');

    const maxOps = Math.max(...out.results.map((r) => r.ops), 1);
    const bruteOps = out.results[0].ops;
    const sieveOps = out.results[3].ops;
    const speedup = (bruteOps / Math.max(1, sieveOps)).toFixed(1);

    summaryEl.innerHTML = `Tested up to <strong>N = ${out.N.toLocaleString()}</strong> (found <strong>${out.primeCount.toLocaleString()} primes</strong>). Sieve did <strong>${speedup}× fewer operations</strong> than Brute Force!`;

    lanesEl.innerHTML = out.results
      .map((r) => {
        // Use square-root or log-adjusted bar width? Exact linear width + minimum 3% makes difference dramatic and honest!
        const pct = Math.max(3, (r.ops / maxOps) * 100);
        return `
          <div class="race-lane">
            <div class="race-lane-head">
              <div class="race-algo-name">
                <span>${r.name}</span>
                <span class="step-badge">${r.bigO}</span>
              </div>
              <div class="race-stats">${r.ops.toLocaleString()} ops · ${r.ms.toFixed(2)} ms</div>
            </div>
            <div class="race-track">
              <div class="race-fill" data-pct="${pct.toFixed(1)}" style="background:${r.color}; width: 0%;"></div>
            </div>
          </div>
        `;
      })
      .join('');

    requestAnimationFrame(() => {
      lanesEl.querySelectorAll('.race-fill').forEach((bar) => {
        bar.style.width = `${bar.dataset.pct}%`;
      });
    });

    renderRaceChart(raceN);
  }

  function renderQuiz() {
    const container = document.getElementById('quizContainer');
    container.innerHTML = QUIZ_ITEMS.map(
      (item, qi) => `
      <div class="quiz-card" data-qi="${qi}">
        <div class="quiz-q">${qi + 1}. ${item.q}</div>
        <div class="quiz-opts">
          ${item.options
            .map((opt, oi) => `<button class="quiz-opt" data-qi="${qi}" data-oi="${oi}">${opt}</button>`)
            .join('')}
        </div>
        <div class="quiz-feedback" id="quiz-fb-${qi}"></div>
      </div>
    `
    ).join('');

    container.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qi = Number(btn.dataset.qi);
        const oi = Number(btn.dataset.oi);
        const item = QUIZ_ITEMS[qi];
        const card = btn.closest('.quiz-card');
        const allOpts = card.querySelectorAll('.quiz-opt');

        allOpts.forEach((b, idx) => {
          b.disabled = true;
          if (idx === item.answer) b.classList.add('is-correct');
          else if (idx === oi) b.classList.add('is-wrong');
        });

        const fb = document.getElementById(`quiz-fb-${qi}`);
        fb.innerHTML = (oi === item.answer ? '<strong>✅ Spot on!</strong> ' : '<strong>❌ Not quite.</strong> ') + item.explain;
      });
    });
  }

  function bindEvents() {
    document.querySelectorAll('#sqrtPresets .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        proofM = Number(btn.dataset.m);
        document.getElementById('sqrtInput').value = String(proofM);
        document.querySelectorAll('#sqrtPresets .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderSqrtProof();
      });
    });

    document.getElementById('sqrtInput').addEventListener('change', (e) => {
      proofM = Number(e.target.value);
      document.querySelectorAll('#sqrtPresets .pill-btn').forEach((b) => {
        b.classList.toggle('is-active', Number(b.dataset.m) === proofM);
      });
      renderSqrtProof();
    });

    document.querySelectorAll('#i2PrimeTabs .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        proofPrimeI = Number(btn.dataset.p);
        document.querySelectorAll('#i2PrimeTabs .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderI2Proof();
      });
    });

    document.querySelectorAll('#raceNPresets .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        raceN = Number(btn.dataset.n);
        document.querySelectorAll('#raceNPresets .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        runRace();
      });
    });

    document.getElementById('runRaceBtn').addEventListener('click', runRace);
    document.getElementById('resetQuizBtn').addEventListener('click', renderQuiz);
  }

  function init() {
    bindEvents();
    renderSqrtProof();
    renderI2Proof();
    runRace();
    renderQuiz();
  }

  PrimeLab.InsightsView = { init };
})(window);
