"""Prepare a new static release directory from the offline campus site."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import copyfile

MEDIA = 'https://sipailou-campus-d7fgomb6802983f0-1525512341.tcloudbaseapp.com/campus-v2/'
DEMO = 'architecture-demo/'
PATHS = {
    '../assets/photos/': 'assets/photos/',
    './assets/covers/': DEMO + 'assets/covers/',
    'assets/optimized/': DEMO + 'assets/optimized/',
}


def build(source, output, iflink):
    if output.resolve().is_relative_to(source.resolve()):
        raise ValueError('Output must be outside the source directory')
    output.mkdir(parents=True, exist_ok=False)
    for file in source.rglob('*'):
        if not file.is_file():
            continue
        name = file.relative_to(source).as_posix()
        if name.startswith('.poteto/'):
            continue
        if iflink and (name.startswith(tuple(PATHS.values())) or
                       name == DEMO + 'assets/hall-article/content.json'):
            continue
        dest = output / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        if iflink and name == DEMO + 'hall-article.html':
            target = 'https://luo686.github.io/sipailou-campus-source/' + name
            dest.write_bytes(('<!doctype html><meta charset="utf-8"><script>location.replace("' +
                              target + '"+location.search+location.hash)</script>').encode())
        elif name.startswith(DEMO) and file.suffix in {'.html', '.js', '.css'}:
            text = file.read_text(encoding='utf8')
            for local, remote in PATHS.items():
                text = text.replace(local, MEDIA + remote)
            dest.write_bytes(text.encode())
        else:
            copyfile(file, dest)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--iflink', action='store_true')
    args = parser.parse_args()
    build(args.source, args.output, args.iflink)
