import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#ffffff",
        surface: "#f9fafb",
        "text-primary": "#111827",
        "text-secondary": "#6b7280",
        "text-tertiary": "#9ca3af",

        /* Tag colors (exact) */
        tagBugBg: "#FCEBEB",
        tagBugText: "#A32D2D",
        tagBugBorder: "#F09595",

        tagFeatureBg: "#E6F1FB",
        tagFeatureText: "#0C447C",
        tagFeatureBorder: "#85B7EB",

        tagPerfBg: "#FAEEDA",
        tagPerfText: "#633806",
        tagPerfBorder: "#EF9F27",

        tagDxBg: "#EEEDFE",
        tagDxText: "#3C3489",
        tagDxBorder: "#AFA9EC",

        /* Status */
        statusOpenBg: "#DCFCE7",
        statusOpenText: "#15803D",
        statusClaimedBg: "#FEF9C3",
        statusClaimedText: "#854D0E",
      },
      borderWidth: {
        0.5: "0.5px",
      },
      borderRadius: {
        md: "8px",
        lg: "12px",
        xl: "16px",
      },
    },
  },
  plugins: [],
};
export default config;
