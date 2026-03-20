import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PAWS — Pantheon API Wrapper",
  description: "Next.js wrapper za Datalab Pantheon PAWS REST API",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sr">
      <body>{children}</body>
    </html>
  );
}
