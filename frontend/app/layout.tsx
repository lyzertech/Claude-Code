import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import { AppProvider } from "@/components/providers/AppProvider";
import { DashboardShell } from "@/components/DashboardShell";

const inter = Inter({
  weight: ['400', '500', '600', '700'],
  subsets: ["latin"],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Vertix — Dashboard",
  description: "Financial dashboard application",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" style={{ scrollBehavior: 'auto' }} suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta name="theme-color" content="#f4f4f4" />
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            try {
              document.documentElement.dataset.theme = localStorage.getItem('vertix-theme') || 'light'
              document.documentElement.dataset.accent = localStorage.getItem('vertix-accent') || 'orange'
              if ('scrollRestoration' in history) {
                history.scrollRestoration = 'manual'
              }
            } catch (e) {}
          `}
        </Script>
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <AppProvider>
          <DashboardShell>
            {children}
          </DashboardShell>
        </AppProvider>
      </body>
    </html>
  );
}
