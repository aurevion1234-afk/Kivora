import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.kivora.app",
  appName: "Kivora",
  webDir: "android-assets",
  server: {
    // Kivora's Next.js API routes and Supabase session endpoints remain hosted on Vercel.
    // The Android app loads the production web app inside a native Capacitor WebView.
    url: "https://kivora-kavyas-projects-0c497e61.vercel.app",
    cleartext: false,
    allowNavigation: ["kivora-kavyas-projects-0c497e61.vercel.app"]
  },
  android: {
    backgroundColor: "#08091D",
    allowMixedContent: false
  }
};

export default config;
