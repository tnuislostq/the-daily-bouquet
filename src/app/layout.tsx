import type { Metadata } from "next";
import { CartDrawer } from "@/components/CartDrawer";
import { CursorFollower } from "@/components/CursorFollower";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PincodeModal } from "@/components/PincodeModal";
import { ScrollProgress } from "@/components/ScrollProgress";
import { ShopProvider } from "@/context/ShopContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Daily Bouquet | Modern Floral Atelier, Cakes & Curated Gifts",
  description:
    "Send hand-tied fresh roses, exotic orchids, eggless Belgian truffle cakes, and curated hampers with 2-hour express & midnight delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-[#FAF7F2] text-[#1C2320] min-h-screen flex flex-col">
        <ShopProvider>
          <ScrollProgress />
          <CursorFollower />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <PincodeModal />
        </ShopProvider>
      </body>
    </html>
  );
}
