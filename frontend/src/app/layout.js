import "./globals.css";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { AppStoreProvider } from "@/features/store/AppStoreContext";
import CommandPalette from "@/components/ui/CommandPalette";
import AuthModal from "@/components/ui/AuthModal";
import ToastViewport from "@/components/ui/ToastViewport";
import CookieConsentBanner from "@/features/legal/components/CookieConsentBanner";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata = {
  title: "RecipeShare — Discover. Cook. Share. Connect.",
  description:
    "Discover structured recipes, follow food creators, cook step-by-step, and share your kitchen creations.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased">
        <AppStoreProvider>
          {children}
          <CommandPalette />
          <AuthModal />
          <ToastViewport />
          <CookieConsentBanner />
        </AppStoreProvider>
      </body>
    </html>
  );
}
