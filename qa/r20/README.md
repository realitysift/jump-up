# Jump Up R20 • CUE and stopped deck display

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r20/recover.py /tmp/ju-r20-review
    cd /tmp/ju-r20-review
    git log -1 --format="%H %P"
    sha256sum R20.bundle JumpUp-CPU19.html
    python3 -B qa-r20/paint.py JumpUp-CPU19.html
    python3 -B qa-r19/platter.py JumpUp-CPU19.html
    python3 -B qa-r18/continuity.py JumpUp-CPU19.html
    python3 -B qa-r17/hold.py JumpUp-CPU19.html
    python3 -B qa-r16/lesson.py JumpUp-CPU19.html
    python3 -B qa-r15/check.py JumpUp-CPU19.html
    python3 -B qa-r15/history.py JumpUp-CPU19.html
    node night/stage2_m2.cjs

The script checks 31 parts of the existing public R12 mirror at d2ce979b9452cc1eb5c392b336ee1c54a015a578 in realitysift/AJ-Labs-Test and the R13–20 increments in this tree. For verified offline chunks use --parts /path/to/Jump-Up/R12. Report which route worked. Compare the manifest to the register. The assembled R20.bundle restores without network.

## Change and evidence

The deck used to remember the seek origin while drawing a moving waveform. After a delayed CUE it could mistake that picture for a stopped one. R20 caches stationary pictures only. The level samples the existing analyser independently through the delay line. No change to transport, mixing, scoring or assets.

Run qa-r20/paint.py with --baseline on a rebuilt R19 to compare. Both Node and JavaScriptCoreGTK (--jsc) reproduced stale visuals and levels in 120 of 180 R19 CUE trials. R20 passed all 180, plus 180 pauses and 60 synthetic tail sequences at 280 and 900 ms. Two decks, three pairs, five mode flags, six gaps (16, 139, 161, 250, 500, 2000 ms). Simulated host, audio samples, canvas calls and clock. No measured mobile frame rate or listening claim.

Independent review should check the first frame after CUE, stationary cursor, beat and level, touch pause, echo with gaps, repeated play and stop, track change, suspended audio and recovery. Check both phone sizes and compare against R19. Preserve lesson hold and both venues. CPU timing issues remain separate. Stage 2 shadow only. No release approval.
