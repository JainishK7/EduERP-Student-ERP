import type { GetServerSideProps } from 'next';

/**
 * pages/index.tsx
 * Root route /. Uses getServerSideProps to redirect immediately.
 * No page component is rendered — this is a pure redirect.
 */
export const getServerSideProps: GetServerSideProps = async () => {
  return {
    redirect: { destination: '/dashboard', permanent: false },
  };
};

export default function IndexPage() {
  return null;
}
