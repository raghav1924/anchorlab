import "./globals.css";

export const metadata = {
  title: "AnchorLab — CSS Anchor Positioning & Native Popover Studio",
  description:
    "Visually test CSS Anchor Positioning (position-area, position-try-fallbacks) and HTML Popover API with live edge collision flipping and Tailwind v4 export.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
