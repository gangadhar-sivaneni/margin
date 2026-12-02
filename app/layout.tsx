import type { Metadata } from "next";
import { Gochi_Hand, Inter, Jersey_10, Space_Mono } from "next/font/google";
import "./globals.css";

const pixel = Jersey_10({ weight: "400", subsets: ["latin"], variable: "--font-pixel" });
const hand = Gochi_Hand({ weight: "400", subsets: ["latin"], variable: "--font-hand" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Margin — The College Register",
  description: "A register for everyone who makes a college. Students and faculty, a few honest lines each.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${pixel.variable} ${hand.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <div className="page">
          {children}
          <footer className="mono">
            <span>Margin — the college register</span>
            <span>Made with chai and cats ♥</span>
          </footer>
        </div>
      </body>
    </html>
  );
}
