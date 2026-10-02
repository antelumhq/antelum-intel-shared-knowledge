# Git hand-over for the Y5AM OS

The OS repository on GitHub (`youssefkhammassi/Y5AM-OS`, private) follows the kit. The copy on the
work machine becomes local-only. These commands are run by hand; an agent is not allowed to
re-point a remote.

**State on 2026-10-01:** steps 1 and 2 were run on the work machine. The kit's `y5am-os/` is a
repository with the sanitising commit on top of the GitHub history, and `C:/Y5AMOS` has no
remote. What remains is the push: `cd <kit>/y5am-os && git push origin main`.

## 1. The kit copy takes the remote

`y5am-os/` in the kit started as a plain file copy of the tracked files (no `.git`). Turning it
into the repository:

```
cd <kit>/y5am-os
git init -b main
git remote add origin https://github.com/youssefkhammassi/Y5AM-OS.git
git fetch origin
git reset --soft origin/main
git add -A
git commit -m "The OS leaves the employer: work mode is Antelum, personal mode stays, company configuration removed"
git push origin main
```

`git reset --soft origin/main` keeps the full history and stages the sanitised tree on top of it,
so the push is one commit that shows exactly what left.

## 2. The work copy goes local

```
cd C:/Y5AMOS
git remote remove origin
```

The thirteen uncommitted changes stay where they are. Commit them locally if wanted; nothing
pushes anywhere afterwards. Then remove the personal mode from `os-config.json` and delete
`artifacts/personal/` (the kit holds the copy).

## 3. On the personal machine

Stage 5 of `setup-stages.md` clones the repository from GitHub instead of copying the folder:

```
git clone https://github.com/youssefkhammassi/Y5AM-OS.git C:/Y5AMOS
```

The rings, snapshots and credentials are gitignored, so `artifacts/personal/` is copied from the
kit by hand after the clone.
