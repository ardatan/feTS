import { withGuildDocs } from '@theguild/components/next.config';

/** @type {import('next').NextConfig} */
export default withGuildDocs({
  // Nextra otherwise injects nextra-theme-docs/style.css unlayered into _app.
  // Unlayered Tailwind 3 preflight beats Tailwind 4 @layer utilities, so homepage
  // classes like text-[4rem] and font-bold never apply. Guild style.css already
  // imports the theme stylesheet into layer(l-nextra).
  nextraConfig: {
    autoImportThemeStyle: false,
  },
  output: 'export',
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });
    return config;
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // typescript@7 has no JS compiler API; Next's build-time typecheck still needs it.
  // typescript-eslint uses the postinstall API shim. Skip Next typechecking for now.
  typescript: {
    ignoreBuildErrors: true,
  },
});
