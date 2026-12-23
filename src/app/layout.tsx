import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
 title: "DocuAI — aqlli hujjatlar yordamchisi",
 description: "Hujjat yaratish, tahrirlash va eksport qilish xizmati.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="uz"><body>{children}</body></html>;
}
