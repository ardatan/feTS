const fs = require('node:fs');
const path = require('node:path');
const postcss = require('postcss');

// Tailwind 4 emits theme/base/utilities after Guild's l-nextra layer. Later layers
// win regardless of specificity, so Nextra docs styles lose to preflight unless
// l-nextra is declared after base and before utilities.
const CASCADE_LAYER_ORDER =
  '@layer theme, l-base, base, l-nextra, l-components, components, utilities;';

const tailwindConfigPath = path.resolve(__dirname, 'tailwind.config.ts');
const tailwindCssPath = path.resolve(__dirname, 'node_modules/tailwindcss/index.css');

const themeFallbacks = {
  'theme(colors.white)': '#fff',
  'theme(colors.green.1000)': '#00342C',
  'theme(colors.neutral.900)': '#171717',
};

function resolveExisting(candidates) {
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(`Could not resolve file from: ${candidates.join(', ')}`);
}

const nextraCssPath = resolveExisting([
  path.resolve(__dirname, '../node_modules/nextra-theme-docs/dist/style.css'),
  path.resolve(__dirname, 'node_modules/nextra-theme-docs/dist/style.css'),
  path.resolve(
    __dirname,
    '../node_modules/@theguild/components/node_modules/nextra-theme-docs/dist/style.css',
  ),
]);

function toRelative(fromFile, targetPath) {
  let relativePath = path.relative(path.dirname(fromFile), targetPath);
  if (!relativePath.startsWith('.')) {
    relativePath = `./${relativePath}`;
  }
  return relativePath.split(path.sep).join('/');
}

function injectTailwindConfig() {
  return {
    postcssPlugin: 'inject-tailwind-config',
    Once(root, { result }) {
      const from = result.opts.from || path.resolve(__dirname, 'style.css');
      const configPath = toRelative(from, tailwindConfigPath);
      const tailwindImport = toRelative(from, tailwindCssPath);
      const nextraImport = toRelative(from, nextraCssPath);

      let sawTailwindImport = false;
      let lastImport = null;

      root.walkAtRules(rule => {
        if (
          rule.name === 'import' &&
          /tailwindcss\/(base|components|utilities)/.test(rule.params)
        ) {
          if (!sawTailwindImport) {
            rule.params = `"${tailwindImport}"`;
            sawTailwindImport = true;
            lastImport = rule;
          } else {
            rule.remove();
          }
          return;
        }

        if (rule.name === 'import' && rule.params.includes('nextra-theme-docs/')) {
          rule.params = rule.params.replace(
            /['"]nextra-theme-docs\/[^'"]+['"]/,
            `"${nextraImport}"`,
          );
          lastImport = rule;
          return;
        }

        if (rule.name === 'import') {
          lastImport = rule;
        }

        if (rule.name === 'tailwind') {
          if (!sawTailwindImport) {
            rule.replaceWith(`@import "${tailwindImport}";`);
            sawTailwindImport = true;
            lastImport = rule;
          } else {
            rule.remove();
          }
        }
      });

      root.walkDecls(decl => {
        for (const [fromTheme, toValue] of Object.entries(themeFallbacks)) {
          if (decl.value.includes(fromTheme)) {
            decl.value = decl.value.split(fromTheme).join(toValue);
          }
        }
      });

      const configRule = `@config "${configPath}";`;
      if (lastImport) {
        lastImport.after(configRule);
      } else {
        root.prepend(configRule);
      }
    },
    OnceExit(root) {
      root.prepend(postcss.parse(CASCADE_LAYER_ORDER));
    },
  };
}

injectTailwindConfig.postcss = true;

module.exports = injectTailwindConfig;
