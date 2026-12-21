# Jump Up R18 • bedroom blend continuity

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r18/recover.py /tmp/ju-r18-review
    cd /tmp/ju-r18-review
    git log -1 --format="%H %P"
    sha256sum R18.bundle JumpUp-CPU19.html
    python3 -B qa-r18/continuity.py JumpUp-CPU19.html
    python3 -B qa-r17/hold.py JumpUp-CPU19.html
    python3 -B qa-r16/lesson.py JumpUp-CPU19.html
    python3 -B qa-r15/check.py JumpUp-CPU19.html
    python3 -B qa-r15/history.py JumpUp-CPU19.html
    node night/stage2_m2.cjs

The script checks all 31 parts of the existing public R12 mirror in realitysift/AJ-Labs-Test at d2ce979b9452cc1eb5c392b336ee1c54a015a578. All subsequent increments are in this checkout. It disables credential helpers and prompts, verifies each assembled bundle, clones R18, checks Git objects and source scope, then builds and runs smoke checks. Use --parts /path/to/Jump-Up/R12 for previously verified offline parts. Report which route actually worked. The resulting complete R18.bundle needs no network to restore.

## Change

The first blend now uses the existing deck control callback to check whether both tunes are still running, aligned, above the lesson volume threshold and in the centre range. The crossfader checks the same conditions. If a delivered event breaks the hold, the next eligible frame starts a new four beats. This change applies only to the bedroom lesson. No changes to the mixer, score, CPU, assets or saves.

## Developer evidence

Run python3 -BO qa-r18/continuity.py /path/to/R17.html --baseline with the pinned R17 HTML. Add --jsc for JavaScriptCoreGTK 4.1. The test runs embedded deck, dial, mix, frame and lesson code with synthetic pointer events, simulated time, UI and audio nodes. R17 wrongly advanced in eight pointer volume trials and sixteen other trials involving keyboard volume, tempo, pause or seek. R18 passed 68 trials including 40 restarts and 28 controls. R17 hold 128 and R16 lesson 62 passed. Career 284, Node LockManager 20 rounds, guest history 96+132, district 60 and combined input 108 passed. Mixer replay, stage 0, stage 1, shadow stage 2, meter and clock tests exited zero.

## Independent retest

In a disposable profile, approach the middle, hold three beats, then drop VOL A or B to 0 or 25 and restore it to 80 before the next draw. Check that the affected dial really crossed the boundary. Expect four fresh beats. A dip to 26 should keep progress. Compare rendered and between-frame input, pause and resync, tempo mismatch, seek, Help and Redo, rotation and Send clip. Include 568×320 and 844×390.

This checks delivered control events. It does not infer physical motion between events or prove audible output. Browser, physical device, listening and performance review remain open. The separate stale display after delayed CUE was isolated and remains unresolved.
