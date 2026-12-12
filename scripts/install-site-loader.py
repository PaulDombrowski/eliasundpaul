"""Install the shared pre-React loader in the main and historical HTML entries."""
from pathlib import Path
root = Path(__file__).resolve().parents[1]
head = '<script>document.documentElement.classList.add("is-loading")</script><link rel="stylesheet" href="/site-loader.css"/><script defer src="/site-loader.js"></script>'
markup = '<div id="site-loader" class="site-loader" role="status" aria-live="polite"><div class="site-loader-wordmark">weihnachtsbengels.gay</div><div class="site-loader-note">Ein kleiner Moment …</div><button class="site-loader-skip" type="button" hidden>Schon ansehen</button></div>'
for path in [root / 'public/index.html', *(root / 'public/history').glob('*/index.html')]:
    text = path.read_text()
    if 'site-loader.js' in text:
        continue
    text = text.replace('</head>', head + '</head>')
    text = text.replace('<body>', '<body>' + markup)
    path.write_text(text)
