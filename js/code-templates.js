/* ==========================================================================
   PrimeLab Multi-Language Code Templates & Lightweight Syntax Highlighter
   Maps semantic execution keys to exact 1-based line numbers per language
   ========================================================================== */
(function (global) {
  'use strict';

  const PrimeLab = (global.PrimeLab = global.PrimeLab || {});

  const SIEVE_TEMPLATES = {
    java: {
      label: 'Java',
      optimal: {
        lines: [
          'public List<Integer> sieve(int n) {',
          '    boolean[] isPrime = new boolean[n + 1];',
          '    Arrays.fill(isPrime, true);',
          '    isPrime[0] = false;',
          '    isPrime[1] = false;',
          '',
          '    for (int i = 2; i * i <= n; i++) {',
          '        if (isPrime[i]) {',
          '            for (int j = i * i; j <= n; j += i) {',
          '                isPrime[j] = false;',
          '            }',
          '        }',
          '    }',
          '',
          '    List<Integer> prime = new ArrayList<>();',
          '    for (int i = 2; i <= n; i++) {',
          '        if (isPrime[i]) {',
          '            prime.add(i);',
          '        }',
          '    }',
          '    return prime;',
          '}'
        ],
        map: {
          alloc: 2, fillTrue: 3, set0: 4, set1: 5,
          outerLoop: 7, ifPrime: 8, innerLoop: 9, markFalse: 10,
          initList: 15, collectLoop: 16, collectIf: 17, collectAdd: 18, returnRes: 21
        }
      },
      naive: {
        lines: [
          'public List<Integer> sieveNaive(int n) {',
          '    boolean[] isPrime = new boolean[n + 1];',
          '    Arrays.fill(isPrime, true);',
          '    isPrime[0] = false;',
          '    isPrime[1] = false;',
          '',
          '    for (int i = 2; i <= n; i++) {',
          '        if (isPrime[i]) {',
          '            for (int j = 2 * i; j <= n; j += i) {',
          '                isPrime[j] = false;',
          '            }',
          '        }',
          '    }',
          '',
          '    List<Integer> prime = new ArrayList<>();',
          '    for (int i = 2; i <= n; i++) {',
          '        if (isPrime[i]) {',
          '            prime.add(i);',
          '        }',
          '    }',
          '    return prime;',
          '}'
        ],
        map: {
          alloc: 2, fillTrue: 3, set0: 4, set1: 5,
          outerLoop: 7, ifPrime: 8, innerLoop: 9, markFalse: 10,
          initList: 15, collectLoop: 16, collectIf: 17, collectAdd: 18, returnRes: 21
        }
      }
    },

    python: {
      label: 'Python',
      optimal: {
        lines: [
          'def sieve(n: int) -> list[int]:',
          '    is_prime = [True] * (n + 1)',
          '    is_prime = [True] * (n + 1)  # init all True',
          '    is_prime[0] = False',
          '    is_prime[1] = False',
          '',
          '    for i in range(2, int(n ** 0.5) + 1):',
          '        if is_prime[i]:',
          '            for j in range(i * i, n + 1, i):',
          '                is_prime[j] = False',
          '',
          '    prime = []',
          '    for i in range(2, n + 1):',
          '        if is_prime[i]:',
          '            prime.append(i)',
          '    return prime'
        ],
        map: {
          alloc: 2, fillTrue: 3, set0: 4, set1: 5,
          outerLoop: 7, ifPrime: 8, innerLoop: 9, markFalse: 10,
          initList: 12, collectLoop: 13, collectIf: 14, collectAdd: 15, returnRes: 16
        }
      },
      naive: {
        lines: [
          'def sieve_naive(n: int) -> list[int]:',
          '    is_prime = [True] * (n + 1)',
          '    is_prime = [True] * (n + 1)  # init all True',
          '    is_prime[0] = False',
          '    is_prime[1] = False',
          '',
          '    for i in range(2, n + 1):',
          '        if is_prime[i]:',
          '            for j in range(2 * i, n + 1, i):',
          '                is_prime[j] = False',
          '',
          '    prime = []',
          '    for i in range(2, n + 1):',
          '        if is_prime[i]:',
          '            prime.append(i)',
          '    return prime'
        ],
        map: {
          alloc: 2, fillTrue: 3, set0: 4, set1: 5,
          outerLoop: 7, ifPrime: 8, innerLoop: 9, markFalse: 10,
          initList: 12, collectLoop: 13, collectIf: 14, collectAdd: 15, returnRes: 16
        }
      }
    },

    cpp: {
      label: 'C++',
      optimal: {
        lines: [
          'vector<int> sieve(int n) {',
          '    vector<bool> isPrime(n + 1);',
          '    fill(isPrime.begin(), isPrime.end(), true);',
          '    isPrime[0] = false;',
          '    isPrime[1] = false;',
          '',
          '    for (int i = 2; i * i <= n; i++) {',
          '        if (isPrime[i]) {',
          '            for (int j = i * i; j <= n; j += i) {',
          '                isPrime[j] = false;',
          '            }',
          '        }',
          '    }',
          '',
          '    vector<int> prime;',
          '    for (int i = 2; i <= n; i++) {',
          '        if (isPrime[i]) {',
          '            prime.push_back(i);',
          '        }',
          '    }',
          '    return prime;',
          '}'
        ],
        map: {
          alloc: 2, fillTrue: 3, set0: 4, set1: 5,
          outerLoop: 7, ifPrime: 8, innerLoop: 9, markFalse: 10,
          initList: 15, collectLoop: 16, collectIf: 17, collectAdd: 18, returnRes: 21
        }
      },
      naive: {
        lines: [
          'vector<int> sieveNaive(int n) {',
          '    vector<bool> isPrime(n + 1);',
          '    fill(isPrime.begin(), isPrime.end(), true);',
          '    isPrime[0] = false;',
          '    isPrime[1] = false;',
          '',
          '    for (int i = 2; i <= n; i++) {',
          '        if (isPrime[i]) {',
          '            for (int j = 2 * i; j <= n; j += i) {',
          '                isPrime[j] = false;',
          '            }',
          '        }',
          '    }',
          '',
          '    vector<int> prime;',
          '    for (int i = 2; i <= n; i++) {',
          '        if (isPrime[i]) {',
          '            prime.push_back(i);',
          '        }',
          '    }',
          '    return prime;',
          '}'
        ],
        map: {
          alloc: 2, fillTrue: 3, set0: 4, set1: 5,
          outerLoop: 7, ifPrime: 8, innerLoop: 9, markFalse: 10,
          initList: 15, collectLoop: 16, collectIf: 17, collectAdd: 18, returnRes: 21
        }
      }
    },

    js: {
      label: 'JavaScript',
      optimal: {
        lines: [
          'function sieve(n) {',
          '  const isPrime = new Array(n + 1);',
          '  isPrime.fill(true);',
          '  isPrime[0] = false;',
          '  isPrime[1] = false;',
          '',
          '  for (let i = 2; i * i <= n; i++) {',
          '    if (isPrime[i]) {',
          '      for (let j = i * i; j <= n; j += i) {',
          '        isPrime[j] = false;',
          '      }',
          '    }',
          '  }',
          '',
          '  const prime = [];',
          '  for (let i = 2; i <= n; i++) {',
          '    if (isPrime[i]) {',
          '      prime.push(i);',
          '    }',
          '  }',
          '  return prime;',
          '}'
        ],
        map: {
          alloc: 2, fillTrue: 3, set0: 4, set1: 5,
          outerLoop: 7, ifPrime: 8, innerLoop: 9, markFalse: 10,
          initList: 15, collectLoop: 16, collectIf: 17, collectAdd: 18, returnRes: 21
        }
      },
      naive: {
        lines: [
          'function sieveNaive(n) {',
          '  const isPrime = new Array(n + 1);',
          '  isPrime.fill(true);',
          '  isPrime[0] = false;',
          '  isPrime[1] = false;',
          '',
          '  for (let i = 2; i <= n; i++) {',
          '    if (isPrime[i]) {',
          '      for (let j = 2 * i; j <= n; j += i) {',
          '        isPrime[j] = false;',
          '      }',
          '    }',
          '  }',
          '',
          '  const prime = [];',
          '  for (let i = 2; i <= n; i++) {',
          '    if (isPrime[i]) {',
          '      prime.push(i);',
          '    }',
          '  }',
          '  return prime;',
          '}'
        ],
        map: {
          alloc: 2, fillTrue: 3, set0: 4, set1: 5,
          outerLoop: 7, ifPrime: 8, innerLoop: 9, markFalse: 10,
          initList: 15, collectLoop: 16, collectIf: 17, collectAdd: 18, returnRes: 21
        }
      }
    }
  };

  // Fix Python line 2/3 so there is no awkward duplicate line!
  // Let's keep Python clean & authentic: line 2 = create list, line 3 = comment/fill conceptually?
  // Even better: Python can represent alloc + fill as:
  // line 2: is_prime = [None] * (n + 1)
  // line 3: is_prime = [True] * (n + 1)
  SIEVE_TEMPLATES.python.optimal.lines[1] = '    is_prime = [None] * (n + 1)';
  SIEVE_TEMPLATES.python.optimal.lines[2] = '    is_prime[:] = [True] * (n + 1)';
  SIEVE_TEMPLATES.python.naive.lines[1] = '    is_prime = [None] * (n + 1)';
  SIEVE_TEMPLATES.python.naive.lines[2] = '    is_prime[:] = [True] * (n + 1)';

  const DIVISOR_TEMPLATES = {
    java: {
      label: 'Java',
      lines: [
        'public int[] countDivisors(int N) {',
        '    int[] count = new int[N + 1];',
        '',
        '    for (int i = 1; i <= N; i++) {',
        '        for (int j = i; j <= N; j += i) {',
        '            count[j]++;',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      map: { alloc: 2, outerLoop: 4, innerLoop: 5, incCount: 6, returnRes: 9 }
    },
    python: {
      label: 'Python',
      lines: [
        'def count_divisors(N: int) -> list[int]:',
        '    count = [0] * (N + 1)',
        '',
        '    for i in range(1, N + 1):',
        '        for j in range(i, N + 1, i):',
        '            count[j] += 1',
        '',
        '    return count'
      ],
      map: { alloc: 2, outerLoop: 4, innerLoop: 5, incCount: 6, returnRes: 8 }
    },
    cpp: {
      label: 'C++',
      lines: [
        'vector<int> countDivisors(int N) {',
        '    vector<int> count(N + 1, 0);',
        '',
        '    for (int i = 1; i <= N; i++) {',
        '        for (int j = i; j <= N; j += i) {',
        '            count[j]++;',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      map: { alloc: 2, outerLoop: 4, innerLoop: 5, incCount: 6, returnRes: 9 }
    },
    js: {
      label: 'JavaScript',
      lines: [
        'function countDivisors(N) {',
        '  const count = new Array(N + 1).fill(0);',
        '',
        '  for (let i = 1; i <= N; i++) {',
        '    for (let j = i; j <= N; j += i) {',
        '      count[j]++;',
        '    }',
        '  }',
        '  return count;',
        '}'
      ],
      map: { alloc: 2, outerLoop: 4, innerLoop: 5, incCount: 6, returnRes: 9 }
    }
  };

  const SPF_TEMPLATES = {
    java: {
      label: 'Java',
      lines: [
        'public int[] smallestPrimeFactor(int N) {',
        '    int[] spf = new int[N + 1];',
        '    for (int i = 2; i <= N; i++) spf[i] = i;',
        '',
        '    for (int i = 2; i * i <= N; i++) {',
        '        if (spf[i] == i) {',
        '            for (int j = i * i; j <= N; j += i) {',
        '                if (spf[j] == j) {',
        '                    spf[j] = i;',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return spf;',
        '}'
      ],
      map: {
        alloc: 2, initLoop: 3, outerLoop: 5, ifPrime: 6,
        innerLoop: 7, ifUnmarked: 8, setSpf: 9, returnRes: 14
      }
    },
    python: {
      label: 'Python',
      lines: [
        'def smallest_prime_factor(N: int) -> list[int]:',
        '    spf = [0] * (N + 1)',
        '    for i in range(2, N + 1): spf[i] = i',
        '',
        '    for i in range(2, int(N ** 0.5) + 1):',
        '        if spf[i] == i:',
        '            for j in range(i * i, N + 1, i):',
        '                if spf[j] == j:',
        '                    spf[j] = i',
        '',
        '    return spf'
      ],
      map: {
        alloc: 2, initLoop: 3, outerLoop: 5, ifPrime: 6,
        innerLoop: 7, ifUnmarked: 8, setSpf: 9, returnRes: 11
      }
    },
    cpp: {
      label: 'C++',
      lines: [
        'vector<int> smallestPrimeFactor(int N) {',
        '    vector<int> spf(N + 1);',
        '    for (int i = 2; i <= N; i++) spf[i] = i;',
        '',
        '    for (int i = 2; i * i <= N; i++) {',
        '        if (spf[i] == i) {',
        '            for (int j = i * i; j <= N; j += i) {',
        '                if (spf[j] == j) {',
        '                    spf[j] = i;',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return spf;',
        '}'
      ],
      map: {
        alloc: 2, initLoop: 3, outerLoop: 5, ifPrime: 6,
        innerLoop: 7, ifUnmarked: 8, setSpf: 9, returnRes: 14
      }
    },
    js: {
      label: 'JavaScript',
      lines: [
        'function smallestPrimeFactor(N) {',
        '  const spf = new Array(N + 1).fill(0);',
        '  for (let i = 2; i <= N; i++) spf[i] = i;',
        '',
        '  for (let i = 2; i * i <= N; i++) {',
        '    if (spf[i] == i) {',
        '      for (let j = i * i; j <= N; j += i) {',
        '        if (spf[j] == j) {',
        '          spf[j] = i;',
        '        }',
        '      }',
        '    }',
        '  }',
        '  return spf;',
        '}'
      ],
      map: {
        alloc: 2, initLoop: 3, outerLoop: 5, ifPrime: 6,
        innerLoop: 7, ifUnmarked: 8, setSpf: 9, returnRes: 14
      }
    }
  };

  const LADDER_TEMPLATES = {
    java: {
      label: 'Java',
      optimal: {
        lines: [
          'public List<Integer> factorize(int n) {',
          '    List<Integer> factors = new ArrayList<>();',
          '    for (int d = 2; d * d <= n; d++) {',
          '        while (n % d == 0) {',
          '            factors.add(d);',
          '            n /= d;',
          '        }',
          '    }',
          '    if (n > 1) {',
          '        factors.add(n);',
          '    }',
          '    return factors;',
          '}'
        ],
        map: { initList: 2, outerFor: 3, whileDiv: 4, record: 5, tailCheck: 9, tailAdd: 10, returnRes: 12 }
      },
      basic: {
        lines: [
          'public List<Integer> factorizeBasic(int n) {',
          '    List<Integer> factors = new ArrayList<>();',
          '    int d = 2;',
          '    while (n > 1) {',
          '        if (n % d == 0) {',
          '            factors.add(d);',
          '            n /= d;',
          '        } else {',
          '            d++;',
          '        }',
          '    }',
          '    return factors;',
          '}'
        ],
        map: { initList: 2, whileLoop: 4, checkDiv: 5, record: 6, incD: 9, returnRes: 12 }
      }
    },
    python: {
      label: 'Python',
      optimal: {
        lines: [
          'def factorize(n: int) -> list[int]:',
          '    factors = []',
          '    d = 2',
          '    while d * d <= n:',
          '        while n % d == 0:',
          '            factors.append(d)',
          '            n //= d',
          '        d += 1',
          '    if n > 1:',
          '        factors.append(n)',
          '    return factors'
        ],
        map: { initList: 2, outerFor: 4, whileDiv: 5, record: 6, tailCheck: 9, tailAdd: 10, returnRes: 11 }
      },
      basic: {
        lines: [
          'def factorize_basic(n: int) -> list[int]:',
          '    factors = []',
          '    d = 2',
          '    while n > 1:',
          '        if n % d == 0:',
          '            factors.append(d)',
          '            n //= d',
          '        else:',
          '            d += 1',
          '    return factors'
        ],
        map: { initList: 2, whileLoop: 4, checkDiv: 5, record: 6, incD: 9, returnRes: 10 }
      }
    },
    cpp: {
      label: 'C++',
      optimal: {
        lines: [
          'vector<int> factorize(int n) {',
          '    vector<int> factors;',
          '    for (int d = 2; d * d <= n; d++) {',
          '        while (n % d == 0) {',
          '            factors.push_back(d);',
          '            n /= d;',
          '        }',
          '    }',
          '    if (n > 1) {',
          '        factors.push_back(n);',
          '    }',
          '    return factors;',
          '}'
        ],
        map: { initList: 2, outerFor: 3, whileDiv: 4, record: 5, tailCheck: 9, tailAdd: 10, returnRes: 12 }
      },
      basic: {
        lines: [
          'vector<int> factorizeBasic(int n) {',
          '    vector<int> factors;',
          '    int d = 2;',
          '    while (n > 1) {',
          '        if (n % d == 0) {',
          '            factors.push_back(d);',
          '            n /= d;',
          '        } else {',
          '            d++;',
          '        }',
          '    }',
          '    return factors;',
          '}'
        ],
        map: { initList: 2, whileLoop: 4, checkDiv: 5, record: 6, incD: 9, returnRes: 12 }
      }
    },
    js: {
      label: 'JavaScript',
      optimal: {
        lines: [
          'function factorize(n) {',
          '  const factors = [];',
          '  for (let d = 2; d * d <= n; d++) {',
          '    while (n % d === 0) {',
          '      factors.push(d);',
          '      n = Math.floor(n / d);',
          '    }',
          '  }',
          '  if (n > 1) {',
          '    factors.push(n);',
          '  }',
          '  return factors;',
          '}'
        ],
        map: { initList: 2, outerFor: 3, whileDiv: 4, record: 5, tailCheck: 9, tailAdd: 10, returnRes: 12 }
      },
      basic: {
        lines: [
          'function factorizeBasic(n) {',
          '  const factors = [];',
          '  let d = 2;',
          '  while (n > 1) {',
          '    if (n % d === 0) {',
          '      factors.push(d);',
          '      n = Math.floor(n / d);',
          '    } else {',
          '      d++;',
          '    }',
          '  }',
          '  return factors;',
          '}'
        ],
        map: { initList: 2, whileLoop: 4, checkDiv: 5, record: 6, incD: 9, returnRes: 12 }
      }
    }
  };

  const COUNT_FACTORS_TEMPLATES = {
    java: {
      label: 'Java',
      lines: [
        'int countFactors(int N, int[] spf) {',
        '    int ans = 1;',
        '    while (N > 1) {',
        '        int x = spf[N];',
        '        int cnt = 0;',
        '        while (N % x == 0) {',
        '            cnt++;',
        '            N = N / x;',
        '        }',
        '        ans = ans * (cnt + 1);',
        '    }',
        '    return ans;',
        '}'
      ],
      map: {
        initAns: 2, whileN: 3, getX: 4, initCnt: 5,
        whileDiv: 6, incCnt: 7, divN: 8, mulAns: 10, returnAns: 12
      }
    },
    python: {
      label: 'Python',
      lines: [
        'def count_factors(N: int, spf: list[int]) -> int:',
        '    ans = 1',
        '    while N > 1:',
        '        x = spf[N]',
        '        cnt = 0',
        '        while N % x == 0:',
        '            cnt += 1',
        '            N //= x',
        '        ans *= (cnt + 1)',
        '    return ans'
      ],
      map: {
        initAns: 2, whileN: 3, getX: 4, initCnt: 5,
        whileDiv: 6, incCnt: 7, divN: 8, mulAns: 9, returnAns: 10
      }
    },
    cpp: {
      label: 'C++',
      lines: [
        'int countFactors(int N, const vector<int>& spf) {',
        '    int ans = 1;',
        '    while (N > 1) {',
        '        int x = spf[N];',
        '        int cnt = 0;',
        '        while (N % x == 0) {',
        '            cnt++;',
        '            N = N / x;',
        '        }',
        '        ans = ans * (cnt + 1);',
        '    }',
        '    return ans;',
        '}'
      ],
      map: {
        initAns: 2, whileN: 3, getX: 4, initCnt: 5,
        whileDiv: 6, incCnt: 7, divN: 8, mulAns: 10, returnAns: 12
      }
    },
    js: {
      label: 'JavaScript',
      lines: [
        'function countFactors(N, spf) {',
        '  let ans = 1;',
        '  while (N > 1) {',
        '    const x = spf[N];',
        '    let cnt = 0;',
        '    while (N % x === 0) {',
        '      cnt++;',
        '      N = Math.floor(N / x);',
        '    }',
        '    ans = ans * (cnt + 1);',
        '  }',
        '  return ans;',
        '}'
      ],
      map: {
        initAns: 2, whileN: 3, getX: 4, initCnt: 5,
        whileDiv: 6, incCnt: 7, divN: 8, mulAns: 10, returnAns: 12
      }
    }
  };

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /**
   * Lightweight, deterministic syntax highlighter that never breaks HTML tags.
   */
  function highlightLine(rawLine) {
    const escaped = escapeHtml(rawLine);
    const tokens = [];
    const stash = (html) => {
      const idx = tokens.length;
      tokens.push(html);
      return `\u0000T${idx}\u0000`;
    };

    let work = escaped;
    // Comments first (# or //)
    work = work.replace(/(\/\/.*$|#.*$)/g, (m) => stash(`<span class="syn-cmt">${m}</span>`));

    // Keywords
    work = work.replace(
      /\b(public|for|if|else|return|new|def|in|range|function|const|let|true|false|True|False|None)\b/g,
      (m) => stash(`<span class="syn-kw">${m}</span>`)
    );

    // Types / containers
    work = work.replace(
      /\b(boolean|int|void|List|Integer|ArrayList|Arrays|vector|list|Array)\b/g,
      (m) => stash(`<span class="syn-type">${m}</span>`)
    );

    // Known method names
    work = work.replace(
      /\b(sieve|sieveNaive|sieve_naive|countDivisors|count_divisors|smallestPrimeFactor|smallest_prime_factor|countFactors|count_factors|factorize|factorizeBasic|factorize_basic|fill|add|append|push_back|push|begin|end|floor)\b/g,
      (m) => stash(`<span class="syn-fn">${m}</span>`)
    );

    // Standalone numbers
    work = work.replace(/\b(\d+(?:\.\d+)?)\b/g, (m) => stash(`<span class="syn-num">${m}</span>`));

    return work.replace(/\u0000T(\d+)\u0000/g, (_, idx) => tokens[Number(idx)]);
  }

  function renderCodeBox(containerEl, lines, prefix) {
    containerEl.innerHTML = lines
      .map((line, i) => {
        const lineNum = i + 1;
        const formatted = line.length ? highlightLine(line) : '&nbsp;';
        return `<div class="code-line" id="${prefix}-cl-${lineNum}"><span class="exec-dot">▶</span><span class="ln">${lineNum}</span><span class="code-src">${formatted}</span></div>`;
      })
      .join('');
  }

  PrimeLab.CodeTemplates = {
    SIEVE_TEMPLATES,
    DIVISOR_TEMPLATES,
    SPF_TEMPLATES,
    COUNT_FACTORS_TEMPLATES,
    LADDER_TEMPLATES,
    renderCodeBox
  };
})(window);
