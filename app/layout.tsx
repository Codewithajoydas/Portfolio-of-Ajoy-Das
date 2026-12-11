import type { Metadata } from "next";
import "./globals.css";
import { Open_Sans, Geist } from "next/font/google";
import { SidebarProvider } from "@/store/components/Sidebar";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/lib/seo";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ajoy Das — Full-Stack Software Developer",
    template: "%s | Ajoy Das",
  },
  description:
    "Full-stack software developer building web applications, CLI developer tools, open-source projects, and interactive JavaScript experiments.",
  applicationName: "CodeWithAjoyDas",
  category: "technology",
  referrer: "strict-origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  manifest: "/icons/site.webmanifest",
  authors: [{ name: "Ajoy Das", url: SITE_URL }],
  creator: "Ajoy Das",
  publisher: "Ajoy Das",
  keywords: [
    "Ajoy Das",
    "CodeWithAjoyDas",
    "Full-Stack Software Developer",
    "Web Development",
    "Developer Tools",
    "JavaScript",
    "TypeScript",
    "Next.js",
  ],
  other: {
    "geo.region": "IN-AS",
    "geo.placename": "Assam, India",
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
    type: "website",
    locale: "en_IN",
    siteName: "CodeWithAjoyDas",
    title: "Ajoy Das — Full-Stack Software Developer",
    description:
      "Full-stack projects, developer tools, technical deep dives, and interactive JavaScript experiments by Ajoy Das.",
    url: SITE_URL,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Ajoy Das — Full-Stack Software Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ajoy Das — Full-Stack Software Developer",
    description:
      "Full-stack projects, developer tools, technical deep dives, and interactive JavaScript experiments by Ajoy Das.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "bg-white",
        "antialiased",
        "font-sans",
        geist.variable,
        openSans.variable,
      )}
    >
      <body className="min-h-full flex flex-col scroll-smooth">
        <SidebarProvider>{children}</SidebarProvider>
      </body>
    </html>
  );
}
