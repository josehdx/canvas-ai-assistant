#!/usr/bin/env python3
# Automatic VERSION.txt bumper & companion-file synchronizer for canvas-ai-assistant (Robo_Panda).
# Keeps VERSION.txt, public/VERSION.txt, package.json, package-lock.json,
# ROBO_dir_structure.txt, CHANGELOG.md, and .env.example synchronized.

import argparse
import datetime
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

SEMVER_RE = re.compile(r'^v?(\d+)\.(\d+)\.(\d+)$')


def normalize_semver(raw: str) -> str:
    m = SEMVER_RE.match(raw.strip())
    if not m:
        raise ValueError(f'Expected SemVer X.Y.Z in VERSION.txt, got: {raw!r}')
    return f'{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))}'


def compute_next_version(current: str, mode: str) -> str:
    norm = normalize_semver(current)
    major, minor, patch = (int(x) for x in norm.split('.'))
    if mode == 'major':
        return f'{major + 1}.0.0'
    if mode == 'minor':
        return f'{major}.{minor + 1}.0'
    return f'{major}.{minor}.{patch + 1}'


def _update_package_json_text(raw: str, target_ver: str) -> str:
    updated, cnt = re.subn(
        r'^(\s*"version"\s*:\s*")([^"]+)(",?)',
        lambda m: f'{m.group(1)}{target_ver}{m.group(3)}',
        raw,
        count=1,
        flags=re.M,
    )
    if cnt != 1:
        raise ValueError('Could not locate top-level "version" field in package.json')
    parsed = json.loads(updated)
    if parsed.get('version') != target_ver:
        raise ValueError('package.json version validation failed after update')
    return updated


def _update_package_lock_text(raw: str, target_ver: str) -> str:
    updated, cnt_top = re.subn(
        r'^(\s*"name"\s*:\s*"[^"]+",\s*\n\s*"version"\s*:\s*")([^"]+)(")',
        lambda m: f'{m.group(1)}{target_ver}{m.group(3)}',
        raw,
        count=1,
        flags=re.M,
    )
    updated, cnt_pkg = re.subn(
        r'("packages"\s*:\s*\{\s*\n\s*""\s*:\s*\{\s*\n(?:\s*"name"\s*:\s*"[^"]+",\s*\n)?\s*"version"\s*:\s*")([^"]+)(")',
        lambda m: f'{m.group(1)}{target_ver}{m.group(3)}',
        updated,
        count=1,
    )
    if cnt_top != 1 or cnt_pkg != 1:
        doc = json.loads(raw)
        doc['version'] = target_ver
        if isinstance(doc.get('packages'), dict) and isinstance(doc['packages'].get(''), dict):
            doc['packages']['']['version'] = target_ver
        updated = json.dumps(doc, indent=2) + '\n'
    parsed = json.loads(updated)
    if parsed.get('version') != target_ver:
        raise ValueError('package-lock.json root version validation failed')
    if parsed.get('packages', {}).get('', {}).get('version') != target_ver:
        raise ValueError('package-lock.json packages[""].version validation failed')
    return updated


