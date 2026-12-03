import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SPLASH, splashMedia } from "@/lib/pwa-splash";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "Kalori",
  description: "Hitung kalori, protein, dan lemak dari foto makanan",
  applicationName: "Kalori",
  icons: {
    icon: [{ url: "/pwa-icon?size=192", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/pwa-icon?size=180", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Kalori",
    statusBarStyle: "default",
    startupImage: SPLASH.map((s) => ({
      url: `/pwa-splash?w=${s.w}&h=${s.h}`,
      media: splashMedia(s),
    })),
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f3f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c10" },
  ],
};

const themeScript = `try{var t=localStorage.getItem("theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning className={jakarta.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-page font-sans text-fg antialiased">
        {children}
      </body>
    </html>
  );
}
