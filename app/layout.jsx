// app/layout.jsx
import "./globals.css";
import SiteChrome from "@/components/SiteChrome";
import SmoothScroll from "@/components/SmoothScroll";
import CookieBanner from "@/components/CookieBanner";
import CookieSettingsModal from "@/components/CookieSettingsModal";
import AnalyticsLoader from "@/components/AnalyticsLoader";
import Providers from "@/components/Providers";
import { SubscribePopupTrigger } from "@/components/email/SubscribeModal";
import localFont from 'next/font/local';
import { SOCIAL_LINKS } from "@/data/socialLinks";

const libreFranklin = localFont({
  src: './fonts/libre-franklin-400-700.woff2',
  weight: '400 700',
  variable: '--font-libre-franklin',
  display: 'swap',
});

const robotoSlab = localFont({
  src: './fonts/roboto-slab-400-600.woff2',
  weight: '400 600',
  adjustFontFallback: 'Times New Roman',
  variable: '--font-roboto-slab',
  display: 'swap',
});

const crimsonText = localFont({
  src: './fonts/crimson-text-400.woff2',
  weight: '400',
  adjustFontFallback: 'Times New Roman',
  variable: '--font-crimson-text',
  display: 'swap',
});

const fraunces = localFont({
  src: './fonts/fraunces-500-600.woff2',
  weight: '500 600',
  adjustFontFallback: 'Times New Roman',
  variable: '--font-fraunces',
  display: 'swap',
});

const hankenGrotesk = localFont({
  src: './fonts/hanken-grotesk-500-700.woff2',
  weight: '500 700',
  variable: '--font-hanken-grotesk',
  display: 'swap',
});

export const metadata = {
  title: {
    default: "Seed & Spoon | Fighting Youth Hunger in Newark, NJ",
    template: "%s | Seed & Spoon",
  },
  description:
    "Seed & Spoon is a Newark nonprofit working to understand and solve childhood food insecurity. We're raising funds to launch Full Spoons, weekend meals for children in Essex County.",
  metadataBase: new URL("https://seedandspoon.org"),
  openGraph: {
    siteName: "Seed & Spoon",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Seed & Spoon | Every child is a seed. We're the spoon.",
    description:
      "Seed & Spoon is a Newark nonprofit working to understand and solve childhood food insecurity. We're raising funds to launch Full Spoons, weekend meals for children in Essex County.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  other: {
    // Preload hero image to improve LCP on homepage
    "link-preload-hero": "<link rel=\"preload\" as=\"image\" href=\"/media/hero/hero-bg.jpg\" fetchpriority=\"high\">",
  },
};

// iOS safe area and viewport configuration
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // Enable safe-area-inset support for iOS
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "NonprofitOrganization",
  name: "Seed & Spoon",
  url: "https://seedandspoon.org",
  logo: "https://seedandspoon.org/logo.png",
  description:
    "A Newark nonprofit working to understand and solve childhood food insecurity, raising funds to launch Full Spoons, weekend meals for children in Essex County.",
  areaServed: "Essex County, NJ",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Newark",
    addressRegion: "NJ",
    addressCountry: "US",
  },
  knowsAbout: ["food insecurity", "youth hunger", "community meal programs", "urban gardening"],
  sameAs: SOCIAL_LINKS.map((social) => social.url),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${libreFranklin.variable} ${robotoSlab.variable} ${crimsonText.variable} ${fraunces.variable} ${hankenGrotesk.variable} font-sans min-h-screen antialiased transition-colors duration-300`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 bg-[var(--green-primary)] text-white px-4 py-2 rounded-lg body-sm font-bold"
          >
            Skip to content
          </a>
          <SmoothScroll />
          <SiteChrome>{children}</SiteChrome>

          {/* GDPR/CCPA Cookie Consent System */}
          <CookieBanner />
          <CookieSettingsModal />

          {/* Analytics - Loads only after consent */}
          <AnalyticsLoader />

          {/* Email subscription popup */}
          <SubscribePopupTrigger />
        </Providers>
      </body>
    </html>
  );
}