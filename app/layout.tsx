import type { Metadata } from "next";
import "./globals.css";

const title = "WTTG III Tracking Assistant";
const description = "A static second-screen tracker and notepad for Welcome to the Game III.";
const publicUrl = "https://efesu.github.io/wttg3-assistant/";
const imageUrl = `${publicUrl}og.png`;

export const metadata: Metadata = {
  metadataBase: new URL(publicUrl),
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    url: publicUrl,
    images: [{ url: imageUrl, width: 1664, height: 936, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [imageUrl],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
