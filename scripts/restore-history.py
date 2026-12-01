"""Build isolated historical pages from the repository's original Git snapshots."""
import io
import json
import os
from pathlib import Path
import re
import subprocess
import tarfile
import tempfile

root = Path(__file__).resolve().parents[1]
versions = {2023: '6c6d95a', 2024: 'cfae5bb', 2025: 'a631879'}
for year, commit in versions.items():
    with tempfile.TemporaryDirectory(prefix=f'angels-{year}-') as work:
        work = Path(work)
        archive = subprocess.check_output(['git', 'archive', commit, 'src', 'public', 'package.json'], cwd=root)
        with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
            tar.extractall(work, filter='data')
        (work / 'node_modules').symlink_to(root / 'node_modules', target_is_directory=True)
        # Repair historical absolute asset paths for the independent archive URL.
        css = work / 'src/App.css'
        text = css.read_text()
        text = re.sub(r"url\(['\"]?/public/([^)'\"]+)['\"]?\)", lambda m: "url('../public/" + m[1].replace('\\ ', ' ') + "')", text)
        css.write_text(text)
        # Old HTML contains a previous build's injected bundle. CRA injects the actual bundle.
        html = work / 'public/index.html'
        text = html.read_text()
        text = re.sub(r'<script\b[^>]*src="[^"]*static/js/[^>]*></script>', '', text)
        text = re.sub(r'<link\b[^>]*href="[^"]*static/css/[^>]*>', '', text)
        html.write_text(text)
        env = dict(os.environ, PUBLIC_URL=f'/history/{year}', BUILD_PATH=str(root / f'public/history/{year}'), GENERATE_SOURCEMAP='false', DISABLE_ESLINT_PLUGIN='true')
        subprocess.run(['node', str(root / 'node_modules/react-scripts/scripts/build.js')], cwd=work, env=env, check=True)
        (root / f'public/history/{year}/source.json').write_text(json.dumps({'year': year, 'commit': commit, 'asset_path_repairs_only': True}, indent=2))
