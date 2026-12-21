# Jump Up R26 • Interrupted bedroom crossfade

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r26/recover.py /tmp/ju-r26-review
    cd /tmp/ju-r26-review
    git log -1 --format="%H %P"
    sha256sum R26.bundle JumpUp-CPU19.html
    python3 -B qa-r26/resume.py JumpUp-CPU19.html
    python3 -B qa-r25/route.py JumpUp-CPU19.html
    python3 -B qa-r24/wave.py JumpUp-CPU19.html
    python3 -B qa-r23/scrub.py JumpUp-CPU19.html
    python3 -B qa-r22/room.py JumpUp-CPU19.html
    python3 -B qa-r21/levels.py JumpUp-CPU19.html
    python3 -B qa-r21/lift.py JumpUp-CPU19.html
    python3 -B qa-r20/paint.py JumpUp-CPU19.html
    python3 -B qa-r19/platter.py JumpUp-CPU19.html
    python3 -B qa-r18/continuity.py JumpUp-CPU19.html
    python3 -B qa-r17/hold.py JumpUp-CPU19.html
    python3 -B qa-r16/lesson.py JumpUp-CPU19.html
    python3 -B qa-r15/check.py JumpUp-CPU19.html
    python3 -B qa-r15/history.py JumpUp-CPU19.html
    node night/stage2_m2.cjs

The script checks 31 parts of the existing public R12 mirror at d2ce979b9452cc1eb5c392b336ee1c54a015a578 in realitysift/AJ-Labs-Test and the R13–26 increments in this tree. For verified offline chunks use --parts /path/to/Jump-Up/R12. Report which route worked. Compare the manifest to the register. The assembled R26.bundle restores without network.

## Change and evidence

The four-beat bedroom blend could finish immediately on return from a pause. The lesson now discards the partial hold at interruption, waits for audio to resume, then counts four beats from the first valid frame. Late draws with uninterrupted audio still count. Only night/lesson.js affects the game. The R17 mock explicitly sets a running audio state. Decks, CPU logic, assets, saves, rewards and scoring are unchanged.

Run the R26 probe with --baseline against the R25 HTML only. Optional --jsc compares V8 and JavaScriptCoreGTK. Shipped code with synthetic events and time at 3.9 beats, three pairs, three fader positions, 139 ms and 2 s gaps. Seven interruption cases cover hidden, parent pause, pilot hold signal, nested pause, Help, and two OS state paths. R25 advanced early in 126 of 126 cases. R26 recovered all 126, checked 18 deferred gate openings and preserved 18 uninterrupted late draws. These are simulations. They cannot prove physical audibility.

## Independent priorities

Recover anonymously and verify every pin. In a disposable profile try DEV, Decks, Crossfade, Player controlled, Try it. Hold centre for three beats, open Help, then Back to decks. Check a fresh count, four beats before the rightward prompt, then Send clip. Repeat through a parent pause and a real app switch. Check Simulated pause and resume. With installed Playwright and Chromium run node qa-r26/browser.cjs JumpUp-CPU19.html for synthetic fader and parent events plus UI taps. Set CHROMIUM if needed. This probe is syntax checked only. Confirm actual touch, phone rotation, audio and listening separately. The full Depot duel clock issue remains open. Stage 2 shadow only.
