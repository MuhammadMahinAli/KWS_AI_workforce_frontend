import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";
import containerQueries from "@tailwindcss/container-queries";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/providers/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1767E5",
        "on-primary": "#FFFFFF",
        "primary-container": "#D9E2FF",
        "on-primary-container": "#002C6F",
        "primary-soft": "#EEF0FF",
        "deep-blue": "#1046B5",
        "on-deep-blue": "#FFFFFF",
        background: "#EDF4FF",
        "on-background": "#101828",
        surface: "#EDF4FF",
        "on-surface": "#101828",
        "surface-card": "#FFFFFF",
        "on-surface-card": "#101828",
        "surface-subtle": "#F5F9FF",
        "surface-glass": "#F7FAFF",
        "primary-text": "#101828",
        "secondary-text": "#667085",
        "muted-text": "#555F73",
        border: "#DCE6F4",
        "border-strong": "#BDC7DE",
        success: "#16A34A",
        "on-success": "#272727",
        "success-container": "#DCFCE7",
        "on-success-container": "#005320",
        warning: "#D97706",
        "on-warning": "#2A2A2A",
        "warning-container": "#FFEDE3",
        "on-warning-container": "#6E3900",
        error: "#DC2626",
        "on-error": "#FFFFFF",
        "error-container": "#FFEDEA",
        "on-error-container": "#93000B",
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        button: "12px",
        "button-lg": "16px",
        card: "20px",
        "card-lg": "24px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "40px",
        "page-margin": "32px",
      },
      fontFamily: {
        display: ['"Inter"', "sans-serif"],
        headline: ['"Inter"', "sans-serif"],
        title: ['"Inter"', "sans-serif"],
        body: ['"Inter"', "sans-serif"],
        label: ['"Inter"', "sans-serif"],
      },
      fontSize: {
        "display-lg": [
          "36px",
          { lineHeight: "44px", letterSpacing: "-0.75px", fontWeight: "700" },
        ],
        "display-lg-mobile": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.5px", fontWeight: "700" },
        ],
        "headline-lg": [
          "28px",
          { lineHeight: "36px", letterSpacing: "-0.5px", fontWeight: "700" },
        ],
        "headline-lg-mobile": [
          "22px",
          { lineHeight: "28px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "headline-md": [
          "20px",
          { lineHeight: "28px", letterSpacing: "-0.25px", fontWeight: "600" },
        ],
        "headline-md-mobile": [
          "18px",
          { lineHeight: "24px", letterSpacing: "-0.2px", fontWeight: "600" },
        ],
        "title-lg": [
          "17px",
          { lineHeight: "24px", letterSpacing: "-0.1px", fontWeight: "600" },
        ],
        "title-md": [
          "15px",
          { lineHeight: "22px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "body-lg": [
          "15px",
          { lineHeight: "22px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-sm": [
          "13px",
          { lineHeight: "18px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "label-md": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.1px", fontWeight: "600" },
        ],
        "label-sm": [
          "11px",
          { lineHeight: "14px", letterSpacing: "0.2px", fontWeight: "600" },
        ],
      },
      transitionDuration: {
        "state-change": "120ms",
        "surface-enter": "240ms",
        "surface-exit": "160ms",
      },
      transitionDelay: {
        "state-change": "0ms",
        "surface-enter": "0ms",
        "surface-exit": "0ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
        "surface-exit": "cubic-bezier(0.3, 0, 1, 1)",
      },
    },
  },
  plugins: [forms, containerQueries],
};

export default config;
