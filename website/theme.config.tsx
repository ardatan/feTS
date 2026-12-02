/* eslint sort-keys: error */
import { useRouter } from 'next/router';
import {
  Anchor,
  defineConfig,
  Giscus,
  PRODUCTS,
  ThemeSwitcherButton,
  useTheme,
} from '@theguild/components';

const FetsLogo = PRODUCTS.FETS.logo;

const config = defineConfig({
  description: PRODUCTS.FETS.title,
  docsRepositoryBase: 'https://github.com/ardatan/fets/tree/master/website',
  // Replaces the Guild footer. `defineConfig` always injects one, and this
  // object is applied after that default.
  footer: {
    component: null,
  },
  logo: FetsLogo,
  main({ children }) {
    const { resolvedTheme } = useTheme();
    const { route } = useRouter();

    const comments = route !== '/' && (
      <Giscus
        // ensure giscus is reloaded when client side route is changed
        key={route}
        repo="ardatan/fets"
        repoId="R_kgDOJEZxnw"
        category="General"
        categoryId="DIC_kwDOJEZxn84CUwYy"
        mapping="pathname"
        theme={resolvedTheme}
      />
    );
    return (
      <>
        {children}
        {comments}
      </>
    );
  },
  // Drops the Company and Products menus. Passing `navbar` replaces the
  // wrapper `defineConfig` uses to prepend those menus. The docs navbar
  // (Client, Server, search, GitHub) stays, and the theme switch stays here.
  navbar: {
    extraContent: <ThemeSwitcherButton />,
  },
  websiteName: 'FETS',
});

// `defineConfig` always wraps the logo with The Guild mark. Keep only feTS.
export default {
  ...config,
  logo: (
    <Anchor title="FETS" className="flex shrink-0 items-center gap-x-1.5 hover:opacity-75" href="/">
      <FetsLogo />
      <div>
        <h1 className="text-sm font-bold leading-tight">FETS</h1>
        <h2 className="text-xs max-lg:hidden">{PRODUCTS.FETS.title}</h2>
      </div>
    </Anchor>
  ),
};
