import path from 'node:path';
import { fileURLToPath } from 'node:url';

const websiteDir = path.dirname(fileURLToPath(import.meta.url));

export default {
  plugins: {
    './inject-tailwind-config.cjs': {},
    '@tailwindcss/postcss': {
      base: websiteDir,
    },
  },
};
