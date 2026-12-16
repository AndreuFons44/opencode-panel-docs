# opencode-panel-docs

Web de documentación de [opencode-panel](https://github.com/AndreuFons44/opencode-panel-plugin):
**https://andreufons44.github.io/opencode-panel-docs/**

Aquí no se escribe documentación. Los textos y las capturas viven en el repositorio del plugin
(`docs/` y `README.md`) y se cambian en la misma PR que el código. Este repositorio solo los
convierte en web con [Astro Starlight](https://starlight.astro.build/) y la publica en GitHub Pages.

## Cómo se actualiza

La acción **Web** (`.github/workflows/web.yml`) baja los `docs/` del plugin de la rama `main` (la de
las versiones; se puede cambiar con la variable del repositorio `PLUGIN_REF`), los adapta con `preparar.mjs`, genera la web y la publica. Se lanza:

- a mano: *Actions › Web › Run workflow* (se puede elegir otra rama o etiqueta del plugin);
- cada día a las 5:17 (UTC);
- con cada cambio en este repositorio.

El plugin es público, así que la acción no necesita ningún token. Si algún día vuelve a ser privado,
hay que crear el secreto `PLUGIN_TOKEN`: un token *fine-grained* de GitHub con acceso de solo lectura
(*Contents: Read-only*) a `opencode-panel-plugin`.

## Qué hay aquí

- `src/content/docs/index.mdx`: la portada (hero con el botón de descarga y tarjetas). Es lo único
  escrito aquí; no sale en el buscador.
- `preparar.mjs`: copia los `docs/` del plugin (con sus carpetas) a `src/content/docs/` y las capturas a
  `public/img/`. Pone el título de cada página como frontmatter, pasa `docs/README.md` a «Dónde está
  cada cosa», quita las migas de pan y arma el menú lateral desde `docs/menu.json` del plugin.
- `astro.config.mjs`: título, idiomas (de momento, español) y el menú lateral que genera `preparar.mjs`.
- `src/styles/marca.css`: el naranja de la marca y el degradado de la portada.

## Verla en local

```
npm install
node preparar.mjs ../opencode-panel-plugin
npm run dev
```
