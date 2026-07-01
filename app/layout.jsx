import { Outfit, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "../components/CartContext";
import { WishlistProvider } from "../components/WishlistContext";
import Navbar from "../components/Navbar";
import Cart from "../components/Cart";
import BottomNav from "../components/BottomNav";

import PWARegister from "../components/PWARegister";

const outfit = Outfit({ subsets: ["latin"], variable: '--font-outfit' });
const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });

export const viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata = {
  title: "Super Mart - Local Grocery Ordering",
  description: "Premium local grocery ordering platform. Fast, smooth, and fresh.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Super Mart",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${outfit.variable} ${inter.variable}`}>
        <PWARegister />
        <WishlistProvider>
          <CartProvider>
            <Navbar />
            <main>{children}</main>
            <Cart />
            <BottomNav />
          </CartProvider>
        </WishlistProvider>
      </body>
    </html>
  );
}
