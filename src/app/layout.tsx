import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kivora — Plan with intent",
  description: "A focused planning workspace to turn intentions into clear next steps."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}