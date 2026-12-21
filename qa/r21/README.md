# Jump Up R21 • LEVELS dial release

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r21/recover.py /tmp/ju-r21-review
    cd /tmp/ju-r21-review
    git log -1 --format="%H %P"
    sha256sum R21.bundle JumpUp-CPU19.html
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

The script checks 31 parts of the existing public R12 mirror at d2ce979b9452cc1eb5c392b336ee1c54a015a578 in realitysift/AJ-Labs-Test and the R13–21 increments in this tree. For verified offline chunks use --parts /path/to/Jump-Up/R12. Report which route worked. Compare the manifest to the register. The assembled R21.bundle restores without network.

## Change and evidence

VOL, GAIN, FILTER and ECHO now apply the final captured displacement on release when it differs from the last delivered movement. EQ already sampled the release. The mixer law, lesson rules, CPU, audio graph, scoring and saves are unchanged.

Run both qa-r21 scripts with --baseline against R20 for the negative control. Add --jsc to compare Node with JavaScriptCoreGTK. The tests use the shipped handlers with simulated input and clock. Each of 192 release cases ends at a coordinate different from the previous sample. All 192 diverged from the full move sequence on R20. R21 matched all 192 including gain targets, readouts and observer counts. Also covered 176 cancellation and unchanged input checks, 16 two-deck combinations, and 68 lesson cases. R20 missed 24 level updates and falsely completed 16 holds. R21 missed none.

Independent priorities include native mobile lifts with differing final coordinates, simultaneous knobs, pointer cancellation, rotation and keyboard changes. Confirm that VOL at 25 interrupts the bedroom hold and 26 retains it. Log actual coordinates, since a device that always reports a matching move cannot demonstrate this failure. No physical, listening or performance claim. Stage 2 shadow only. No release approval.
