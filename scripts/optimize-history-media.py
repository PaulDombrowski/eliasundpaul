"""Optimize the isolated 2023/24 builds without changing their original layout.

Run with Pillow installed after restoring historical builds. Outputs are cached
by source path and content; bundle names change so browsers get the updated code.
"""
from pathlib import Path
from urllib.parse import unquote
import hashlib
import re
from PIL import Image

root = Path(__file__).resolve().parents[1]
public = root / 'public'
for year in (2023, 2024):
    page = public / 'history' / str(year)
    optimized = page / 'optimized-media'
    optimized.mkdir(exist_ok=True)
    total_before = total_after = 0
    cache = {}

    def convert(url):
        global total_before, total_after
        if '/optimized-media/' in url:
            with Image.open(public / unquote(url).lstrip('/')) as image:
                return url, image.width, image.height
        if url in cache:
            return cache[url]
        source = public / unquote(url).lstrip('/')
        digest = hashlib.sha256(source.read_bytes()).hexdigest()[:12]
        output = optimized / f'{source.stem[:40]}-{digest}.webp'
        with Image.open(source) as image:
            image.thumbnail((1600, 1800), Image.Resampling.LANCZOS)
            image.save(output, 'WEBP', quality=85, method=6)
            result = ('/' + output.relative_to(public).as_posix(), image.width, image.height)
        total_before += source.stat().st_size
        total_after += output.stat().st_size
        cache[url] = result
        return result

    def update_bundle(path, text):
        if text == path.read_text():
            return
        # All entry references must use the new content-derived name.
        suffix = path.suffix
        name = f'main.{hashlib.sha256(text.encode()).hexdigest()[:8]}{suffix}'
        new_path = path.with_name(name)
        new_path.write_text(text)
        for entry in (page / 'index.html', page / 'asset-manifest.json'):
            entry.write_text(entry.read_text().replace(path.name, name))
        if new_path != path:
            path.unlink()

    for bundle in (page / 'static/js').glob('main*.js'):
        text = bundle.read_text()
        count = [0]
        def patch_image(match):
            url, width, height = convert(match[1])
            first = count[0] == 0
            count[0] += 1
            return '"img",{className:"image",src:"' + url + '",width:' + str(width) + ',height:' + str(height) + ',loading:"' + ('eager' if first else 'lazy') + '",decoding:"async",fetchPriority:"' + ('high' if first else 'auto') + '",'
        text = re.sub(r'"img",\{className:"image",src:"([^"]+)",(?:width:\d+,height:\d+,loading:"[^"]+",decoding:"async",fetchPriority:"[^"]+",)?', patch_image, text)
        update_bundle(bundle, text)
    for bundle in (page / 'static/css').glob('main*.css'):
        text = bundle.read_text()
        def patch_background(match):
            return 'url(' + convert(match[1])[0] + ')'
        text = re.sub(r'url\((/history/[^)]+\.png)\)', patch_background, text)
        if '.image{height:auto}' not in text:
            text += '\n.image{height:auto}\n'
        update_bundle(bundle, text)
    print(f'{year}: optimized {len(cache)} assets, {total_before:,} -> {total_after:,} bytes')
