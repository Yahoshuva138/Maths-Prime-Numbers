/* ==========================================================================
   PrimeLab Core Deterministic Engines
   Generates complete step snapshots for:
   1. Whiteboard Sieve Studio (any N, optimal i^2 vs naive 2i)
   2. Live Code Dry Run Lab (Sieve of Eratosthenes)
   3. Count Divisors Nested Loop (O(N log N))
   4. Complexity Race & Mathematical Proof Helpers
   ========================================================================== */
(function (global) {
  'use strict';

  const PrimeLab = (global.PrimeLab = global.PrimeLab || {});

  const PRIME_COLORS = {
    2: '#2563eb',
    3: '#9333ea',
    5: '#d97706',
    7: '#0d9488',
    11: '#e11d48',
    13: '#4f46e5',
    17: '#059669',
    19: '#ea580c'
  };

  function getPrimeColor(p) {
    if (PRIME_COLORS[p]) return PRIME_COLORS[p];
    const palette = ['#2563eb', '#9333ea', '#d97706', '#0d9488', '#e11d48', '#4f46e5', '#059669', '#ea580c'];
    return palette[p % palette.length];
  }

  function isPrimeNum(n) {
    if (n < 2) return false;
    if (n === 2) return true;
    if (n % 2 === 0) return false;
    for (let d = 3; d * d <= n; d += 2) {
      if (n % d === 0) return false;
    }
    return true;
  }

  const SUPERSCRIPTS = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  function toSup(num) {
    return String(num).split('').map((c) => SUPERSCRIPTS[c] || c).join('');
  }

  function factorize(n) {
    if (n < 2) return [];
    const factors = [];
    let rem = n;
    for (let d = 2; d * d <= rem; d++) {
      if (rem % d === 0) {
        let exp = 0;
        while (rem % d === 0) {
          rem /= d;
          exp++;
        }
        factors.push({ prime: d, exp });
      }
    }
    if (rem > 1) factors.push({ prime: rem, exp: 1 });
    return factors;
  }

  function formatFactorization(n) {
    if (n < 2) return `${n} has no prime factorization`;
    const factors = factorize(n);
    if (factors.length === 1 && factors[0].exp === 1) return `${n} is prime`;
    return factors
      .map((f) => (f.exp > 1 ? `${f.prime}${toSup(f.exp)}` : `${f.prime}`))
      .join(' × ');
  }

  function getDivisors(n) {
    const small = [];
    const large = [];
    for (let d = 1; d * d <= n; d++) {
      if (n % d === 0) {
        small.push(d);
        if (d !== n / d) large.push(n / d);
      }
    }
    return small.concat(large.reverse());
  }

  function getFactorPairs(n) {
    const pairs = [];
    for (let d = 1; d * d <= n; d++) {
      if (n % d === 0) {
        pairs.push([d, n / d]);
      }
    }
    return pairs;
  }

  /* ------------------------------------------------------------------------
     1. Whiteboard Sieve Snapshot Builder
     ------------------------------------------------------------------------ */
  function buildWhiteboardSteps(N, mode) {
    const optimal = mode !== 'naive';
    const steps = [];
    const states = Array(N + 1).fill('init'); // 'init' | 'confirmed' | 'composite'
    const crossedBy = Array(N + 1).fill(null); // null | 'base' | number
    const sievingCounts = new Map();
    const primesFound = [];
    let compositesCount = 0;
    let opsCount = 0;
    let opsSaved = 0;

    const snap = (opts = {}) => {
      steps.push({
        states: states.slice(),
        crossedBy: crossedBy.slice(),
        current: opts.current ?? null,
        justMarked: opts.justMarked ?? null,
        i2Target: opts.i2Target ?? null,
        redundantHit: opts.redundantHit ?? null,
        activePrime: opts.activePrime ?? null,
        sievingPrimes: Array.from(sievingCounts.entries()).map(([p, count]) => ({ p, count })),
        primesFound: primesFound.slice(),
        compositesCount,
        opsCount,
        opsSaved,
        phase: opts.phase || 'sieve',
        msg: opts.msg || ''
      });
    };

    // Step 0: Initial whiteboard assumption
    snap({
      phase: 'init',
      msg: `Initial Assumption: All numbers <strong>0–${N}</strong> start green (assumed prime). Press <strong>Play</strong> or <strong>Step</strong>.`
    });

    // Step 1: 0 and 1 are not prime
    states[0] = 'composite';
    states[1] = 'composite';
    crossedBy[0] = 'base';
    crossedBy[1] = 'base';
    opsCount += 2;
    snap({
      justMarked: [0, 1],
      phase: 'init',
      msg: '<strong>0 and 1</strong> are neither prime nor composite — mark them red.'
    });

    let tailBannerEmitted = false;
    const sqrtLimit = Math.floor(Math.sqrt(N));

    for (let p = 2; p <= N; p++) {
      if (optimal && p * p > N && !tailBannerEmitted) {
        tailBannerEmitted = true;
        snap({
          current: p,
          phase: 'tail',
          msg: `<strong>p = ${p}</strong>: ${p}² = ${p * p} &gt; ${N} (passed ⌊√${N}⌋ = ${sqrtLimit}). Every remaining green number is <strong>guaranteed prime</strong>!`
        });
      }

      if (optimal && p * p > N) {
        if (states[p] !== 'composite') {
          states[p] = 'confirmed';
          primesFound.push(p);
          opsCount++;
          snap({
            current: p,
            phase: 'tail',
            msg: `<strong>${p}</strong> is uncrossed past √${N} → confirmed <strong>prime</strong>!`
          });
        }
        continue;
      }

      // Focus on p
      opsCount++;
      snap({
        current: p,
        phase: 'sieve',
        msg: `Checking <strong>${p}</strong>...`
      });

      if (states[p] !== 'composite') {
        states[p] = 'confirmed';
        primesFound.push(p);
        if (!sievingCounts.has(p)) sievingCounts.set(p, 0);

        // Calculate multiples skipped by starting at p^2
        if (optimal && p > 2) {
          for (let k = 2; k < p && k * p <= N; k++) {
            opsSaved++;
          }
        }

        const startM = optimal ? p * p : 2 * p;
        const startNote =
          optimal && p * p <= N
            ? `Starting at <strong>${p}² = ${p * p}</strong> (smaller multiples already crossed!).`
            : startM <= N
              ? `Marking multiples from <strong>${startM}</strong>.`
              : `No multiples ≤ ${N}.`;

        snap({
          current: p,
          activePrime: p,
          i2Target: optimal && p * p <= N ? p * p : null,
          phase: 'sieve',
          msg: `<strong>${p}</strong> is prime! ${startNote}`
        });

        for (let m = startM; m <= N; m += p) {
          opsCount++;
          if (states[m] !== 'composite') {
            states[m] = 'composite';
            crossedBy[m] = p;
            compositesCount++;
            sievingCounts.set(p, sievingCounts.get(p) + 1);
            snap({
              current: p,
              activePrime: p,
              justMarked: m,
              phase: 'sieve',
              msg: `<strong>${m}</strong> = ${p} × ${m / p} → crossed out by <strong>${p}</strong>.`
            });
          } else {
            // Only reached in naive mode (or shows redundant work!)
            snap({
              current: p,
              activePrime: p,
              redundantHit: m,
              phase: 'sieve',
              msg: `<strong>${m}</strong> (${p} × ${m / p}) was already crossed by <strong>${crossedBy[m]}</strong> — redundant work!`
            });
          }
        }
      } else {
        snap({
          current: p,
          phase: 'sieve',
          msg: `<strong>${p}</strong> is already crossed out (multiple of ${crossedBy[p]}) — skip.`
        });
      }
    }

    const density = ((primesFound.length / (N + 1)) * 100).toFixed(1);
    snap({
      phase: 'done',
      msg: `Done! Found <strong>${primesFound.length} primes</strong> ≤ ${N} (${density}% density) in <strong>${opsCount}</strong> steps.`
    });

    return steps;
  }

  /* ------------------------------------------------------------------------
     2. Live Code Dry Run Snapshot Builder
     ------------------------------------------------------------------------ */
  function buildDryRunSteps(N, variant) {
    const optimal = variant !== 'naive';
    const steps = [];
    const arr = Array(N + 1).fill(null);
    const list = [];
    let ops = 0;

    const snap = (lineKey, msg, opts = {}) => {
      steps.push({
        lineKey,
        msg,
        arr: arr.slice(),
        list: list.slice(),
        i: opts.i ?? null,
        j: opts.j ?? null,
        cond: opts.cond ?? '—',
        pulse: opts.pulse ?? null,
        redundant: opts.redundant ?? false,
        phase: opts.phase || 'Init',
        milestone: opts.milestone || null,
        ops
      });
    };

    snap('alloc', `Create <strong>isPrime</strong> boolean array of size <strong>n + 1 = ${N + 1}</strong> (indices 0 to ${N}).`, {
      phase: 'Init',
      milestone: 'init'
    });

    arr.fill(true);
    ops += N + 1;
    snap('fillTrue', 'Assume every number is prime: fill <strong>isPrime[]</strong> with <strong>true</strong>.', {
      phase: 'Init'
    });

    arr[0] = false;
    ops++;
    snap('set0', 'Mark <strong>isPrime[0] = false</strong> (0 is not prime).', {
      pulse: 0,
      phase: 'Init'
    });

    arr[1] = false;
    ops++;
    snap('set1', 'Mark <strong>isPrime[1] = false</strong> (1 is not prime).', {
      pulse: 1,
      phase: 'Init'
    });

    let lastCheckedI = 2;
    for (let i = 2; optimal ? i * i <= N : i <= N; i++) {
      lastCheckedI = i + 1;
      ops++;
      const condText = optimal ? `${i * i} ≤ ${N} ✅` : `${i} ≤ ${N} ✅`;
      const loopMsg = optimal
        ? `Outer loop: <strong>i = ${i}</strong>. Check <strong>${i} × ${i} = ${i * i} ≤ ${N}</strong> ✅`
        : `Outer loop: <strong>i = ${i}</strong>. Check <strong>${i} ≤ ${N}</strong> ✅`;

      snap('outerLoop', loopMsg, {
        i,
        cond: condText,
        phase: 'Sieving',
        milestone: `i=${i}`
      });

      ops++;
      if (arr[i]) {
        snap('ifPrime', `<strong>isPrime[${i}]</strong> is <strong>true</strong>! Enter inner loop to cross multiples.`, {
          i,
          cond: `isPrime[${i}] == true`,
          phase: 'Sieving'
        });

        const startJ = optimal ? i * i : 2 * i;
        for (let j = startJ; j <= N; j += i) {
          ops++;
          const startHint = optimal ? `i² = ${i * i}` : `2·i = ${2 * i}`;
          snap('innerLoop', `Inner loop: <strong>j = ${j}</strong> (starts at ${startHint}, steps by +${i}).`, {
            i,
            j,
            cond: `${j} ≤ ${N} ✅`,
            phase: 'Sieving'
          });

          const wasFalse = arr[j] === false;
          arr[j] = false;
          ops++;
          snap(
            'markFalse',
            wasFalse
              ? `Set <strong>isPrime[${j}] = false</strong> (already false — redundant write!).`
              : `Set <strong>isPrime[${j}] = false</strong>.`,
            {
              i,
              j,
              cond: wasFalse ? `redundant ${j}` : `marked ${j}`,
              pulse: j,
              redundant: wasFalse,
              phase: 'Sieving'
            }
          );
        }
      } else {
        snap('ifPrime', `<strong>isPrime[${i}]</strong> is already <strong>false</strong> — skip!`, {
          i,
          cond: `isPrime[${i}] == false`,
          phase: 'Sieving'
        });
      }
    }

    // Show outer loop termination check
    ops++;
    const exitExpr = optimal
      ? `${lastCheckedI} × ${lastCheckedI} = ${lastCheckedI * lastCheckedI} ≤ ${N}`
      : `${lastCheckedI} ≤ ${N}`;
    snap('outerLoop', `Termination check: <strong>i = ${lastCheckedI}</strong>. <strong>${exitExpr}</strong> is <strong>false</strong> ❌ — exit outer loop!`, {
      i: lastCheckedI,
      cond: optimal ? `${lastCheckedI * lastCheckedI} ≤ ${N} ❌` : `${lastCheckedI} ≤ ${N} ❌`,
      phase: 'Exit Loop',
      milestone: 'exit'
    });

    snap('initList', 'Create empty <strong>prime</strong> list to collect all remaining prime indices.', {
      phase: 'Collect',
      milestone: 'collect'
    });

    for (let i = 2; i <= N; i++) {
      ops++;
      snap('collectLoop', `Collect loop: check index <strong>i = ${i}</strong>.`, {
        i,
        cond: `${i} ≤ ${N} ✅`,
        phase: 'Collect'
      });

      if (arr[i]) {
        list.push(i);
        ops++;
        snap('collectAdd', `<strong>isPrime[${i}]</strong> is <strong>true</strong> → append <strong>${i}</strong> to <strong>prime</strong>!`, {
          i,
          cond: `add(${i})`,
          pulse: i,
          phase: 'Collect'
        });
      } else {
        snap('collectIf', `<strong>isPrime[${i}]</strong> is <strong>false</strong> — skip ${i}.`, {
          i,
          cond: 'skip',
          phase: 'Collect'
        });
      }
    }

    snap('returnRes', `Done! Return <strong>prime = [${list.join(', ')}]</strong> (${list.length} primes).`, {
      phase: 'Returned',
      milestone: 'done'
    });

    return steps;
  }

  /* ------------------------------------------------------------------------
     3. Count Divisors Snapshot Builder (O(N log N))
     ------------------------------------------------------------------------ */
  function buildDivisorsSteps(N) {
    const steps = [];
    const count = Array(N + 1).fill(0);
    const divs = Array.from({ length: N + 1 }, () => []);
    let hits = 0;

    const snap = (lineKey, msg, opts = {}) => {
      steps.push({
        lineKey,
        msg,
        count: count.slice(),
        divs: divs.map((d) => d.slice()),
        i: opts.i ?? null,
        j: opts.j ?? null,
        pulse: opts.pulse ?? null,
        hits,
        done: Boolean(opts.done),
        isNewI: Boolean(opts.isNewI)
      });
    };

    snap('alloc', `Create <strong>count[]</strong> initialized to all <strong>0</strong>s (indices 1 to ${N}).`);

    for (let i = 1; i <= N; i++) {
      snap('outerLoop', `Outer loop: <strong>i = ${i}</strong>. Add <strong>+1</strong> to every multiple of <strong>${i}</strong>.`, {
        i,
        isNewI: true
      });

      for (let j = i; j <= N; j += i) {
        snap('innerLoop', `Inner loop: <strong>j = ${j}</strong> (jumping by +${i}).`, {
          i,
          j
        });

        count[j]++;
        divs[j].push(i);
        hits++;
        snap('incCount', `<strong>count[${j}]++</strong> → now <strong>${count[j]}</strong> (divisible by ${i}).`, {
          i,
          j,
          pulse: j
        });
      }
    }

    const primes = [];
    for (let k = 2; k <= N; k++) {
      if (count[k] === 2) primes.push(k);
    }

    snap(
      'returnRes',
      `Done! Total inner-loop updates = <strong>${hits}</strong> (Harmonic sum ≈ N·H_N). Numbers with <strong>exactly 2 divisors</strong> are primes: <strong>[${primes.join(', ')}]</strong>!`,
      { done: true }
    );

    return steps;
  }

  /* ------------------------------------------------------------------------
     4. Smallest Prime Factor (SPF) Snapshot Builder & O(log N) Factorization
     ------------------------------------------------------------------------ */
  function buildSpfSteps(N) {
    const steps = [];
    const spf = Array(N + 1).fill(0);
    const state = Array(N + 1).fill(''); // '' | 'is-prime' | 'is-updated' | 'is-protected'
    let updates = 0;
    let skips = 0;

    const snap = (lineKey, msg, opts = {}) => {
      steps.push({
        lineKey,
        msg,
        spf: spf.slice(),
        state: state.slice(),
        i: opts.i ?? null,
        j: opts.j ?? null,
        pulse: opts.pulse ?? null,
        guardCond: opts.guardCond ?? '—',
        updates,
        skips,
        done: Boolean(opts.done),
        isNewI: Boolean(opts.isNewI),
        protectedIdx: opts.protectedIdx ?? null
      });
    };

    snap('alloc', `Create <strong>int[] spf</strong> of size <strong>N + 1 = ${N + 1}</strong>.`);

    for (let i = 2; i <= N; i++) spf[i] = i;
    snap('initLoop', `Initialize <strong>spf[i] = i</strong> for all numbers from <strong>2 to ${N}</strong> (each assumes itself as SPF).`);

    let lastI = 2;
    for (let i = 2; i * i <= N; i++) {
      lastI = i + 1;
      snap('outerLoop', `Outer loop: <strong>i = ${i}</strong> (${i}×${i} = ${i * i} ≤ ${N} ✅).`, {
        i,
        guardCond: `${i * i} ≤ ${N} ✅`,
        isNewI: true
      });

      if (spf[i] === i) {
        state[i] = 'is-prime';
        snap('ifPrime', `<strong>spf[${i}] == ${i}</strong> → <strong>${i}</strong> is prime! Check multiples from ${i}² = ${i * i}.`, {
          i,
          pulse: i,
          guardCond: `spf[${i}] == ${i} ✅`
        });

        for (let j = i * i; j <= N; j += i) {
          snap('innerLoop', `Inner loop: <strong>j = ${j}</strong> (multiple of ${i}).`, {
            i,
            j,
            guardCond: `${j} ≤ ${N} ✅`
          });

          if (spf[j] === j) {
            spf[j] = i;
            state[j] = 'is-updated';
            updates++;
            snap('setSpf', `<strong>spf[${j}] == ${j}</strong> (unmarked) → set <strong>spf[${j}] = ${i}</strong>.`, {
              i,
              j,
              pulse: j,
              guardCond: `spf[${j}] == ${j} ✅`
            });
          } else {
            skips++;
            snap('ifUnmarked', `<strong>spf[${j}]</strong> is already <strong>${spf[j]}</strong> — do not overwrite!`, {
              i,
              j,
              protectedIdx: j,
              guardCond: `spf[${j}]=${spf[j]} ≠ ${j} 🛡️`
            });
          }
        }
      } else {
        snap('ifPrime', `<strong>spf[${i}] = ${spf[i]} ≠ ${i}</strong> — ${i} is composite, skip!`, {
          i,
          guardCond: `spf[${i}] != ${i} ⏭`
        });
      }
    }

    snap('outerLoop', `Exit outer loop: <strong>i = ${lastI}</strong> has <strong>${lastI * lastI} &gt; ${N}</strong> ❌.`, {
      i: lastI,
      guardCond: `${lastI * lastI} ≤ ${N} ❌`
    });

    for (let k = 2; k <= N; k++) {
      if (spf[k] === k) state[k] = 'is-prime';
    }

    snap('returnRes', `Done! <strong>spf[2..${N}] = [${spf.slice(2).join(', ')}]</strong>. Click any cell below to factorize in <strong>O(log N)</strong>!`, {
      done: true,
      guardCond: 'Complete ✅'
    });

    return steps;
  }

  function computeFullSpf(N) {
    const spf = Array(N + 1).fill(0);
    for (let i = 2; i <= N; i++) spf[i] = i;
    for (let i = 2; i * i <= N; i++) {
      if (spf[i] === i) {
        for (let j = i * i; j <= N; j += i) {
          if (spf[j] === j) spf[j] = i;
        }
      }
    }
    return spf;
  }

  function traceSpfFactorization(num, spfArr) {
    const chain = [];
    const primes = [];
    let x = num;
    while (x > 1 && spfArr[x] > 0) {
      const p = spfArr[x];
      const nextX = x / p;
      chain.push({ x, p, nextX });
      primes.push(p);
      x = nextX;
    }
    return { num, chain, primes };
  }

  function buildCountFactorsSteps(startN) {
    const targetN = Math.max(2, Math.min(200, Math.round(startN || 12)));
    const spf = computeFullSpf(targetN);
    const steps = [];
    let N = targetN;
    let ans = 1;
    const parts = [];
    const expSummary = [];

    const snap = (lineKey, msg, opts = {}) => {
      steps.push({
        lineKey,
        msg,
        startN: targetN,
        N,
        ans,
        x: opts.x ?? '—',
        cnt: opts.cnt ?? '—',
        formula: opts.formula ?? `ans = ${ans}`,
        pulse: opts.pulse ?? null,
        parts: parts.slice(),
        expSummary: expSummary.slice(),
        done: Boolean(opts.done),
        divisors: opts.done ? getDivisors(targetN) : []
      });
    };

    snap('initAns', `Initialize <strong>ans = 1</strong>. Start with <strong>N = ${targetN}</strong>.`, { pulse: 'mAns' });

    while (N > 1) {
      const x = spf[N];
      let cnt = 0;
      snap('getX', `<strong>N = ${N} &gt; 1</strong> → grab smallest prime factor <strong>x = spf[${N}] = ${x}</strong>.`, {
        x,
        cnt: 0,
        pulse: 'mX'
      });

      while (N % x === 0) {
        cnt++;
        const oldN = N;
        N = N / x;
        snap('divN', `<strong>${oldN} % ${x} == 0</strong> → <strong>cnt = ${cnt}</strong>, update <strong>N = ${oldN} / ${x} = ${N}</strong>.`, {
          x,
          cnt,
          pulse: 'mN'
        });
      }

      const prevAns = ans;
      ans = ans * (cnt + 1);
      parts.push(`(${cnt} + 1)`);
      expSummary.push(cnt > 1 ? `${x}${toSup(cnt)}` : `${x}`);
      snap('mulAns', `Multiply: <strong>ans = ${prevAns} × (${cnt} + 1) = ${ans}</strong>.`, {
        x,
        cnt,
        formula: `ans = ${parts.join(' × ')} = ${ans}`,
        pulse: 'mAns'
      });
    }

    const divs = getDivisors(targetN);
    snap(
      'returnAns',
      `<strong>N = 1</strong> — exit loop! Return <strong>ans = ${ans}</strong> (${divs.length} divisors of ${targetN}: <strong>${divs.join(', ')}</strong>).`,
      {
        formula: `Final Answer: ${ans}  (${targetN} = ${expSummary.join(' × ')})`,
        pulse: 'mAns',
        done: true
      }
    );

    return steps;
  }

  /* ------------------------------------------------------------------------
     5. Prime Factorization Division Ladder Builder
     ------------------------------------------------------------------------ */
  function formatExpSummary(factors) {
    const counts = new Map();
    factors.forEach((f) => counts.set(f, (counts.get(f) || 0) + 1));
    const expStr = Array.from(counts.entries())
      .map(([b, e]) => (e > 1 ? `${b}${toSup(e)}` : `${b}`))
      .join(' × ');
    const expCaret = Array.from(counts.entries())
      .map(([b, e]) => `${b}^${e}`)
      .join(' × ');
    let divTotal = 1;
    const divTerms = Array.from(counts.values()).map((e) => {
      divTotal *= e + 1;
      return `(${e}+1)`;
    });
    return {
      expStr,
      expCaret,
      divisorCount: divTotal,
      divisorFormula: divTerms.length ? `${divTerms.join(' × ')} = ${divTotal}` : '1'
    };
  }

  function buildLadderSteps(startN, variant) {
    const optimal = variant !== 'basic';
    const n = Math.max(2, Math.min(10000, Math.round(startN || 48)));
    const steps = [];
    const rows = [];
    const factors = [];
    let cur = n;
    let checks = 0;

    const snap = (lineKey, msg, opts = {}) => {
      const summary = formatExpSummary(factors);
      steps.push({
        lineKey,
        msg,
        n,
        cur,
        d: opts.d ?? null,
        rows: rows.map((r) => ({ ...r })),
        factors: factors.slice(),
        checks,
        done: Boolean(opts.done),
        ...summary
      });
    };

    snap('initList', `Initialize empty <strong>factors</strong> list for <strong>n = ${n}</strong>.`, { d: 2 });

    if (optimal) {
      let skippedStart = null;
      let skippedEnd = null;
      let d = 2;

      const flushSkipped = () => {
        if (skippedStart !== null) {
          const rangeText = skippedStart === skippedEnd ? `${skippedStart}` : `${skippedStart}..${skippedEnd}`;
          snap('outerFor', `Tested <strong>d = ${rangeText}</strong> — not divisible by ${cur}, advance d.`, {
            d: skippedEnd
          });
          skippedStart = null;
          skippedEnd = null;
        }
      };

      for (; d * d <= cur; d++) {
        checks++;
        if (cur % d === 0) {
          flushSkipped();
          snap('whileDiv', `Check <strong>${cur} % ${d} == 0</strong> ✅ — ${d} divides ${cur}!`, { d });
          while (cur % d === 0) {
            rows.push({ div: d, num: cur });
            factors.push(d);
            const nextVal = cur / d;
            snap('record', `<strong>${cur} ÷ ${d} = ${nextVal}</strong> — record prime factor <strong>${d}</strong>.`, { d });
            cur = nextVal;
            checks++;
          }
        } else {
          if (skippedStart === null) skippedStart = d;
          skippedEnd = d;
        }
      }
      flushSkipped();

      if (cur > 1) {
        snap('tailCheck', `Loop ends because <strong>${d}² = ${d * d} &gt; ${cur}</strong>. Remaining <strong>n = ${cur} &gt; 1</strong> must be prime!`, { d });
        rows.push({ div: cur, num: cur });
        factors.push(cur);
        cur = 1;
        snap('tailAdd', `<strong>${rows[rows.length - 1].num} ÷ ${rows[rows.length - 1].num} = 1</strong> — append remaining prime <strong>${rows[rows.length - 1].div}</strong>.`, {
          d: rows[rows.length - 1].div
        });
      }
    } else {
      let d = 2;
      let skippedStart = null;
      let skippedEnd = null;

      const flushSkipped = () => {
        if (skippedStart !== null) {
          const rangeText = skippedStart === skippedEnd ? `${skippedStart}` : `${skippedStart}..${skippedEnd}`;
          snap('incD', `<strong>${cur}</strong> not divisible by <strong>${rangeText}</strong> — increment d to <strong>${skippedEnd + 1}</strong>.`, {
            d: skippedEnd + 1
          });
          skippedStart = null;
          skippedEnd = null;
        }
      };

      while (cur > 1) {
        checks++;
        if (cur % d === 0) {
          flushSkipped();
          snap('checkDiv', `Check <strong>${cur} % ${d} == 0</strong> ✅ — divide by ${d}.`, { d });
          rows.push({ div: d, num: cur });
          factors.push(d);
          const nextVal = cur / d;
          snap('record', `<strong>${cur} ÷ ${d} = ${nextVal}</strong> — record prime factor <strong>${d}</strong>.`, { d });
          cur = nextVal;
        } else {
          if (skippedStart === null) skippedStart = d;
          skippedEnd = d;
          d++;
        }
      }
      flushSkipped();
    }

    rows.push({ div: '·', num: 1, final: true });
    const doneSummary = formatExpSummary(factors);
    snap('returnRes', `Reached <strong>1</strong>! Done: <strong>${n} = ${doneSummary.expStr}</strong> (${checks} modulo check${checks === 1 ? '' : 's'}).`, {
      done: true
    });

    return steps;
  }

  /* ------------------------------------------------------------------------
     6. Complexity Race Benchmark Runner
     ------------------------------------------------------------------------ */
  function runComplexityRace(N) {
    // 1. Brute Force O(N^2) — cap actual tight loop at N<=15000 for snappy UI, exact formula above
    let bruteOps = 0;
    const t0 = performance.now();
    if (N <= 30000) {
      for (let x = 2; x <= N; x++) {
        for (let d = 2; d < x; d++) {
          bruteOps++;
          if (x % d === 0) break;
        }
      }
    } else {
      // Exact loop break count by counting smallest prime factor (SPF) in O(N log log N)
      const spf = new Int32Array(N + 1);
      for (let i = 2; i <= N; i++) {
        if (spf[i] === 0) {
          for (let j = i; j <= N; j += i) {
            if (spf[j] === 0) spf[j] = i;
          }
        }
      }
      for (let x = 2; x <= N; x++) {
        bruteOps += spf[x] === x ? Math.max(0, x - 2) : spf[x] - 1;
      }
    }
    const bruteMs = Math.max(0.05, performance.now() - t0);

    // 2. Trial Division O(N sqrt(N))
    let trialOps = 0;
    const t1 = performance.now();
    for (let x = 2; x <= N; x++) {
      for (let d = 2; d * d <= x; d++) {
        trialOps++;
        if (x % d === 0) break;
      }
    }
    const trialMs = Math.max(0.02, performance.now() - t1);

    // 3. Harmonic / Naive Sieve O(N log N)
    let naiveOps = 0;
    const t2 = performance.now();
    const nArr = new Uint8Array(N + 1);
    nArr.fill(1);
    for (let i = 2; i <= N; i++) {
      naiveOps++;
      if (nArr[i]) {
        for (let j = 2 * i; j <= N; j += i) {
          naiveOps++;
          nArr[j] = 0;
        }
      }
    }
    const naiveMs = Math.max(0.01, performance.now() - t2);

    // 4. Optimized Sieve of Eratosthenes O(N log log N)
    let sieveOps = 0;
    let primeCount = 0;
    const t3 = performance.now();
    const sArr = new Uint8Array(N + 1);
    sArr.fill(1);
    sArr[0] = 0;
    sArr[1] = 0;
    for (let i = 2; i * i <= N; i++) {
      sieveOps++;
      if (sArr[i]) {
        for (let j = i * i; j <= N; j += i) {
          sieveOps++;
          sArr[j] = 0;
        }
      }
    }
    for (let i = 2; i <= N; i++) {
      if (sArr[i]) primeCount++;
    }
    const sieveMs = Math.max(0.01, performance.now() - t3);

    return {
      N,
      primeCount,
      results: [
        { id: 'brute', name: 'Brute Force Check', bigO: 'O(N²)', ops: bruteOps, ms: bruteMs, color: '#ef4444' },
        { id: 'trial', name: 'Trial Division (√x)', bigO: 'O(N √N)', ops: trialOps, ms: trialMs, color: '#f59e0b' },
        { id: 'naive', name: 'Naive Sieve (start 2i)', bigO: 'O(N log N)', ops: naiveOps, ms: naiveMs, color: '#38bdf8' },
        { id: 'sieve', name: 'Sieve of Eratosthenes (start i²)', bigO: 'O(N log log N)', ops: sieveOps, ms: sieveMs, color: '#22c55e' }
      ]
    };
  }

  PrimeLab.Engine = {
    getPrimeColor,
    isPrimeNum,
    factorize,
    formatFactorization,
    getDivisors,
    getFactorPairs,
    buildWhiteboardSteps,
    buildDryRunSteps,
    buildDivisorsSteps,
    buildSpfSteps,
    computeFullSpf,
    traceSpfFactorization,
    buildCountFactorsSteps,
    buildLadderSteps,
    runComplexityRace
  };
})(window);
