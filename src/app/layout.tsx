import "./globals.css";
import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { RouteTransition } from "@/components/dashboard/route-transition";
import { AssistantWidget } from "@/components/assistant/assistant-widget";
import { siteUrl } from "@/lib/site-url";
import { ADSENSE_CLIENT_ID } from "@/lib/ads";
import Script from "next/script";

const cloudflareAnalyticsToken =
  process.env.NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN;

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "BOOGLE | Your future, in motion.",
    template: "%s | BOOGLE",
  },
  description:
    "Build opportunities, organise your job search, grow your skills, prepare for interviews, and move your career forward with BOOGLE.",
  applicationName: "BOOGLE",
  icons: { icon: "/boogle-infinity-fish.svg", shortcut: "/boogle-infinity-fish.svg", apple: "/boogle-infinity-fish.svg" },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
  ...(ADSENSE_CLIENT_ID
    ? { other: { "google-adsense-account": ADSENSE_CLIENT_ID } }
    : {}),
  openGraph: {
    type: "website",
    siteName: "BOOGLE",
    title: "BOOGLE | Your future, in motion.",
    description:
      "Organize your job search, assess role fit, prepare application drafts, track progress, and plan your next career steps with JobHunter.",
    url: siteUrl,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider>
          <AuthProvider>
            <RouteTransition>{children}</RouteTransition>
            <AssistantWidget />
          </AuthProvider>
        </ThemeProvider>
        {process.env.NODE_ENV === "production" && cloudflareAnalyticsToken ? (
          <Script
            id="cloudflare-web-analytics"
            src="https://static.cloudflareinsights.com/beacon.min.js"
            strategy="afterInteractive"
            type="module"
            data-cf-beacon={JSON.stringify({
              token: cloudflareAnalyticsToken,
            })}
          />
        ) : null}
      </body>
    </html>
  );
}
