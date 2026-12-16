// @ts-check
import { defineConfig } from "astro/config"
import starlight from "@astrojs/starlight"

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
      lastUpdated: false,
      pagination: true,
      sidebar: [
        { label: "Empezar", items: [
          { label: "Instalación", slug: "instalacion" },
          { label: "Dónde está cada cosa", slug: "indice" },
        ] },
        { label: "Guía", items: [
          { label: "Secciones del panel", slug: "secciones" },
          { label: "Ajustes", slug: "ajustes" },
          { label: "Barra de conversación", slug: "barra-conversacion" },
        ] },
        { label: "Colaborar", items: [
          { label: "Desarrollo", slug: "desarrollo" },
          { label: "Versiones", link: `${PLUGIN}/releases`, attrs: { target: "_blank" } },
        ] },
      ],
    }),
  ],
})
