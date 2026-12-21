# Jump Up R16 • bedroom lesson recovery

QA candidate only. The transport and game commits differ. Compare the transport branch and commit with the team register before running anything. The manifest pins the game, parent, complete bundle, playable, increments and changed files.

## Recovery

From the repository root, use Git, Python 3.9+, Node 22+ and an unused destination.

    python3 -I -B qa/r16/recover.py /tmp/ju-r16-review
    cd /tmp/ju-r16-review
    git log -1 --format="%H %P"
    sha256sum R16.bundle JumpUp-CPU19.html
    python3 -B qa-r16/lesson.py JumpUp-CPU19.html
    python3 -B qa-r15/check.py JumpUp-CPU19.html
    python3 -B qa-r15/history.py JumpUp-CPU19.html
    node night/stage2_m2.cjs

The script checks all 31 parts of the existing public R12 mirror in realitysift/AJ-Labs-Test at d2ce979b9452cc1eb5c392b336ee1c54a015a578. All subsequent increments are in this checkout. It disables credential helpers and prompts, verifies each assembled bundle, clones R16, checks Git objects and source scope, then builds and runs smoke checks. Use --parts /path/to/Jump-Up/R12 for previously verified offline parts. Report which route actually worked. The resulting complete R16.bundle needs no network to restore.

## Changes and developer checks

On R15, PLAY A, CUE A and PLAY A again could open the speed card even at zero volume, with the fader fully right or while B kept playing. Reproduce with python3 -B qa-r16/lesson.py /path/to/R15.html --baseline. The script requires the exact R15 hash for that control.

R16 highlights CUE B, LEVELS and VOL A or the crossfader when needed, keeping the learner at the same step until the control state is corrected. The thresholds follow the deck's existing volume and B end checks. The blend now tells you which direction to move, then counts beats one to four. Hold duration, sync, audio, scoring, career, CPU, lettering on the controls and music are unchanged.

The shipped lesson loop and mixer gain formula ran against simulated controls, audio time and UI elements. 62 checks passed on V8 and JavaScriptCoreGTK 4.1 (add --jsc). This tests gain targets and state, without decoding sound or measuring human audibility. Career 284, Node lock manager 20 rounds, Free Roam 96 visits plus 132 history assertions, district 60 and combined controls 108 passed. R12 original input replay, Stage 0, Stage 1, Stage 2 shadow, meter and clock fixtures exited zero. Both venues flagged the 139 ms gap.

## Independent checks still needed

Use a disposable profile. In the bedroom try starting B first, moving the fader fully right, reducing A volume to zero and switching to EQ. Follow the indicated recovery in order. Repeat during CUE and replay. Check the correct target on both 568×320 and 844×390, portrait return and Help. Complete SYNC B, interrupt a centre hold, approach from each side, hold four beats, slide to B and Send clip. Check Redo, sound, UI fit and frame timing. This is a coaching change. Other possible reasons for silence such as device mute or audio suspension are outside the test. No native browser, phone, listening or release verdict is implied.
