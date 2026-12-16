# opencode-panel-docs

Web de documentación de [opencode-panel](https://github.com/AndreuFons44/opencode-panel-plugin):
**https://andreufons44.github.io/opencode-panel-docs/**

Aquí no se escribe documentación. Los textos y las capturas viven en el repositorio del plugin
(`docs/` y `README.md`) y se cambian en la misma PR que el código. Este repositorio solo los
convierte en web con [MkDocs Material](https://squidfunk.github.io/mkdocs-material/) y la publica en
GitHub Pages.

## Cómo se actualiza

La acción **Web** (`.github/workflows/web.yml`) baja los `docs/` de la rama `main` del plugin (la de
las versiones), los adapta con `preparar.py`, genera la web y la publica. Se lanza:

- a mano: *Actions › Web › Run workflow* (se puede elegir otra rama o etiqueta del plugin);
- cada día a las 5:17 (UTC);
- con cada cambio en este repositorio.

Mientras el plugin sea privado, la acción necesita el secreto `PLUGIN_TOKEN`: un token *fine-grained*
de GitHub con acceso de solo lectura (*Contents: Read-only*) al repositorio `opencode-panel-plugin`.
Cuando el plugin sea público, se puede borrar.

## Qué hace `preparar.py`

- El `README.md` del plugin pasa a ser la portada, con el botón para descargar la última versión.
- `docs/README.md` pasa a ser «Dónde está cada cosa».
- Quita de cada página el menú de arriba, el índice «En esta página» y el anterior/siguiente: en la
  web ya los pone el tema.

## Verla en local

```
pip install -r requirements.txt
python preparar.py ../opencode-panel-plugin
mkdocs serve
```
