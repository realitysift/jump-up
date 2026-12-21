# Jump Up R12 · recovery and QA

This directory is the public QA entry point. The branch commit identifies this transport. The game commit is **4403870be4031e55870341a79d887663c957ba69**, parent **deb67d280692f451e80bd6c6684fe8030fa88f03**. The historic branch names contain “private” even though both repositories are public.

## Clean recovery

From this directory with Python 3.9+, Git and Node 22 available, use a new destination under an existing folder. Review the script and compare the pins with the team register first.

    python3 recover.py /tmp/ju-r12-review

The script requests the existing public transport over HTTPS with Git credential helpers, interactive prompts and user Git configuration disabled. It checks the mirror head, 31 parts and full bundle, then verifies a fresh clone, the parent and the 62 source files under source/. The source snapshot is for review. Use the recovered checkout for builds because it contains the complete source, assets and history. This keeps a single copy of the original package on GitHub. If the public transport is unavailable the operation fails closed. No accounts, tokens or changes to repository permissions are needed by the script.

## Existing mirror

When the mirror has already been fetched, use a fresh scratch folder in that checkout and verify its commit before extracting.

    git fetch --no-tags origin refs/heads/private/ju-r12-touch-4403870be403
    test "$(git rev-parse FETCH_HEAD)" = d2ce979b9452cc1eb5c392b336ee1c54a015a578 || exit 1
    scratch=$(mktemp -d)
    git archive FETCH_HEAD Jump-Up/R12 | tar -xf - -C "$scratch"

Pass --parts "$scratch/Jump-Up/R12" to recover.py. Report this as supplied parts. The mirror repository is realitysift/AJ-Labs-Test. The expected R12.bundle SHA256 is 4a5429e93a317a76657f5f7ad1ae4db2416953bffe2dcf5b2ceaa9687dc6f022.

## Verification

In the recovered checkout run the following independently.

    python3 -B night/build.py
    sha256sum JumpUp-CPU19.html
    node night/stage2_m2.cjs

Expected HTML SHA256 is 7cb359b9c1f1d3dfe519ca67356bd360bb3ddc7cc9d2338f2c516238652f3157. Require exit zero and both 139 ms meter-gap checks. Stage 2 is diagnostic only. A successful smoke check gives no release approval.

Keep real-device, listening, and gameplay evidence separate. Retest stale district input before resize or capture-loss notifications, and incomplete duel audio windows. Use a disposable profile. Never use a live save.
