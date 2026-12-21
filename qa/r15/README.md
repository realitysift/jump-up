# Jump Up R15 • career and Free Roam save review

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r15/recover.py /tmp/ju-r15-review
    cd /tmp/ju-r15-review
    git log -1 --format="%H %P"
    sha256sum R15.bundle JumpUp-CPU19.html
    python3 -B qa-r15/check.py JumpUp-CPU19.html
    python3 -B qa-r15/history.py JumpUp-CPU19.html
    node night/stage2_m2.cjs

The script checks all 31 parts of the existing public R12 mirror in realitysift/AJ-Labs-Test at d2ce979b9452cc1eb5c392b336ee1c54a015a578. All subsequent increments are in this checkout. It disables credential helpers and prompts, verifies each assembled bundle, clones R15, checks Git objects and source scope, then builds and runs smoke checks. Use --parts /path/to/Jump-Up/R12 for previously verified offline parts. Report which route actually worked. The resulting complete R15.bundle needs no network to restore.

## What changed

* On browsers that provide Web Locks, the first tab holds the career lock until pagehide. The other tab can use Free Roam. For story saves, close the owning tab and reload the other one. A restored page must reacquire ownership and check the existing save data before writing.
* The game checks the career, crate and three original slot values against the last known snapshot. It refuses stale writes and stale slot actions. It verifies writes by reading them back. No new career format, migration, reward rules, music, deck, CPU or scoring changes.
* Free Roam Reset rechecks the stored visit at confirmation. A stale history page must leave a newer walk untouched.

## Developer evidence

Use disposable profiles only. Add --jsc to the Python tests above for matching JavaScriptCoreGTK 4.1 and V8 results. Use python3 -B qa-r15/check.py /path/to/R14.html --baseline to reproduce R14. Node 24 with navigator.locks can run node qa-r15/locks.cjs JumpUp-CPU19.html.

R14 reproduced a career rollback, 12 double claims, six lost pairs under injected overlap and a stale slot load. The R15 deterministic fixture passed 284 assertions including rewards, single-writer handoff, stale writes, selected-slot recovery, storage failures, DEV and guest isolation. Secondary actions are refused before persistence. The two awards are tested across a handoff, not merged from simultaneous writers. Node LockManager passed 20 rounds in two contexts sharing a simulated store. R14 guest checks passed 96 visits and 126 additional assertions. The history extension includes six more stale reset checks. R13 district passed 60 checks, R12 combined passed 108, and the original mixer replay still matched. Stage 0, Stage 1 replay, Stage 2 shadow, meter and clock tests exited zero. Both venues counted 139 ms as a meter gap.

## Independent tests needed

Reproduce with R14 and two real same-origin tabs. Test owner and blocked tab, simultaneous startup, release, reload, browser history, genuine reward choices, corrupted data, quota failure and inaccessible storage. Check that a secondary tab cannot overwrite progress and that an intentional older slot load retains earned records. Check Free Roam reset with a changed snapshot at confirmation.

No browser or device acceptance from these fixtures. Without Web Locks, use one tab only. Snapshot checks cannot exclude overlapping writes on older clients or unsupported browsers. A lock does not provide crash-atomic commits across multiple keys. A failed write can leave in-memory progress ahead of storage. Physical suspension, audio, frame time, real-device layout and listening remain open. No release approval.
