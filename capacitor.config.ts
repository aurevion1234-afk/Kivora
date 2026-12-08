import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.kivora.app",
  appName: "Kivora",
  webDir: "dist",
  android: {
    backgroundColor: "#08091D",
    allowMixedContent: false
  }
};

export default config;
