import type { Metadata } from "next";
import Script from "next/script";

import "./globals.css";

export const metadata: Metadata = {
  title: "prueba-posthog",
  description: "Next.js frontend for the analytics workspace",
  themeColor: "#fbf7f0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" data-theme="light">
      <body>
        <Script id="theme-init" strategy="beforeInteractive">
          {`try {
  const storedTheme = window.localStorage.getItem("theme");
  const theme = storedTheme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
} catch (error) {
  document.documentElement.dataset.theme = "light";
}`}
        </Script>
        {children}
      </body>
    </html>
  );
}
