# Jump Up R25 • Simulated Play and cue

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r25/recover.py /tmp/ju-r25-review
    cd /tmp/ju-r25-review
    git log -1 --format="%H %P"
    sha256sum R25.bundle JumpUp-CPU19.html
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

The script checks 31 parts of the existing public R12 mirror at d2ce979b9452cc1eb5c392b336ee1c54a015a578 in realitysift/AJ-Labs-Test and the R13–25 increments in this tree. For verified offline chunks use --parts /path/to/Jump-Up/R12. Report which route worked. Compare the manifest to the register. The assembled R25.bundle restores without network.

## Change and evidence

Simulated Play & cue could toggle PLAY and PAUSE before the next draw, or repeatedly during the waveform preview. The lesson records successful automatic PLAY clicks immediately and enters a separate observation step. The manual four-beat preview and original controller, scoring, reward, save and music code stay intact.

Run qa-r25/route.py with --baseline only on R24. Optional --jsc compares V8 and JavaScriptCoreGTK. The test runs the shipped tick, deck, render and lesson code with mocked controls, cards and audio time. It starts from Play & cue and checks progress through both later cards and the send action. It does not exercise actual campaign persistence. Three pairs at 15, 30, 60, 90, 120 and 144 Hz with 0, 139 and 2000 ms added delay give 54 routes. R24 completed zero. Nine stalled at the first PLAY, so the later delay was never injected there. R25 completed all with one PLAY per step. Manual preview 108/108 plus 36 guards.

## Independent priorities

Verify the exact manifest and credential-disabled recovery. In a disposable profile choose DEV, Decks, Play & cue, Simulated. Check a single start, CUE, one replay, four beats with moving peaks, speed and crossfade cards and exit. Compare R24. Check pause and resume while observing, high refresh, and separate player-controlled taps at both sizes. With installed Playwright and Chromium use node qa-r25/browser.cjs JumpUp-CPU19.html and node qa-r24/browser.cjs JumpUp-CPU19.html. Set CHROMIUM if needed. The latter now selects Player controlled before Try it, matching the independently tested R24 probe correction. Both scripts are syntax checked here. Browser timing, actual phones, story exit and listening require separate confirmation. No release. Stage 2 shadow only.
