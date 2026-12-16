// @ts-check
import { defineConfig } from "astro/config"
import starlight from "@astrojs/starlight"
import menu from "./src/menu.generado.json" with { type: "json" }

const PLUGIN = "https://github.com/AndreuFons44/opencode-panel-plugin"

export default defineConfig({
  site: "https://andreufons44.github.io",
  base: "/opencode-panel-docs",
  integrations: [
    starlight({
      title: "opencode-panel",
      description: "Panel lateral para opencode 2: modelo, contexto, límites de uso y lo que está haciendo la IA.",
      defaultLocale: "root",
      locales: { root: { label: "Español", lang: "es" } },
      logo: { src: "./src/assets/logo.svg" },
      favicon: "/favicon.svg",
      social: [{ icon: "github", label: "GitHub", href: PLUGIN }],
      customCss: ["./src/styles/marca.css"],
      components: { SocialIcons: "./src/components/EnlacesCabecera.astro" },
      lastUpdated: false,
      pagination: true,
      // El menú lateral sale de docs/menu.json del plugin (lo escribe preparar.mjs)
      sidebar: [
        ...menu,
        { label: "Versiones y descargas", link: `${PLUGIN}/releases`, attrs: { target: "_blank" } },
      ],
    }),
  ],
})
