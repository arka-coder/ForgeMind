import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ForgeMind AI — Industrial Intelligence Platform",
  description:
    "AI-powered Industrial Knowledge Intelligence Platform. Transform scattered industrial knowledge into searchable intelligence, knowledge graphs, root cause insights, and compliance intelligence.",
  keywords: [
    "industrial AI",
    "knowledge graph",
    "predictive maintenance",
    "compliance intelligence",
    "root cause analysis",
    "industrial IoT",
  ],
  openGraph: {
    title: "ForgeMind AI",
    description: "Industrial Intelligence Platform powered by AI",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="forge-bg text-[#F0F6FF] antialiased" style={{ minHeight: "100vh" }}>{children}</body>
    </html>
  );
}
