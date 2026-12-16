// Copia la documentación del plugin a la web y la adapta para Starlight.
// Uso: node preparar.mjs <carpeta del plugin>
//
// - Cada docs/**/*.md pasa a src/content/docs/ con su título (el # de arriba) como frontmatter.
//   El README.md de una carpeta es la portada de esa carpeta; docs/README.md es «Dónde está cada cosa».
// - Se quitan las migas de pan de arriba («Documentación › …»): en la web ya está el menú lateral.
// - Los enlaces entre páginas y las imágenes pasan a rutas de la web.
// - El menú lateral sale de docs/menu.json y se escribe en src/menu.generado.json.
// - La portada (src/content/docs/index.mdx) es propia de la web.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { dirname, join, posix } from "node:path"

const BASE = "/opencode-panel-docs"
const plugin = process.argv[2]
if (!plugin) throw new Error("Uso: node preparar.mjs <carpeta del plugin>")
const docs = join(plugin, "docs")
const destino = "src/content/docs"

// Limpia lo generado la vez anterior (la portada index.mdx se queda)
for (const f of readdirSync(destino)) if (f !== "index.mdx") rmSync(join(destino, f), { recursive: true, force: true })
rmSync("public/img", { recursive: true, force: true })
cpSync(join(docs, "img"), "public/img", { recursive: true })

/** Todos los .md de docs/, con su ruta relativa en formato posix */
const paginas = []
const recorrer = (dir, rel = "") => {
  for (const f of readdirSync(dir)) {
    if (f === "img") continue
    const p = join(dir, f)
    const r = rel ? `${rel}/${f}` : f
    if (statSync(p).isDirectory()) recorrer(p, r)
    else if (f.endsWith(".md")) paginas.push(r)
  }
}
recorrer(docs)

/** docs/panel/contexto.md → "panel/contexto"; docs/panel/README.md → "panel"; docs/README.md → "indice" */
const slugDe = (rel) => {
  if (rel === "README.md") return "indice"
  return rel.replace(/(^|\/)README\.md$/, "").replace(/\.md$/, "")
}
/** Archivo de destino dentro de src/content/docs */
const archivoDe = (rel) => (rel === "README.md" ? "indice.md" : rel.replace(/README\.md$/, "index.md"))

const titulos = {}

function adaptar(texto, rel) {
  texto = texto.replace(/\r\n/g, "\n") // los checkouts de Windows traen CRLF
  let titulo = ""
  texto = texto.replace(/^# (.+)\n+/, (_, t) => ((titulo = t.replace(/`/g, "")), ""))
  if (rel === "README.md") titulo = "Dónde está cada cosa"
  titulos[rel] = titulo
  const dir = posix.dirname(rel) === "." ? "" : posix.dirname(rel)
  texto = texto
    .replace(/^\[Documentación\]\(.*\n\n?/m, "")
    .replace(/^\[← Volver al proyecto\]\(.*\n\n?/m, "")
    // enlaces a otras páginas de docs
    .replace(/\]\(([^)\s#]*\.md)(#[^)]*)?\)/g, (todo, destino, ancla = "") => {
      const r = posix.normalize(posix.join(dir, destino))
      if (r.startsWith("..")) return `](${BASE}/${ancla})` // el README del proyecto: la portada de la web
      return `](${BASE}/${slugDe(r)}/${ancla})`
    })
    // imágenes (markdown y <img>)
    .replace(/(src="|\]\()(?:\.\.\/)*img\//g, `$1${BASE}/img/`)
  return `---\ntitle: ${JSON.stringify(titulo)}\n---\n\n${texto}`
}

for (const rel of paginas) {
  const salida = join(destino, archivoDe(rel))
  mkdirSync(dirname(salida), { recursive: true })
  writeFileSync(salida, adaptar(readFileSync(join(docs, rel), "utf8"), rel))
}

// Menú lateral: de docs/menu.json; si la versión del plugin no lo tiene, uno sencillo
let menu = []
const menuJson = join(docs, "menu.json")
if (existsSync(menuJson)) {
  menu = JSON.parse(readFileSync(menuJson, "utf8")).map((g) => ({
    label: g.grupo,
    collapsed: !!g.plegado,
    items: g.paginas.map((rel) => ({
      // La portada de una carpeta sale como «Resumen» dentro de su grupo
      label: rel.endsWith("/README.md") ? "Resumen" : titulos[rel] ?? rel,
      slug: slugDe(rel),
    })),
  }))
} else {
  menu = [{ label: "Documentación", items: paginas.map((rel) => ({ label: titulos[rel], slug: slugDe(rel) })) }]
}
writeFileSync("src/menu.generado.json", JSON.stringify(menu, null, 2))
console.log(`Páginas: ${paginas.length} · grupos del menú: ${menu.map((g) => g.label).join(", ")}`)
