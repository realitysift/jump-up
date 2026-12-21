# Jump Up R24 • Bedroom waveform preview

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r24/recover.py /tmp/ju-r24-review
    cd /tmp/ju-r24-review
    git log -1 --format="%H %P"
    sha256sum R24.bundle JumpUp-CPU19.html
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

The script checks 31 parts of the existing public R12 mirror at d2ce979b9452cc1eb5c392b336ee1c54a015a578 in realitysift/AJ-Labs-Test and the R13–24 increments in this tree. For verified offline chunks use --parts /path/to/Jump-Up/R12. Report which route worked. Compare the manifest to the register. The assembled R24.bundle restores without network.

## Change and evidence

The bedroom lesson used to stop Deck A on the first draw after the second PLAY. The new exercise lets the learner hear and watch four beats before the speed card. The progress bar follows forward track movement from the first visible frame and advances at most half a beat per draw. The arrow clears while watching. This is a teaching preview. It does not judge technique or change rewards. No mixer, deck, CPU, asset, save or scoring changes.

Use qa-r24/wave.py with --baseline only for the R23 playable. Optional --jsc compares Node and JavaScriptCoreGTK. The test runs the embedded deck, mixer and lesson with simulated clocks, events and canvas. Three catalogue pairs, three speeds, four frame rates and three first-draw delays gave 108 immediate stops on R23 and 108 complete previews here. Another 36 checks exercise interruption and recovery. R16 advances the mock playhead for the preview before checking the same speed card.

## Independent priorities

In the disposable DEV menu choose Decks then Play & cue. Try it, PLAY A, CUE A, PLAY A. Confirm peaks move under the white line, the arrow clears, the progress bar fills and Why match speed? opens. Try it should start A and point to SYNC B. Check mute, pause, seeking, Help, Redo and app background. Compare portraits and landscape at 568 × 320 and 844 × 390. With Playwright and a local Chromium run node qa-r24/browser.cjs JumpUp-CPU19.html (optional CHROMIUM path). The probe is syntax checked only. Separate physical phones and listening from browser observations. R23 platter acceptance is a separate scope. No release. Stage 2 shadow only.