def sync_repo_version(
    root: Path,
    target_ver: str,
    note: str = '',
    dry_run: bool = False,
    today: str = '',
) -> list[str]:
    target_ver = normalize_semver(target_ver)
    date_str = today or datetime.date.today().isoformat()
    bullet = note.strip() or 'Automated release version sync across project metadata and documentation.'
    updates: list[tuple[Path, str]] = []

    for rel_ver in ('VERSION.txt', 'public/VERSION.txt'):
        vp = root / rel_ver
        cur_raw = vp.read_text(encoding='utf-8') if vp.exists() else ''
        if cur_raw != f'{target_ver}\n':
            updates.append((vp, f'{target_ver}\n'))

    pkg_p = root / 'package.json'
    if pkg_p.exists():
        pkg_old = pkg_p.read_text(encoding='utf-8')
        pkg_new = _update_package_json_text(pkg_old, target_ver)
        if pkg_new != pkg_old:
            updates.append((pkg_p, pkg_new))

    lock_p = root / 'package-lock.json'
    if lock_p.exists():
        lock_old = lock_p.read_text(encoding='utf-8')
        lock_new = _update_package_lock_text(lock_old, target_ver)
        if lock_new != lock_old:
            updates.append((lock_p, lock_new))

    struct_p = root / 'ROBO_dir_structure.txt'
    if struct_p.exists():
        st_old = struct_p.read_text(encoding='utf-8')
        st_new = re.sub(
            r'(# Canvas AI Assistant \(Robo_Panda\) — Project Directory & Logs Structure \(v)\d+\.\d+\.\d+(\))',
            lambda m: f'{m.group(1)}{target_ver}{m.group(2)}',
            st_old,
            count=1,
        )
        st_new = re.sub(
            r'(Canonical release version \(")\d+\.\d+\.\d+("\))',
            lambda m: f'{m.group(1)}{target_ver}{m.group(2)}',
            st_new,
            count=1,
        )
        st_new = re.sub(
            r'(architectural changelog \(v0\.1\.0 through v)\d+\.\d+\.\d+(\))',
            lambda m: f'{m.group(1)}{target_ver}{m.group(2)}',
            st_new,
            count=1,
        )
        st_new = re.sub(
            r'(Locked dependency tree \(synced to version ")\d+\.\d+\.\d+("\))',
            lambda m: f'{m.group(1)}{target_ver}{m.group(2)}',
            st_new,
            count=1,
        )
        st_new = re.sub(
            r'(header with `v)\d+\.\d+\.\d+(` badge)',
            lambda m: f'{m.group(1)}{target_ver}{m.group(2)}',
            st_new,
            count=1,
        )
        st_new = re.sub(
            r'(polled by `<UpdateBanner />` \(")\d+\.\d+\.\d+("\))',
            lambda m: f'{m.group(1)}{target_ver}{m.group(2)}',
            st_new,
            count=1,
        )
        if st_new != st_old:
            updates.append((struct_p, st_new))

    chg_p = root / 'CHANGELOG.md'
    if chg_p.exists():
        chg_old = chg_p.read_text(encoding='utf-8')
        if f'## [{target_ver}]' not in chg_old:
            entry = (
                f'## [{target_ver}] — {date_str}\n'
                f'### Changed\n'
                f'- {bullet}\n'
            )
            lines = chg_old.splitlines(keepends=True)
            if lines and lines[0].startswith('# '):
                rest = ''.join(lines[1:]).lstrip('\n')
                chg_new = f'{lines[0]}\n{entry}\n{rest}'
            else:
                chg_new = f'{entry}\n{chg_old}'
            updates.append((chg_p, chg_new))

    env_ex_p = root / '.env.example'
    if env_ex_p.exists():
        ev_old = env_ex_p.read_text(encoding='utf-8')
        ev_new = re.sub(
            r'(# Canvas AI Assistant \(Robo_Panda\) — Environment Configuration Template \(v)\d+\.\d+\.\d+(\))',
            lambda m: f'{m.group(1)}{target_ver}{m.group(2)}',
            ev_old,
            count=1,
        )
        if ev_new != ev_old:
            updates.append((env_ex_p, ev_new))

    touched = [p.relative_to(root).as_posix() for p, _ in updates]
    if not dry_run:
        for p, content in updates:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(content, encoding='utf-8')
    return touched


def verify_sync(root: Path) -> None:
    ver_p = root / 'VERSION.txt'
    pub_p = root / 'public' / 'VERSION.txt'
    if not ver_p.exists() or not pub_p.exists():
        raise AssertionError('Missing VERSION.txt or public/VERSION.txt')
    ver = normalize_semver(ver_p.read_text(encoding='utf-8'))
    pub_ver = normalize_semver(pub_p.read_text(encoding='utf-8'))
    if pub_ver != ver:
        raise AssertionError(f'public/VERSION.txt ({pub_ver}) != VERSION.txt ({ver})')
    pkg = json.loads((root / 'package.json').read_text(encoding='utf-8'))
    if pkg.get('version') != ver:
        raise AssertionError(f'package.json version ({pkg.get("version")}) != VERSION.txt ({ver})')
    lock_p = root / 'package-lock.json'
    if lock_p.exists():
        lock = json.loads(lock_p.read_text(encoding='utf-8'))
        if lock.get('version') != ver or lock.get('packages', {}).get('', {}).get('version') != ver:
            raise AssertionError(f'package-lock.json version out of sync with VERSION.txt ({ver})')
    st = (root / 'ROBO_dir_structure.txt').read_text(encoding='utf-8')
    if f'(v{ver})' not in st or f'("{ver}")' not in st:
        raise AssertionError(f'ROBO_dir_structure.txt out of sync with v{ver}')
    chg = (root / 'CHANGELOG.md').read_text(encoding='utf-8')
    if f'## [{ver}]' not in chg:
        raise AssertionError(f'CHANGELOG.md missing section ## [{ver}]')


