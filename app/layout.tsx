import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TalentFlow ATS",
  description: "Applicant Tracking System for HR teams",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body style={{fontFamily : ""}} className="h-full bg-slate-50 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
