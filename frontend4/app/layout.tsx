import { MainProvider } from "@/components/context/main";
import { Web3Provider } from "@/components/providers/Web3Provider";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Stealth Keystore with EVMAuth",
  description: "Stealth Keystore enhanced with EVMAuth Permission System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <Web3Provider>
        <MainProvider>
          <body className={inter.className}>{children}</body>
        </MainProvider>
      </Web3Provider>
    </html>
  );
}