def git_head_version(root: Path) -> str:
    res = subprocess.run(
        ['git', '-C', str(root), 'show', 'HEAD:VERSION.txt'],
        capture_output=True,
        text=True,
    )
    if res.returncode == 0 and res.stdout.strip():
        return normalize_semver(res.stdout)
    return ''


def run_pre_commit(root: Path) -> int:
    if os.environ.get('SKIP_VERSION_BUMP', '0') == '1':
        print('[INFO] SKIP_VERSION_BUMP=1 — skipping automatic version bump.')
        return 0
    if not shutil.which('git') or not (root / '.git').exists():
        return 0
    staged_res = subprocess.run(
        ['git', '-C', str(root), 'diff', '--cached', '--name-only'],
        capture_output=True,
        text=True,
        check=True,
    )
    staged = [ln.strip() for ln in staged_res.stdout.splitlines() if ln.strip()]
    if not staged:
        return 0

    cur_ver = normalize_semver((root / 'VERSION.txt').read_text(encoding='utf-8'))
    head_ver = git_head_version(root)
    meta_files = {
        'VERSION.txt', 'public/VERSION.txt', 'package.json', 'package-lock.json',
        'ROBO_dir_structure.txt', 'CHANGELOG.md', '.env.example',
    }
    non_meta = [f for f in staged if f not in meta_files]
    shown = ', '.join(f'`{f}`' for f in (non_meta or staged)[:6])
    extra = f' (+{len(non_meta) - 6} more)' if len(non_meta) > 6 else ''
    auto_note = f'Automated pre-commit version bump covering {shown}{extra}.'

    if head_ver and cur_ver == head_ver:
        target_ver = compute_next_version(cur_ver, 'patch')
        touched = sync_repo_version(root, target_ver, note=auto_note)
        action_label = f'{cur_ver} -> {target_ver}'
    else:
        target_ver = cur_ver
        touched = sync_repo_version(root, target_ver, note=auto_note)
        action_label = f'{target_ver} (manual version preserved, synced companion files)'

    if touched:
        subprocess.run(['git', '-C', str(root), 'add', '--', *touched], check=True)
        print(f'[AUTO-VERSION] {action_label} | staged: {", ".join(touched)}')
    return 0


def install_hook(root: Path) -> None:
    hook_p = root / '.githooks' / 'pre-commit'
    if not hook_p.exists():
        raise FileNotFoundError(f'Missing hook file: {hook_p}')
    hook_p.chmod(0o755)
    if shutil.which('git') and (root / '.git').exists():
        subprocess.run(['git', '-C', str(root), 'config', 'core.hooksPath', '.githooks'], check=True)
        print('[OK] Activated Git pre-commit hook (core.hooksPath = .githooks)')
    else:
        print('[INFO] Marked .githooks/pre-commit executable (git repo not detected yet)')


