"""Package the Vite build as a double-clickable HTML demo."""
from pathlib import Path
import base64
import re

root = Path(__file__).resolve().parents[1] / 'dist'
html = (root / 'index.html').read_text()
assets = root / 'assets'
script_path = next(assets.glob('index-*.js'))
script = script_path.read_text()
for logo in (root / 'logos').glob('*.svg'):
    uri = 'data:image/svg+xml;base64,' + base64.b64encode(logo.read_bytes()).decode()
    script = script.replace('./logos/' + logo.name, uri)
html = re.sub(r'<script type="module"[^>]+></script>', '', html)
html = re.sub(r'<link rel="stylesheet" crossorigin[^>]+>', lambda _: '<style>' + next(assets.glob('index-*.css')).read_text() + '</style>', html)
html = re.sub(r'<link[^>]+(?:googleapis|gstatic|favicon)[^>]+>', '', html)
html = html.replace('</body>', '<script type="module">' + script.replace('</script', r'<\/script') + '</script></body>')
(root / 'Kudos-demo.html').write_text(html)
