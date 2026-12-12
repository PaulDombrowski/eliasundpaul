"""Install the tree loader only in the main entry; remove old archive loaders."""
from pathlib import Path
import re
root = Path(__file__).resolve().parents[1]
head = '<script>document.documentElement.classList.add("is-loading")</script><link rel="stylesheet" href="/site-loader.css"/><script defer src="/site-loader.js"></script>'
outline = 'M60 10 82 44H72L95 76H81L108 110H66V130H54V110H12L39 76H25L48 44H38Z'
markup = f'<div id="site-loader" class="site-loader" role="status" aria-label="Seite wird geladen"><svg class="loader-tree" viewBox="0 0 120 144" aria-hidden="true"><g class="loader-tree-sway"><path class="loader-tree-base" d="{outline}"/><path class="loader-tree-outline" d="{outline}" pathLength="100"/></g></svg><button class="site-loader-skip" type="button" hidden>Schon ansehen</button></div>'
for path in [root / 'public/index.html', *(root / 'public/history').glob('*/index.html')]:
    text = path.read_text()
    text = re.sub(r'<script>document.documentElement.classList.add\("is-loading"\)</script><link rel="stylesheet" href="/site-loader.css"/><script defer src="/site-loader.js"></script>', '', text)
    text = re.sub(r'<div id="site-loader".*?</button></div>', '', text)
    if path == root / 'public/index.html':
        text = text.replace('</head>', head + '</head>')
        text = text.replace('<body>', '<body>' + markup)
    path.write_text(text)
