import { Geist_Mono, Poppins, Prompt, Taviraj } from "next/font/google";
import Script from "next/script";

import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import HtmlLang from "../components/HtmlLang";

const poppins = Poppins({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--next-font-poppins",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const taviraj = Taviraj({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--next-font-taviraj",
  subsets: ["latin", "thai"],
  display: "swap",
  preload: true,
});

// Thai glyphs: Poppins has none, so the browser falls back to Prompt per glyph.
const prompt = Prompt({
  weight: ["300", "400", "500", "600"],
  variable: "--next-font-thai",
  subsets: ["thai"],
  display: "swap",
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--next-font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL("https://www.livibe.co"),
  title: {
    default: "Livibe – LED Wristband & Immersive Concert Lighting Technology",
    template: "%s | Livibe",
  },
  description:
    "Livibe delivers LED wristband systems, synchronized concert lighting, and immersive live event experiences. Transform your audience into part of the show.",
  keywords: [
    "LED wristband",
    "concert wristband",
    "light up wristband",
    "LED wristband concert",
    "immersive experience",
    "immersive concert experience",
    "immersive live event",
    "lighting innovation",
    "lighting design",
    "concert lighting design",
    "infrared wristband",
    "infrared lighting technology",
    "live event technology",
    "LED show technology",
    "interactive crowd lighting",
    "synchronized lighting effects",
    "wristband lighting",
    "live event lighting",
    "concert audience experience",
    "LED wristband rental",
    "crowd lighting system",
  ],
  authors: [{ name: "Livibe", url: "https://www.livibe.co" }],
  creator: "Livibe",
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
  category: "technology",
  applicationName: "Livibe",
  publisher: "Livibe",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.livibe.co",
    siteName: "Livibe",
    title: "Livibe – LED Wristband & Immersive Concert Lighting Technology",
    description:
      "LED wristband systems, synchronized concert lighting, and immersive live event experiences. Ignite the crowd. Light up moments.",
    images: [
      {
        url: "/logo/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Livibe – LED Wristband Concert Experience",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Livibe – LED Wristband & Immersive Concert Lighting",
    description:
      "LED wristband systems and immersive concert lighting technology. Ignite the crowd. Light up moments.",
    images: ["/logo/og-image.jpg"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.livibe.co/#organization",
      name: "Livibe",
      url: "https://www.livibe.co",
      logo: {
        "@type": "ImageObject",
        url: "https://www.livibe.co/logo/livibe-logo.png",
      },
      description:
        "Livibe delivers LED wristband systems, synchronized concert lighting, and immersive live event experiences.",
      slogan: "Ignite the crowd. Light up moments.",
      email: "japan@livibe.co",
      sameAs: ["https://www.youtube.com/@LivibeExperience"],
      address: { "@type": "PostalAddress", addressCountry: "TH" },
      areaServed: "TH",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        email: "japan@livibe.co",
        availableLanguage: ["English", "Thai"],
      },
      knowsAbout: [
        "LED wristbands",
        "Infrared crowd lighting",
        "Concert lighting design",
        "Immersive live events",
        "Audience engagement technology",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://www.livibe.co/#website",
      url: "https://www.livibe.co",
      name: "Livibe",
      publisher: { "@id": "https://www.livibe.co/#organization" },
      inLanguage: ["en", "th"],
    },
    {
      "@type": "SiteNavigationElement",
      name: ["Products", "Vibe Detection", "Effects", "Projects", "About Us"],
      url: [
        "https://www.livibe.co/products",
        "https://www.livibe.co/products/vibe-detection",
        "https://www.livibe.co/effects",
        "https://www.livibe.co/projects",
        "https://www.livibe.co/about",
      ],
    },
  ],
};

export const viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

// App-wide layout including global header and fonts
export default function RootLayout({ children }) {
  return (
    <html lang="en" className="bg-black">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${poppins.variable} ${taviraj.variable} ${geistMono.variable} ${prompt.variable} font-sans overflow-x-hidden`}
      >
        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-4YLER6W49Z"
          strategy="afterInteractive"
        />
        <Script id="ga-gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-4YLER6W49Z');
          `}
        </Script>
        <HtmlLang />
        <Header />
        <div className="relative z-10">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
