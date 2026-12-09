import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Ask Senior", template: "%s · Ask Senior" },
  applicationName: "Ask Senior",
  description: "Learn a topic, practice it, compete on it, with an AI mentor beside you the whole time.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0e" },
  ],
};

// Runs before first paint so the saved theme and sidebar state never flash.
// No saved choice: dark on login and onboarding, light everywhere else. A saved choice (light, dark or system) wins.
const bootScript = `(function(){var r=document.documentElement;try{var a=/^\\/(login|signup|forgot-password|reset-password|verify-email|meet-sen|onboarding)/.test(location.pathname);var p=localStorage.getItem('as-theme');if(p!=='light'&&p!=='dark'&&p!=='system')p=a?'dark':'light';var d=p==='dark'||(p==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);r.dataset.themePref=p;r.dataset.theme=d?'dark':'light';r.style.colorScheme=d?'dark':'light';var sb=localStorage.getItem('as-sidebar');if(sb==='collapsed'||sb==='hidden')r.dataset.sidebar=sb}catch(e){r.dataset.theme='light'}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
