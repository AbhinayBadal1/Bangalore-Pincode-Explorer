import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bangalore Pincode Explorer",
  description: "Utility Data Project",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-surface-container-lowest text-on-surface font-body-md antialiased h-screen w-full overflow-hidden flex flex-col">
        <div className="w-full h-full flex flex-col bg-surface-container-lowest">
          <header className="bg-surface-container-lowest text-primary border-b border-primary w-full h-16 shrink-0 flex justify-between items-center px-md z-50">
            <a href="/" className="flex items-center gap-sm cursor-pointer group">
              <span className="material-symbols-outlined text-[24px] group-hover:scale-110 transition-transform">map</span>
              <span className="font-headline-sm text-headline-sm font-black tracking-tighter uppercase group-hover:text-secondary transition-colors">Pincode Explorer</span>
            </a>
            <div className="flex items-center gap-md">
              <button className="text-primary hover:bg-surface-container p-xs transition-colors flex items-center justify-center border border-transparent hover:border-primary cursor-pointer">
                <span className="material-symbols-outlined">sensors</span>
              </button>
            </div>
          </header>
          
          <div className="flex-1 overflow-y-auto flex flex-col">
            {children}
          </div>
          
          <footer className="bg-surface-container-lowest text-primary font-body-md text-body-md border-t border-primary flex flex-col md:flex-row justify-between items-center px-md py-sm w-full shrink-0 z-50">
            <div className="flex items-center gap-sm mb-md md:mb-0">
              <span className="font-headline-sm text-primary uppercase tracking-tighter">Pincode Explorer</span>
              <span className="text-secondary ml-sm text-label-md">© 2024 Bangalore Pincode Explorer. Utility Data Project.</span>
            </div>
            <nav className="flex gap-md">
              <a href="#" className="text-secondary hover:text-primary hover:underline transition-colors font-label-md text-label-md uppercase tracking-wider">Terms of Service</a>
              <a href="#" className="text-secondary hover:text-primary hover:underline transition-colors font-label-md text-label-md uppercase tracking-wider">Privacy Policy</a>
              <a href="#" className="text-secondary hover:text-primary hover:underline transition-colors font-label-md text-label-md uppercase tracking-wider">API Docs</a>
            </nav>
          </footer>
        </div>
      </body>
    </html>
  );
}
