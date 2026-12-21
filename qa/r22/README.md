# Jump Up R22 • Story-room joystick

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r22/recover.py /tmp/ju-r22-review
    cd /tmp/ju-r22-review
    git log -1 --format="%H %P"
    sha256sum R22.bundle JumpUp-CPU19.html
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

The script checks 31 parts of the existing public R12 mirror at d2ce979b9452cc1eb5c392b336ee1c54a015a578 in realitysift/AJ-Labs-Test and the R13–22 increments in this tree. For verified offline chunks use --parts /path/to/Jump-Up/R12. Report which route worked. Compare the manifest to the register. The assembled R22.bundle restores without network.

## Change and evidence

A story-room drag could continue if the screen changed size or the pointer lost capture before the corresponding notification. Lifting could also create an unintended tap destination. Room movement now checks gesture ownership and view size before using a sample, releases the joystick for Options and cancels on page hide. Capture failure leaves existing scripted walks intact on ground presses. Acceleration, collision, route planning, decks, CPU, story data, assets and scoring are unchanged.

qa-r22/room.py extracts the actual room and options code from the rebuilt HTML. Use --jsc for an additional JavaScriptCoreGTK comparison and --baseline only with R21. Across simulated 844 × 390 and 568 × 320 screens in both orientations, R21 failed 140 of 280 targeted checks. R22 passed all 280. Scenarios include delayed notifications, focus changes, capture refusal, tap and drag, two fingers, pin handoff, routes around Nia and collision boundaries. These are targeted conditions, not a frequency estimate. Existing R15 history and R14 guest checks must still pass.

## Independent priorities

With Playwright and Chromium already installed, optionally run node qa-r22/browser.cjs JumpUp-CPU19.html from a clean checkout. Set CHROMIUM if needed. This optional probe is syntax-checked only. It uses a CDP touch drag and activates Menu and Back programmatically. Inspect capture, location and stick visibility before and after return. Repeat with actual second-finger input, portrait rotation during a drag, a fresh drag after cancel, tapping Laptop, dragging from Laptop, and a tap near Nia. Compare R21 with R22 using disposable saves. Check that a valid route completes and that Free Roam remains independent. Physical phones and listening are unverified. No promotion. Stage 2 stays shadow only.
