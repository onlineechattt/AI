"""Local setup diagnostics and project preparation. No network access or rendering."""
from pathlib import Path
import argparse
import ast
import json
import os
import shutil
import subprocess
import sys

KIT = Path(__file__).resolve().parent.parent
DEMO = KIT / 'demo'
DETAIL = DEMO / 'detail'
MODULES = ('bg buildings2d creatures depth engine fauna ghost krasue menus '
           'people3 sets sets2 sets_g sysui timefx ui').split()
CHECKS = 'contrast face foot head layer layout motion shot sub'.split()


def require(base, names):
    missing = [name for name in names if not (base / name).is_file()
               or not (base / name).stat().st_size]
    if missing:
        raise ValueError('Missing files: ' + ', '.join(missing))


def doctor():
    require(KIT, ['SKILL.md', 'STYLE.md', 'DEMO.md', 'LICENSE', 'NOTICE.md',
                  'style.json', 'scripts/score.py', 'demo/film.js', 'demo/mix.py',
                  'demo/preview.html', 'demo/index.html', 'demo/shots.js',
                  'demo/rig.js', 'demo/engine.js', 'demo/core/lib.js', 'demo/core/LICENSE',
                  'demo/build.sh'] + ['checks/' + c + 'check.mjs' for c in CHECKS])
    require(DETAIL, [n + '.js' for n in MODULES] + ['acting.js', 'rig_cast3.js',
            'blender/kit.py', 'blender/sample_village.py', 'blender/village_marks.json',
            'blender/village_wide.png', 'sheet.js', 'village.js'])
    for parent in (DEMO, DETAIL):
        require(parent / 'fonts', ['OFL.txt'] + [
            f'kanit-{lang}-{w}-normal.woff2'
            for lang in ('thai', 'latin') for w in (400, 600, 700)])
    if json.loads((KIT / 'style.json').read_text('utf-8'))['slug'] != 'whatif-flat':
        raise ValueError('Incorrect style identifier')
    for py in KIT.rglob('*.py'):
        ast.parse(py.read_text('utf-8'), filename=py.name)
    print('OK: What-If Flat kit, rig v3, Thai/Latin fonts, village plate, nine optional checks.')
    print('Python', sys.version.split()[0])
    for command in ('node', 'ffmpeg', 'ffprobe', 'sh', 'blender'):
        print(command, 'on PATH' if shutil.which(command) else 'not on PATH')
    lib = Path(os.environ.get('LEMO_OPUSCAR_HOME') or Path.home() / 'lemo-opuscar')
    for label, paths in {
        'Lemo renderer': ['core/render/video.mjs'],
        'Playwright package': ['node_modules/playwright-core/package.json'],
        'Lemo Python environment': ['.venv/bin/python', '.venv/Scripts/python.exe'],
    }.items():
        print(label, 'found' if any((lib / f).is_file() for f in paths) else 'not found')
    print('Presence check only. Nothing installed or rendered.')


def init(dest):
    if dest == KIT or KIT in dest.parents:
        raise ValueError('Choose a new project outside the skill.')
    if dest.exists():
        raise ValueError('Destination exists. Choose a new project directory.')
    doctor()
    dest.mkdir(parents=True)
    for name in MODULES:
        shutil.copy2(DETAIL / (name + '.js'), dest)
    shutil.copy2(DETAIL / 'rig_cast3.js', dest / 'rig.js')
    for name in ('fonts', 'core'):
        shutil.copytree((DETAIL if name == 'fonts' else DEMO) / name, dest / name)
    for name in ('shots.js', 'build.sh'):
        shutil.copy2(DEMO / name, dest)
    for name in ('LICENSE', 'NOTICE.md'):
        shutil.copy2(KIT / name, dest)
    shutil.copy2(KIT / 'scripts/score.py', dest / 'mix.py')
    (dest / 'index.html').write_text(
        '<!doctype html><html lang="en"><meta charset="utf-8"><title>What-If Flat</title>'
        '<style>body{margin:0}canvas{display:block}</style>'
        '<canvas id="c" width="1080" height="1920"></canvas>'
        '<script type="module" src="./film.js"></script></html>\n', encoding='utf-8')
    # Keep separate films from overwriting one another's renders.
    script = (dest / 'build.sh').read_text('utf-8')
    script = script.replace('$HERE/../build', '$HERE/build').replace('whatif-zombie.mp4', 'film.mp4')
    (dest / 'build.sh').write_bytes(script.encode())
    print('Ready. Add film.js and cast.js for the brief. See DEMO.md.')


def check(dest):
    require(dest, ['index.html', 'film.js', 'rig.js', 'engine.js', 'core/lib.js',
                   'fonts/OFL.txt', 'mix.py', 'build.sh'])
    ast.parse((dest / 'mix.py').read_text('utf-8'))
    if not shutil.which('node'):
        raise ValueError('Install Node 20+ for the JS syntax check.')
    for file in sorted(dest.glob('*.js')):
        result = subprocess.run(['node', '--input-type=module', '--check'],
                                input=file.read_bytes(), capture_output=True)
        if result.returncode:
            raise ValueError(f'{file.name}: {result.stderr.decode(errors="replace")}')
    print('OK: entry files and source syntax. Browser and visual checks are separate.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['doctor', 'init', 'check'])
    parser.add_argument('project', nargs='?')
    args = parser.parse_args()
    try:
        if args.action == 'doctor':
            doctor()
        elif not args.project:
            parser.error('A project path is required.')
        else:
            {'init':init,'check':check}[args.action](Path(args.project).resolve())
    except (ValueError, OSError, SyntaxError) as error:
        parser.exit(1, f'What-If Flat: {error}\n')
