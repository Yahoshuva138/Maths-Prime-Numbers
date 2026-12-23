# PrimeLab — Sieve of Eratosthenes & Divisors Studio

An interactive classroom and DSA visualization studio for **Prime Numbers**, the **Sieve of Eratosthenes**, and **Harmonic Divisor Counting** (`Class 15 - Maths: Prime Numbers`).

Repository: [github.com/Yahoshuva138/-Maths-Prime-Numbers](https://github.com/Yahoshuva138/-Maths-Prime-Numbers)  
Original Sieve deployment: [sievevisualizer.vercel.app](https://sievevisualizer.vercel.app)

## Features

1. **Whiteboard Sieve Studio (`1`)**
   - Preserves the classic column-major ruled classroom whiteboard (`0–37`) and expands up to `N = 200` with a toggleable `10×` grid view.
   - Color-coded prime markers (`×2`, `×3`, `×5`, ...) with click-to-isolate filtering.
   - Compare **Optimal (`i²` start)** vs **Naive (`2i` start)** to spot redundant eliminations.
   - Click or hover any number for its prime factorization, divisor list, and elimination reason.
   - Timeline scrubber, Step Back/Forward, Play/Pause, Skip, and adjustable speed.

2. **Live Code Dry Run Lab (`2`)**
   - Synchronized line-by-line execution across **Java**, **Python**, **C++**, and **JavaScript**.
   - Live `i` and `j` pointer badges over `isPrime[0..n]`, condition evaluation, operation counter, and dynamic `prime` list output.
   - Custom `n` (`5–30`), `i*i ≤ n` vs `i ≤ n` code toggle, phase jump pills, and timeline scrubbing.

3. **Count Divisors Visualizer (`3`)**
   - Live nested loop trace (`O(N log N)` harmonic jumps) showing divisor counts and divisor histories for `1..N`.
   - Highlights numbers ending with `count == 2` as **PRIME** to bridge divisor counting to the Sieve.

4. **Smallest Prime Factor (SPF) & `O(log N)` Factorization (`4`)**
   - Multi-language dry run (**Java**, **Python**, **C++**, **JavaScript**) of `smallestPrimeFactor(N)` showing the `if (spf[j] == j)` guard that prevents larger primes from overwriting smaller prime factors.
   - Customizable `N` (`10`, `12`, `16`, `20`, `24`) and interactive **`O(log N)` Prime Factorization Explorer**—click any number `x` to trace its division chain `x ÷ spf[x]`.

5. **Why It Works & Complexity Race (`5`)**
   - **Proof 1 (`√N` bound):** Interactive factor-pair symmetry explorer showing why every composite `M` has a factor `≤ √M`.
   - **Proof 2 (`i²` start):** Interactive grid revealing which smaller primes already crossed out `2i, 3i, ..., (i-1)i`.
   - **Live Complexity Race:** Runs Brute Force `O(N²)`, Trial Division `O(N√N)`, Naive Sieve `O(N log N)`, and Sieve of Eratosthenes `O(N log log N)` up to `N = 25,000` with operation counts, execution times, and log-scale growth chart.
   - **Concept Check:** Quick 4-question self-check with explanations covering `√N`, `i²`, harmonic divisor complexity, and SPF guards.

6. **Dual Themes & Shortcuts**
   - Toggle anytime between **Whiteboard (Light)** and **Code Lab (Dark)** (`T` key).
   - Keyboard shortcuts: `Space` (Play/Pause), `←`/`→` (Step), `R` (Reset), `1–5` (Tabs), `?` (Help).

## Project Structure

```text
.
├── index.html                  # Main application entry (works on Vercel & file://)
├── README.md                   # Project documentation
├── .gitignore                  # OS & editor exclusions
├── css/
│   ├── tokens.css              # Dual theme palette & syntax highlighting tokens
│   ├── base.css                # Layout shell, sticky header, transport bar, modal
│   ├── sieve-board.css         # Whiteboard & grid sieve styles
│   ├── dry-run.css             # Multi-language dry run debugger styles
│   ├── divisors.css            # Count Divisors array & prime bridge styles
│   ├── spf.css                 # Smallest Prime Factor & O(log N) chain styles
│   └── insights.css            # Proofs, live race lanes, SVG chart, quiz styles
├── js/
│   ├── sieve-engine.js         # Deterministic step snapshot builders & race benchmark
│   ├── code-templates.js       # Java/Python/C++/JS templates & syntax highlighter
│   ├── sieve-view.js           # Whiteboard Sieve Studio controller
│   ├── dryrun-view.js          # Code Dry Run Lab controller
│   ├── divisors-view.js        # Count Divisors controller
│   ├── spf-view.js             # Smallest Prime Factor & O(log N) explorer controller
│   ├── insights-view.js        # Mathematical proofs, race & quiz controller
│   └── app.js                  # Tabs, theme persistence, keyboard shortcuts
└── legacy/
    ├── sieve_visualizer.html   # Original 0–37 whiteboard HTML
    ├── DRY RUN_PRIME.html      # Original n=10 Java dry run HTML
    ├── Count Divisors.html     # Original 1–12 Count Divisors HTML
    └── Smallest Prime Factor (SPF).html # Original N=10 SPF dry run HTML
```

## Running Locally & Deploying

- **Open directly:** Double-click `index.html` in any browser (zero build tools required; uses classic deferred scripts with no CORS module issues).
- **Local HTTP server (optional):** `npx serve .` or `python -m http.server 8080`.
- **Vercel / GitHub Pages:** Root `index.html` deploys directly with zero build step.
