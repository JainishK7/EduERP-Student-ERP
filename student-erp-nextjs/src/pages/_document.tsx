import { Html, Head, Main, NextScript } from 'next/document';

/**
 * _document.tsx — customises the HTML shell that wraps every page.
 * Runs only on the server. Use this for meta tags, fonts, lang attribute.
 */
export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta charSet="UTF-8" />
        <meta name="description" content="Student ERP System — Next.js" />
        <link rel="icon" href="/favicon.ico" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
