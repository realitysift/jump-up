# Jump Up R23 • Stopped platter release

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r23/recover.py /tmp/ju-r23-review
    cd /tmp/ju-r23-review
    git log -1 --format="%H %P"
    sha256sum R23.bundle JumpUp-CPU19.html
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

The script checks 31 parts of the existing public R12 mirror at d2ce979b9452cc1eb5c392b336ee1c54a015a578 in realitysift/AJ-Labs-Test and the R13–23 increments in this tree. For verified offline chunks use --parts /path/to/Jump-Up/R12. Report which route worked. Compare the manifest to the register. The assembled R23.bundle restores without network.

## Change and evidence

A stopped platter now applies the last horizontal movement at lift once, including a return to the initial touch point. The existing sensitivity is 4 ms per horizontal CSS pixel. CUE, another seek, play or pause, and installing a track invalidate an older drag. Playing nudges still end on release. No changes to tracks, save data, scoring, CPU or deck layout.

Run qa-r23/scrub.py on the candidate and add --baseline for the pinned R22 HTML only. Optional --jsc compares V8 and JavaScriptCoreGTK. The test uses shipped handlers with simulated audio, canvas and capture, both decks, three pairs and five contexts. R22 missed 420 of 420 deliberately differing lift samples and allowed 120 stale moves in 240 replacement cases. R23 had zero of each. Both passed 330 guards. These are controlled cases, not field rates. The R12 cleanup test formerly released a stopped drag back at its initial x while expecting no movement. It now releases at the last move for that check. The new suite explicitly verifies returning to the start, including both directions.

## Independent priorities

Verify credential-free recovery and pins. Compare a paused deck at 3 seconds dragged 12 pixels right then lifted at 32 pixels against a reference with the final movement delivered before lift. Expect 3.128 seconds and matching waveform. Log actual events, including whether the browser sent different coordinates. Check a reverse lift to origin, same-point lift, CUE while held, two-deck independence, capture loss, phone rotation and normal playing bend reset. Separate browser-generated events from synthetic samples. Physical devices, real audio and listening remain open. Stage 2 stays shadow only. No release.