def run_self_test() -> int:
    assert normalize_semver('v1.0.1') == '1.0.1'
    assert compute_next_version('1.0.1', 'patch') == '1.0.2'
    assert compute_next_version('1.0.1', 'minor') == '1.1.0'
    assert compute_next_version('1.0.1', 'major') == '2.0.0'
    with tempfile.TemporaryDirectory(prefix='canvas_bump_selftest_') as tmp:
        troot = Path(tmp)
        (troot / 'public').mkdir()
        (troot / 'VERSION.txt').write_text('1.0.1\n', encoding='utf-8')
        (troot / 'public' / 'VERSION.txt').write_text('1.0.1\n', encoding='utf-8')
        (troot / 'package.json').write_text(
            '{\n  "name": "canvas-ai-assistant",\n  "version": "1.0.1"\n}\n',
            encoding='utf-8',
        )
        (troot / 'package-lock.json').write_text(
            '{\n  "name": "canvas-ai-assistant",\n  "version": "1.0.1",\n'
            '  "packages": {\n    "": {\n      "name": "canvas-ai-assistant",\n      "version": "1.0.1"\n    }\n  }\n}\n',
            encoding='utf-8',
        )
        (troot / 'ROBO_dir_structure.txt').write_text(
            '# Canvas AI Assistant (Robo_Panda) — Project Directory & Logs Structure (v1.0.1)\n'
            '├── VERSION.txt # Canonical release version ("1.0.1")\n'
            '├── CHANGELOG.md # Release history and architectural changelog (v0.1.0 through v1.0.1)\n'
            '├── package-lock.json # Locked dependency tree (synced to version "1.0.1")\n'
            '│   │   ├── layout.tsx # Root layout, header with `v1.0.1` badge\n'
            '    ├── VERSION.txt # Public runtime version file polled by `<UpdateBanner />` ("1.0.1")\n',
            encoding='utf-8',
        )
        (troot / 'CHANGELOG.md').write_text(
            '# Canvas AI Assistant — Changelog\n\n## [1.0.1] — 2026-12-10\n### Added\n- Init.\n',
            encoding='utf-8',
        )
        (troot / '.env.example').write_text(
            '# Canvas AI Assistant (Robo_Panda) — Environment Configuration Template (v1.0.1)\n',
            encoding='utf-8',
        )
        touched = sync_repo_version(troot, '1.0.2', note='Self-test bump.', today='2026-12-11')
        assert set(touched) == {
            'VERSION.txt', 'public/VERSION.txt', 'package.json', 'package-lock.json',
            'ROBO_dir_structure.txt', 'CHANGELOG.md', '.env.example',
        }
        verify_sync(troot)
        assert '(v1.0.2)' in (troot / '.env.example').read_text(encoding='utf-8')
        assert sync_repo_version(troot, '1.0.2', note='Idempotent.') == []
    print('[PASS] scripts/bump_version.py self-test passed')
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description='Bump or sync canvas-ai-assistant VERSION.txt and companion files.')
    ap.add_argument('--root', default=str(Path(__file__).resolve().parent.parent))
    grp = ap.add_mutually_exclusive_group()
    grp.add_argument('--patch', action='store_true', help='Increment patch version X.Y.Z -> X.Y.(Z+1) (default)')
    grp.add_argument('--minor', action='store_true', help='Increment minor version X.Y.Z -> X.(Y+1).0')
    grp.add_argument('--major', action='store_true', help='Increment major version X.Y.Z -> (X+1).0.0')
    grp.add_argument('--set', dest='set_ver', metavar='X.Y.Z', help='Set explicit SemVer (e.g. 1.0.2 or 2.0.0)')
    grp.add_argument('--sync-only', action='store_true', help='Sync companion files to current VERSION.txt')
    grp.add_argument('--pre-commit', action='store_true', help='Run automatic Git pre-commit hook logic')
    grp.add_argument('--verify-sync', action='store_true', help='Verify VERSION.txt matches companion files')
    grp.add_argument('--install-hook', action='store_true', help='Configure git core.hooksPath to .githooks')
    grp.add_argument('--self-test', action='store_true', help='Run isolated sandbox unit tests')
    ap.add_argument('--note', default='', help='Custom CHANGELOG.md bullet note')
    ap.add_argument('--dry-run', action='store_true', help='Preview changes without writing files')
    args = ap.parse_args()

    if args.self_test:
        return run_self_test()
    root = Path(args.root).resolve()
    if args.install_hook:
        install_hook(root)
        return 0
    if args.verify_sync:
        verify_sync(root)
        print(f'[OK] VERSION.txt ({(root / "VERSION.txt").read_text(encoding="utf-8").strip()}) is synced.')
        return 0
    if args.pre_commit:
        return run_pre_commit(root)

    cur_ver = normalize_semver((root / 'VERSION.txt').read_text(encoding='utf-8'))
    if args.sync_only:
        target = cur_ver
    elif args.set_ver:
        target = normalize_semver(args.set_ver)
    elif args.major:
        target = compute_next_version(cur_ver, 'major')
    elif args.minor:
        target = compute_next_version(cur_ver, 'minor')
    else:
        target = compute_next_version(cur_ver, 'patch')

    touched = sync_repo_version(root, target, note=args.note, dry_run=args.dry_run)
    prefix = '[DRY-RUN]' if args.dry_run else '[BUMPED]'
    print(f'{prefix} {cur_ver} -> {target} | files: {", ".join(touched) if touched else "already synced"}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
