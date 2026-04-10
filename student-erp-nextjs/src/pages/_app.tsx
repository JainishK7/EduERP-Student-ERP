import type { AppProps } from 'next/app';
import { Layout } from '@/components/layout/Layout';
import '@/styles/globals.css';

/**
 * _app.tsx — wraps every page.
 * The Layout component (Navbar + main container) is applied globally here
 * so individual pages only need to render their content.
 */
export default function App({ Component, pageProps }: AppProps) {
  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}
