// Copia la documentación del plugin a la web y la adapta para Starlight.
// Uso: node preparar.mjs <carpeta del plugin>
//
// - Cada docs/*.md pasa a src/content/docs/ con su título como frontmatter.
// - docs/README.md pasa a ser «Dónde está cada cosa» (indice.md).
// - Se quitan el menú de arriba, el índice «En esta página» y el anterior/siguiente de abajo:
//   en la web ya los pone Starlight.
// - Los enlaces entre páginas y las imágenes pasan a rutas de la web.
// - La portada (src/content/docs/index.mdx) es propia de la web; usa la captura vista-general.png.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const BASE = "/opencode-panel-docs"
const plugin = process.argv[2]
if (!plugin) throw new Error("Uso: node preparar.mjs <carpeta del plugin>")

const destino = "src/content/docs"
for (const f of readdirSync(destino)) if (f.endsWith(".md")) rmSync(join(destino, f))
rmSync("public/img", { recursive: true, force: true })
cpSync(join(plugin, "docs/img"), "public/img", { recursive: true })

const pagina = (archivo) => (archivo === "README.md" ? "indice" : archivo.replace(/\.md$/, ""))

function adaptar(texto, archivo) {
  texto = texto.replace(/\r\n/g, "\n") // los checkouts de Windows traen CRLF
  let titulo = archivo === "README.md" ? "Dónde está cada cosa" : ""
  texto = texto.replace(/^# (.+)\n+/, (_, t) => ((titulo ||= t.replace(/`/g, "")), ""))
  texto = texto
    .replace(/^\[Proyecto\]\(\.\.\/README\.md\).*\n\n?/m, "")
    .replace(/^\[← Volver al README\]\(\.\.\/README\.md\)\n\n?/m, "")
    .replace(/^\*\*En esta página:\*\*.*\n\n?/m, "")
    .replace(/\n---\n\n← .*\n?$/, "\n")
    .replace(/\]\(\.\.\/README\.md\)/g, `](${BASE}/)`)
    .replace(/\]\(([\w-]+)\.md(#[^)]*)?\)/g, (_, f, ancla = "") => `](${BASE}/${pagina(f + ".md")}/${ancla})`)
    .replace(/(src="|\]\()img\//g, `$1${BASE}/img/`)
  return `---\ntitle: ${JSON.stringify(titulo)}\n---\n\n${texto}`
}

const hechas = []
for (const f of readdirSync(join(plugin, "docs"))) {
  if (!f.endsWith(".md")) continue
  writeFileSync(join(destino, pagina(f) + ".md"), adaptar(readFileSync(join(plugin, "docs", f), "utf8"), f))
  hechas.push(pagina(f))
}
// Versiones antiguas del plugin no tienen docs/README.md
if (!existsSync(join(destino, "indice.md")))
  writeFileSync(join(destino, "indice.md"), '---\ntitle: "Dónde está cada cosa"\n---\n\nMira el menú de la izquierda.\n')
console.log("Páginas:", hechas.join(", "))
