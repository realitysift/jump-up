# Jump Up R13 · district touch review

QA only. The branch commit identifies the transport. Check that commit against the team register before running the script. The manifest pins the separate game commit, parent, inputs, full recovery bundle and offline playable.

## Recover

Run from the root of this QA branch on a machine with Git, Python 3.9+ and Node 22. Choose a fresh destination on a writable local volume.

    python3 -I -B qa/r13/recover.py /tmp/ju-r13
    cd /tmp/ju-r13
    git log -1 --format="%H %P"
    sha256sum R13.bundle JumpUp-CPU19.html
    python3 -B qa-r13/test.py JumpUp-CPU19.html
    node night/stage2_m2.cjs

The script reuses the 31 byte-checked public R12 parts in realitysift/AJ-Labs-Test at d2ce979b9452cc1eb5c392b336ee1c54a015a578. It disables credential helpers and prompts. An existing verified copy of Jump-Up/R12 can instead be supplied with --parts /path/to/Jump-Up/R12. Record which path was tested. Offline success only verifies the supplied files.

The Git delta on this branch and the pinned base assemble into a single complete R13.bundle, including history and unchanged game assets. The script checks its SHA256, verifies the Git objects, clones it, checks the game parent and changed files, builds the HTML and runs two smoke tests. Keep the bundle separately for future offline rebuilds. No checkout of main is required. The source folder is a review snapshot of changed code and tests. The full checkout includes the session notes.

## Developer evidence

R12 reproduced stale district movement in portrait and landscape with resize and capture notifications deliberately withheld. A 16 ms warm-up followed by ten 16 ms updates gave 38.170125 extra horizontal game units in each of six cases. R13 checks viewport size and current pointer capture before motion, new input and taps. It clears a stale stick while keeping a queued destination. No deck, audio, scoring, campaign, save or asset changes.

* qa-r13/test.py with --jsc compared V8 and JavaScriptCoreGTK. R12 failed 34 of 60 simulated assertions. R13 passed all 60 with zero additional drift.
* qa-r12/test.py with R02 and R13 matched the original and corrected handler expectations in both engines. qa-r12/combined.py passed 108 mixed-input checks.
* night/stage0_checks.py, stage1_replay.cjs, stage2_tests.cjs, stage2_meter.cjs, stage2_m2.cjs and qa-clock-r02/{test,watch,coverage}.cjs exited 0. Both venues classified 139 ms as a meter gap. Stage 2 remains shadow only.

## Independent checks required

Verify actual browser event ordering, normal map taps, delayed capture loss, viewport changes before resize, quick reacquisition, multitouch and route preservation. A browser which clears capture early may reject a valid tap. Check portrait and landscape, including 568×320 and 844×390. Physical device behaviour, frame cost, listening, save persistence and the separate duel clock issue remain unverified here. No independent approval or release is implied.
