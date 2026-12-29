"""Create a portable single-file version of the static workspace."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
html = (ROOT / "index.html").read_text(encoding="utf-8")
css = (ROOT / "styles.css").read_text(encoding="utf-8")
engine = (ROOT / "engine.js").read_text(encoding="utf-8").replace("export const ", "const ").replace("export function ", "function ")
app = (ROOT / "app.js").read_text(encoding="utf-8")
app = app.replace("import { analyze, derive, exportText, FIELDS } from './engine.js';", "")
html = html.replace('<link rel="stylesheet" href="./styles.css">', "<style>\n" + css + "\n</style>")
html = html.replace('<script type="module" src="./app.js"></script>', "<script>\n" + engine + "\n" + app + "\n</script>")
destination = ROOT / "dist" / "briefready.html"
destination.parent.mkdir(exist_ok=True)
destination.write_text(html, encoding="utf-8")
print(destination)
