# Jump Up R17 • uninterrupted bedroom blend

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r17/recover.py /tmp/ju-r17-review
    cd /tmp/ju-r17-review
    git log -1 --format="%H %P"
    sha256sum R17.bundle JumpUp-CPU19.html
    python3 -B qa-r17/hold.py JumpUp-CPU19.html
    python3 -B qa-r16/lesson.py JumpUp-CPU19.html
    python3 -B qa-r15/check.py JumpUp-CPU19.html
    python3 -B qa-r15/history.py JumpUp-CPU19.html
    node night/stage2_m2.cjs

The script checks all 31 parts of the existing public R12 mirror in realitysift/AJ-Labs-Test at d2ce979b9452cc1eb5c392b336ee1c54a015a578. All subsequent increments are in this checkout. It disables credential helpers and prompts, verifies each assembled bundle, clones R17, checks Git objects and source scope, then builds and runs smoke checks. Use --parts /path/to/Jump-Up/R12 for previously verified offline parts. Report which route actually worked. The resulting complete R17.bundle needs no network to restore.

## Correction and evidence

R15 and R16 could credit time from the speed card and miss a crossfader excursion if the slider returned to centre between frames. The lesson could also start crediting time before the paired sources began. R17 resets the timer at pairing and on an out-of-centre input. The first eligible frame must be in the blend step at or after the scheduled audio start. The four-beat requirement and inclusive range 38 to 62 are unchanged. Input capture for gigs, scores, saves, music and CPU are unchanged.

Use python3 -B qa-r17/hold.py /path/to/R16.html --baseline with the exact R15 or R16 playable. Both reproduced nine card carryovers, fifteen interruptions and three early starts. R17 passed 128 checks with zero instances of these faults. The tests use the emitted input callback, pairing, reset and frame code with a simulated clock, decks and UI. Add --jsc for comparison with JavaScriptCoreGTK 4.1. R16 lesson 62, career 284, Node locks 20 rounds, guest history 96 visits and 132 extra checks, district 60 and combined input 108 passed. Stage 0, Stage 1 replay, Stage 2 shadow and meter, clock and mixer replay checks exited zero.

## Independent retest

Use a fresh disposable profile. Complete SYNC B with the slider in the middle. Read the next card for five seconds and press Try it. Centre before the next delayed frame. Expect beat one. After three beats move to 90 and back to 50 between draws. Require a new full four beats. Check centre edges, lost sync, Redo, Help, Send clip, 568×320 and 844×390, portrait return and real touch. An unobserved input cannot reset the timer. This test covers delivered input events.

A separate delayed CUE display issue remains open. This build contains no rendering changes. No physical device, listening, native performance or release verdict.
