# Jump Up R14 • temporary Free Roam recovery

QA candidate only. The transport commit and the game commit are different. Verify the transport branch and commit against the register before running anything. The parent is the independently reviewed R13 district patch.

## Recover from this transport

From the repository root, with Git, Python 3.9+ and Node 22, use a new destination under an existing directory.

    python3 -I -B qa/r14/recover.py /tmp/ju-r14-review
    cd /tmp/ju-r14-review
    git log -1 --format="%H %P"
    sha256sum R14.bundle JumpUp-CPU19.html
    python3 -B qa-r14/visit.py JumpUp-CPU19.html
    python3 -B qa-r13/test.py JumpUp-CPU19.html
    node night/stage2_m2.cjs

This uses the existing public R12 mirror d2ce979b9452cc1eb5c392b336ee1c54a015a578 in realitysift/AJ-Labs-Test, plus both pinned increments on this branch. No earlier QA branch checkout is needed. The script disables Git credential helpers and prompts, verifies the base, both deltas and assembled bundles, checks Git objects, game parent and scope, then rebuilds and runs smoke tests. Use --parts /path/to/Jump-Up/R12 for a previously verified offline copy of the 31 parts. Report the method actually used. The resulting R14.bundle includes all history and unchanged assets for independent offline recovery. The source folder contains changed code and tests for review.

## Player behaviour

Free roam resumes the same DJ's walk in the same tab when available. Leaving, hiding the page, pagehide, encounters and quest progress save the location and side quest. Use Reset and confirm to start over. Corrupt snapshots remain untouched until an explicit reset. SAVE OFF signals unavailable storage or unverified state. The visit is temporary. Closing a tab or changing origin can lose it, and abrupt termination can lose movement after the last checkpoint. Duplicated tabs may inherit a starting copy. The game never shares guest writes through career storage.

## Developer evidence and limits

* R13 lost both progress and position in 96/96 simulated sequences. R14 restored both in 96/96 and protected the career and manual slots. The suite includes 126 extra assertions. Compare with python3 -B qa-r14/visit.py /path/to/R13.html --baseline. Add --jsc to require matching V8 and JavaScriptCoreGTK 4.1 results.
* The simulator executes embedded handlers with simulated storage, lifecycle, presentation and cutscene callbacks. R13 district 60/60 and R12 mixed input 108/108 passed. R12 replay matched expected outcomes. Stage 0, Stage 1 replay, Stage 2 tests, meter, M2 and clock fixtures exited zero. Both venues reported a meter gap at 139 ms.
* Independent browser checks needed for page reload, backgrounding, storage denial, cloned tabs, DEV return, history, touch targets and Reset alongside Map and Leave at 568×320 and 844×390 in both orientations. Verify local career, three slots and crate bytes before and after. Do not test against player data.
* Separate pre-existing career and collection concurrency failures remain open. This change only addresses temporary visits. No changes to career storage, scoring, CPU, decks, rewards or assets. No physical device, FPS or listening sign-off.
