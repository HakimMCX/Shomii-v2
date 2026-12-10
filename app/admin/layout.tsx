import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Shomii Admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0a0b10" };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-theme min-h-screen bg-night text-night-text [color-scheme:dark]">{children}</div>;
}
