import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Fraunces } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3005");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Through Their Eyes — Animal Vision Simulator",
  description:
    "See the world through 68 animal eyes — dogs, honey bees, eagles, owls, sharks, and dinosaurs. Real-time WebGL simulations of color, sharpness, and dim light right in your browser.",
  keywords: [
    "animal vision simulator",
    "how dogs see",
    "bee ultraviolet vision",
    "eagle vision",
    "photoreceptors",
    "WebGL",
  ],
  authors: [{ name: "Ishan Makkar", url: "https://github.com/iishanmakkar" }],
  creator: "Ishan Makkar",
  openGraph: {
    title: "Through Their Eyes — Animal Vision Simulator",
    description:
      "Upload a photo or open your camera and see how 68 animals — from honey bees to T. rex — actually see the world.",
    type: "website",
    siteName: "Through Their Eyes",
    images: [
      {
        url: "/images/hero-wildlife.jpg",
        width: 1408,
        height: 768,
        alt: "Golden eagle overlooking a misty valley — Through Their Eyes animal vision simulator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Through Their Eyes — Animal Vision Simulator",
    description:
      "Upload a photo or use your camera to see the world as 68 animals do — dogs, bees, eagles, owls, sharks & dinosaurs.",
    images: ["/images/hero-wildlife.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0d0c" },
  ],
};

// Applied before first paint so dark mode never flashes white on reload.
const THEME_INIT_SCRIPT = `(function(){try{var k="through-their-eyes-theme";var t=localStorage.getItem(k);var d=t==="dark"||((!t||t==="system")&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d){document.documentElement.classList.add("dark");}else{document.documentElement.classList.remove("dark");}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-background font-sans text-foreground antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
