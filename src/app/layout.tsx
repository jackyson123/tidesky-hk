import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TideSky HK · 香港天象・潮汐實況通",
  description:
    "香港天文台開放數據驅動的天象與潮汐實況儀表板：日出日落、黃金時段、藍調時段、月相、24 小時潮汐曲線、能見度與觀星指數。",
  applicationName: "TideSky HK",
  authors: [{ name: "Jacky", url: "https://github.com/jackyson123" }],
  keywords: ["香港天文台", "潮汐", "黃金時段", "日出日落", "觀星", "HKO", "Hong Kong tide"],
  openGraph: {
    title: "TideSky HK · 香港天象・潮汐實況通",
    description: "日出日落、黃金時段、月相、24 小時潮汐與觀星指數 — 全部來自香港天文台開放數據。",
    type: "website",
    locale: "zh_HK",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B132B",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-HK">
      <body>{children}</body>
    </html>
  );
}
