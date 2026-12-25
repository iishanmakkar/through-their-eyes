import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Fraunces } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import {
  AUTHOR_NAME,
  GITHUB_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/site";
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE} (68 Species)`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "animal vision simulator",
    "how animals see the world",
    "how dogs see color",
    "how cats see at night",
    "honey bee ultraviolet vision",
    "bald eagle vision acuity",
    "mantis shrimp color vision",
    "barn owl night vision",
    "t rex vision",
    "photoreceptor wavelengths",
    "visual acuity cpd",
    "WebGL vision simulator",
  ],
  authors: [{ name: AUTHOR_NAME, url: GITHUB_URL }],
  creator: AUTHOR_NAME,
  publisher: SITE_NAME,
  category: "science",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description:
      "Upload a photo or open your live camera and see how 68 animals — from dogs and honey bees to eagles, sharks, and T. rex — perceive the world.",
    url: SITE_URL,
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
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
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description:
      "See the world through 68 animal eyes — dogs, bees, eagles, owls, sharks & T. rex. Free real-time WebGL simulator, 100% on your device.",
    images: [
      {
        url: "/images/hero-wildlife.jpg",
        alt: "Golden eagle overlooking a misty valley — Through Their Eyes animal vision simulator",
      },
    ],
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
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
