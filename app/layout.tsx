import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { UserProvider } from '@auth0/nextjs-auth0/client';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Election Process Assistant",
  description: "Your neutral, factual guide to the election process.",
};

function hasAuthConfig() {
  return Boolean(process.env.AUTH0_ISSUER_BASE_URL) &&
    !process.env.AUTH0_ISSUER_BASE_URL?.includes('your-tenant') &&
    Boolean(process.env.AUTH0_CLIENT_ID) &&
    process.env.AUTH0_CLIENT_ID !== 'your_client_id' &&
    Boolean(process.env.AUTH0_CLIENT_SECRET) &&
    process.env.AUTH0_CLIENT_SECRET !== 'your_client_secret' &&
    Boolean(process.env.AUTH0_SECRET) &&
    process.env.AUTH0_SECRET !== 'your_auth0_secret' &&
    Boolean(process.env.AUTH0_BASE_URL);
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = hasAuthConfig() ? <UserProvider>{children}</UserProvider> : children;

  return (
    <html lang="en">
      <body className={`${inter.className} animated-bg`}>
        {content}
      </body>
    </html>
  );
}
