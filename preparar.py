"""Copia la documentación del plugin a web/ y la adapta para la web.

Uso: python preparar.py <carpeta del plugin>

- El README del plugin pasa a ser la portada (index.md), con el botón de descarga.
- docs/README.md pasa a ser «Dónde está cada cosa» (indice.md).
- Se quitan el menú de arriba, el índice «En esta página» y el anterior/siguiente de abajo de
  cada página: en la web ya los pone el tema.
"""
import re, shutil, sys
from pathlib import Path

REPO = "https://github.com/AndreuFons44/opencode-panel-plugin"
ZIP = f"{REPO}/releases/latest/download/opencode-panel.zip"

plugin = Path(sys.argv[1])
web = Path(__file__).parent / "web"
shutil.rmtree(web, ignore_errors=True)
shutil.copytree(plugin / "docs", web)
extra = Path(__file__).parent / "extra"  # archivos propios de la web, si hay
if extra.exists():
    shutil.copytree(extra, web, dirs_exist_ok=True)


def limpiar(texto: str) -> str:
    # Menú entre páginas (línea que empieza por el enlace al proyecto) y pie anterior/siguiente
    texto = re.sub(r"^\[Proyecto\]\(\.\./README\.md\).*\n\n?", "", texto, flags=re.M)
    texto = re.sub(r"^\[← Volver al README\]\(\.\./README\.md\)\n\n?", "", texto, flags=re.M)
    texto = re.sub(r"\n---\n\n← .*\n?$", "\n", texto)
    texto = re.sub(r"^\*\*En esta página:\*\*.*\n\n?", "", texto, flags=re.M)
    texto = texto.replace("](../README.md)", "](index.md)")
    texto = re.sub(r"\]\(README\.md(#[^)]*)?\)", r"](indice.md\1)", texto)
    return texto


for md in web.glob("*.md"):
    md.write_text(limpiar(md.read_text(encoding="utf-8")), encoding="utf-8")

indice = web / "README.md"
if indice.exists():
    indice.rename(web / "indice.md")
else:  # versiones antiguas del plugin no tienen portada de docs
    (web / "indice.md").write_text("# Dónde está cada cosa\n\nMira el menú de la izquierda.\n", encoding="utf-8")

portada = (plugin / "README.md").read_text(encoding="utf-8")
portada = portada.replace("](docs/", "](").replace('src="docs/', 'src="')
portada = re.sub(r"\]\(README\.md(#[^)]*)?\)", r"](indice.md\1)", portada)
boton = (
    f"[:material-download: Descargar opencode-panel.zip]({ZIP}){{ .md-button .md-button--primary }}\n"
    f"[Todas las versiones]({REPO}/releases){{ .md-button }}\n"
)
# El botón, justo después del primer párrafo
partes = portada.split("\n\n", 2)
portada = "\n\n".join(partes[:2] + [boton] + partes[2:])
(web / "index.md").write_text(portada, encoding="utf-8")
web.joinpath("README.md").unlink(missing_ok=True)
print("web/ lista:", sorted(p.name for p in web.glob("*.md")))
