import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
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

// This is a Server Component by default
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      style={{ scrollBehavior: 'auto' }}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#f4f4f4" />
      </head>
      <body className={inter.className} suppressHydrationWarning>
        {/* Theme initialization moved to AppProvider's useLayoutEffect */}
        <AppProvider>
          <DashboardShell>
            {children}
          </DashboardShell>
        </AppProvider>
      </body>
    </html>
  );
}