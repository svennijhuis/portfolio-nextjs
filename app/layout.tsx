import "../styles/globals.css";
import { openGraphImage } from "./shared-metadata";
import { Analytics } from "@vercel/analytics/react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://svennijhuis.io"),
  title: {
    default: "Sven Nijhuis",
    template: "Sven Nijhuis | %s",
  },
  description:
    "Backend developer in Hoorn. I work with C# and .NET on Azure. I also do AI engineering.",
  applicationName: "Sven Nijhuis portfolio",
  referrer: "origin-when-cross-origin",
  keywords: [
    "Next.js",
    "React",
    "JavaScript",
    "TypeScript",
    "Tailwind CSS",
    "cmd",
    "supabase",
    "portfolio",
    "sven",
    "nijhuis",
    "svennijhuis",
    "svennijhuis.io",
    "svennijhuis",
    "Hoorn",
    "Amsterdam",
    "Netherlands",
    "Nederland",
    "hva",
  ],
  authors: [
    { name: "Sven Nijhuis" },
    { name: "Sven Nijhuis", url: "https://svennijhuis.io" },
  ],

  creator: "Sven Nijhuis",
  publisher: "Sven Nijhuis",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    ...openGraphImage,
    type: "website",
    url: "/",
    siteName: "Sven Nijhuis",
    locale: "en_US",
    title: "Sven Nijhuis",
    description:
      "Backend developer in Hoorn. I work with C# and .NET on Azure. I also do AI engineering.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sven Nijhuis",
    description:
      "Backend developer in Hoorn. I work with C# and .NET on Azure. I also do AI engineering.",
    images: openGraphImage.images,
  },
  category: "technology portfolio",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className={inter.className} lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
