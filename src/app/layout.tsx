import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans, Noto_Nastaliq_Urdu } from "next/font/google";
import { AccountProvider } from "@/components/account/AccountProvider";
import { QUALITY_SCRIPT } from "@/lib/quality";
import { QualitySampler } from "@/components/layout/QualitySampler";
import { PerfOverlay } from "@/components/layout/PerfOverlay";
import { IdleRest } from "@/components/layout/IdleRest";
import "./globals.css";

// All three are variable fonts: one file covers every weight we use,
// which is the "trim the weights" rule in practice.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  // opsz lets big headlines use Fraunces' high-contrast display cut.
  axes: ["opsz"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});

// Only the Arabic-script subset: it is used for the word کہانی alone.
const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
});

export const metadata: Metadata = {
  title: {
    default: "NetKahani: find your next story, one trailer at a time",
    template: "%s | NetKahani",
  },
  description:
    "Browse trending films and series, open any title and watch its official trailer. A desi-themed trailer discovery site.",
  authors: [{ name: "Muhammad Usman" }],
};

export const viewport: Viewport = {
  themeColor: "#0b1020",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${fraunces.variable} ${instrumentSans.variable} ${nastaliq.variable}`}
      // The quality script sets data-quality on this element before first paint.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: QUALITY_SCRIPT }} />
      </head>
      <body>
        <QualitySampler />
        <PerfOverlay />
        <IdleRest />
        {/* First Tab stop on every page. Each layout must render <main id="main">. */}
        <a
          href="#main"
          className="fixed top-3 left-3 z-100 -translate-y-24 rounded-lg bg-gold px-4 py-3 font-semibold text-midnight transition-transform duration-200 ease-(--ease-out-soft) focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        {/* Who is signed in, shared by the header, the My List buttons and the pages (also on the 404 page). */}
        <AccountProvider>{children}</AccountProvider>
      </body>
    </html>
  );
}
