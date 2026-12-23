# PrimeLab — Sieve of Eratosthenes & Divisors Studio

An interactive classroom and DSA visualization studio for **Prime Numbers**, the **Sieve of Eratosthenes**, and **Harmonic Divisor Counting** (`Class 15 - Maths: Prime Numbers`).

Repository: [github.com/Yahoshuva138/Maths-Prime-Numbers](https://github.com/Yahoshuva138/Maths-Prime-Numbers)  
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

4. **Prime Factorization Division Ladder (`4`)**
   - Ruled whiteboard Division Ladder animating `n = 48` (or any custom `n` from `2` to `10,000`, including prime `97`).
   - Compare **`O(√n)` (`d*d ≤ n`)** vs **`O(n)` (`while n > 1`)** across **Java**, **Python**, **C++**, and **JavaScript**.
   - Live expanded product (`2 × 2 × 2 × 2 × 3`), exponential notation (`2⁴ × 3¹`), and automatic **Divisor Count Bridge** (`τ(48) = (4+1)×(1+1) = 10`).

5. **Smallest Prime Factor (SPF) & `countFactors(N, spf)` (`5`)**
   - **Build `spf[]` (`O(N log log N)`):** Multi-language dry run (**Java**, **Python**, **C++**, **JavaScript**) of `smallestPrimeFactor(N)` showing the `if (spf[j] == j)` guard and interactive **`O(log N)` Prime Factorization Explorer**.
   - **`countFactors(N, spf)` (`O(log N)`):** Live dry run of `ans = ans × (cnt + 1)` across Java/Python/C++/JS with customizable `N` (`12`, `24`, `36`, `48`, `60`, `100`, up to `200`), live `N`, `x = spf[N]`, `cnt`, `ans` watch cards, and final divisor list.

6. **Proofs & Complexity Race (`6`)**
   - **Proof 1 (`√N` bound):** Interactive factor-pair symmetry explorer showing why every composite `M` has a factor `≤ √M`.
   - **Proof 2 (`i²` start):** Interactive grid revealing which smaller primes already crossed out `2i, 3i, ..., (i-1)i`.
   - **Live Complexity Race:** Runs Brute Force `O(N²)`, Trial Division `O(N√N)`, Naive Sieve `O(N log N)`, and Sieve of Eratosthenes `O(N log log N)` up to `N = 25,000` with operation counts, execution times, and log-scale growth chart.
   - **Concept Check:** Quick 4-question self-check with explanations covering `√N`, `i²`, harmonic divisor complexity, and SPF guards.

7. **Video Lessons (`7`)**
   - **Explainroo Explainer (English):** 1080p Kokoro-narrated (`am_michael`) animated walkthrough with WebVTT subtitles and chapter jumps.
   - **Explainroo Explainer (Hindi / हिन्दी):** 1080p Hindi-narrated (`hm_omega`) animated walkthrough with Hindi WebVTT subtitles and chapter jumps.
   - **Updated Class Walkthrough (`sievevisualizer.mp4`):** Upgraded 1080p PrimeLab Studio 0–37 Whiteboard & SPF visuals synced to the original classroom lecture audio.

8. **Dual Themes & Shortcuts**
   - Toggle anytime between **Whiteboard (Light)** and **Code Lab (Dark)** (`T` key).
   - Keyboard shortcuts: `Space` (Play/Pause), `←`/`→` (Step), `R` (Reset), `1–7` (Tabs), `?` (Help).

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
│   ├── ladder.css              # Division Ladder ruled whiteboard & exponent styles
│   ├── spf.css                 # Smallest Prime Factor & O(log N) chain styles
│   ├── insights.css            # Proofs, live race lanes, SVG chart, quiz styles
│   └── videos.css              # Video Lessons player, chapters & playlist styles
├── js/
│   ├── sieve-engine.js         # Deterministic step snapshot builders & race benchmark
│   ├── code-templates.js       # Java/Python/C++/JS templates & syntax highlighter
│   ├── sieve-view.js           # Whiteboard Sieve Studio controller
│   ├── dryrun-view.js          # Code Dry Run Lab controller
│   ├── divisors-view.js        # Count Divisors controller
│   ├── ladder-view.js          # Division Ladder controller
│   ├── spf-view.js             # Smallest Prime Factor & O(log N) explorer controller
│   ├── insights-view.js        # Mathematical proofs, race & quiz controller
│   ├── videos-view.js          # Video Lessons player & playlist controller
│   └── app.js                  # Tabs, theme persistence, keyboard shortcuts
├── assets/videos/              # Explainroo English & Hindi MP4s, VTTs, posters & chapters
├── sievevisualizer.mp4         # Updated 1080p PrimeLab Studio walkthrough with class audio
└── legacy/
    ├── sieve_visualizer.html   # Original 0–37 whiteboard HTML
    ├── DRY RUN_PRIME.html      # Original n=10 Java dry run HTML
    ├── Count Divisors.html     # Original 1–12 Count Divisors HTML
    ├── Prime Factorization Division Ladder.html # Original n=48 Division Ladder HTML
    ├── Smallest Prime Factor (SPF).html # Original N=10 SPF dry run HTML
    └── countFactors.html       # Original N=12 countFactors(N, spf) dry run HTML
```

## Running Locally & Deploying

- **Open directly:** Double-click `index.html` in any browser (zero build tools required; uses classic deferred scripts with no CORS module issues).
- **Local HTTP server (optional):** `npx serve .` or `python -m http.server 8080`.
- **Vercel / GitHub Pages:** Root `index.html` deploys directly with zero build step.
