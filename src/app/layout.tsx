import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pronunciation Practice - BaseLang",
  description: "Practice and improve your Spanish pronunciation with personalized teacher feedback",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
