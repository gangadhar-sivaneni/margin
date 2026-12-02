import type { Metadata } from "next";
import { Nav } from "../nav";

export const metadata: Metadata = { title: "Everyone — Margin", robots: { index: false } };

export default function ViewLayout({ children }: LayoutProps<"/view">) {
  return (
    <>
      <Nav view />
      <main>{children}</main>
    </>
  );
}
