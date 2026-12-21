# Jump Up R19 • bedroom platter drift

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r19/recover.py /tmp/ju-r19-review
    cd /tmp/ju-r19-review
    git log -1 --format="%H %P"
    sha256sum R19.bundle JumpUp-CPU19.html
    python3 -B qa-r19/platter.py JumpUp-CPU19.html
    python3 -B qa-r18/continuity.py JumpUp-CPU19.html
    python3 -B qa-r17/hold.py JumpUp-CPU19.html
    python3 -B qa-r16/lesson.py JumpUp-CPU19.html
    python3 -B qa-r15/check.py JumpUp-CPU19.html
    python3 -B qa-r15/history.py JumpUp-CPU19.html
    node night/stage2_m2.cjs

The script checks all 31 parts of the existing public R12 mirror in realitysift/AJ-Labs-Test at d2ce979b9452cc1eb5c392b336ee1c54a015a578. All subsequent increments are in this checkout. It disables credential helpers and prompts, verifies each assembled bundle, clones R19, checks Git objects and source scope, then builds and runs smoke checks. Use --parts /path/to/Jump-Up/R12 for previously verified offline parts. Report which route actually worked. The resulting complete R19.bundle needs no network to restore.

## Change

A player could move a platter far enough to lose beat lock and then recover before the next frame. The bedroom lesson now checks the existing four-beat hold before changing a platter's rate and before a seek can hide that drift. The lesson restarts the count only when the existing readiness rules fail. The rate, touch handling, thresholds, music, save data, CPU and scoring remain unchanged.

## Developer tests

Run python3 -BO qa-r19/platter.py /path/to/R18.html --baseline with the pinned R18 HTML. Add --jsc for JavaScriptCoreGTK 4.1. The test uses the R18 simulated host, current embedded controller and lesson, synthetic pointer events, timers, audio nodes and clock. It checks direction reversal, lift, cancellation, lost capture, 95 ms expiry and waveform correction on both decks. R18 missed 48 interruptions, eight per event type. R19 passed 184 trials with 96 valid restarts and 88 uninterrupted controls. R18 continuity 68, R17 hold 128, R16 lesson 62, career 284, Node LockManager 20 rounds, guest history 96+132, district 60 and combined input 108 passed. Mixer replay, stage 0, stage 1, shadow stage 2, meter and clock checks exited zero.

## Independent retest

Recreate the original failure with the exact parent and test the correction. After three beats in the middle, move a platter every 0.2 beat for 0.4 beat at maximum nudge and reverse for the same duration. Verify that the measured peak reaches 0.128 beat before returning to lock. Withhold drawing across this gesture. Require four new beats. Repeat in both directions on A and B. Compare small peaks of 0.064 and 0.096 beat where the count should continue. Include release, timer expiry, waveform correction, rotation, Help and Send clip. Check 568×320 and 844×390 and distinguish native input from simulated events.

The source copy in source/public is a review file. Use the rebuilt JumpUp-CPU19.html to play. Native phone behaviour, audio output, listening and performance are unverified. The separate delayed CUE display issue remains open.
