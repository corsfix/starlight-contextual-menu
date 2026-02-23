import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";
import { readFileSync } from "node:fs";

import { starlightMarkdownIntegration } from "starlight-markdown";

const __dirname = dirname(fileURLToPath(import.meta.url));

const normalizeConfig = (options = {}) => ({
  actions: ["copy", "view"],
  injectMarkdownRoutes: true,
  ...options,
});

function starlightContextualMenuIntegration(config) {
  const normalizedConfig = normalizeConfig(config);

  return {
    name: "starlight-contextual-menu",
    hooks: {
      "astro:config:setup": async ({ injectScript, injectRoute, config: astroConfig }) => {
        if (astroConfig.trailingSlash === "never" && normalizedConfig.injectMarkdownRoutes !== false) {
          injectRoute({
            pattern: "/[...path].md",
            entrypoint: "starlight-markdown/markdown.md.js",
          });
        }
        const contextualMenuContent = readFileSync(
          join(__dirname, "contextual-menu.js"),
          "utf-8"
        );

        injectScript(
          "page",
          `
            ${contextualMenuContent};
            initContextualMenu(${JSON.stringify({
              actions: normalizedConfig.actions,
              hideMainActionLabel: config.hideMainActionLabel,
              trailingSlash: astroConfig.trailingSlash,
            })});          
          `
        );
      },
    },
  };
}

export default function starlightContextualMenu(userConfig) {
  const config = normalizeConfig(userConfig);

  return {
    name: "starlight-contextual-menu-plugin",
    hooks: {
      "config:setup"({ addIntegration, updateConfig, config: starlightConfig }) {
        if (config.injectMarkdownRoutes !== false) {
          addIntegration(starlightMarkdownIntegration(config));
          updateConfig({
            components: {
              ...starlightConfig.components,
              Head: fileURLToPath(new URL('./components/Head.astro', import.meta.url)),
            },
          });
        }
        addIntegration(starlightContextualMenuIntegration(config));
      },
    },
  };
}
