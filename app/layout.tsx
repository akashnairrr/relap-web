import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Strategy What-If",
  description: "Re-run a past race with a different tyre strategy.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <div className="inner">
            <Link href="/" className="brand">Strategy <span>What-If</span></Link>
            <span className="tag">Change one call, re-run the race</span>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
