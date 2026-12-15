import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { APP_NAME } from "@/consts";

/** 1.91:1, the size Open Graph and X's large summary card both expect */
export const OG_SIZE = { width: 1200, height: 630 };

/** The Ember theme from `globals.css`, in hex since Satori can't read oklch */
export const color = {
  background: "#181412",
  backgroundGlow: "#2B2420",
  card: "#1D1816",
  secondary: "#27221F",
  foreground: "#F7F0EB",
  muted: "#A99B93",
  border: "rgba(247, 240, 235, 0.08)",
  ember: "#FF8A35",
  emberDeep: "#EE7420",
  emberForeground: "#270E01",
};

// Pages import this file for the image's `alt` and `size`, so the assets are
// read on the first render rather than on import, then kept for the process.
// Literal paths let the build trace just these files, not the whole repo.
let pending: ReturnType<typeof loadAssets> | undefined;
let assets: Awaited<ReturnType<typeof loadAssets>> | undefined;

async function loadAssets() {
  const [regular, semiBold, bold, icon] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Sora-Regular.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Sora-SemiBold.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Sora-Bold.ttf")),
    readFile(join(process.cwd(), "src/app/icon.svg")),
  ]);

  return {
    fonts: (
      [
        [regular, 400],
        [semiBold, 600],
        [bold, 700],
      ] as const
    ).map(([data, weight]) => ({
      name: "Sora",
      style: "normal" as const,
      weight,
      data: Uint8Array.from(data).buffer,
    })),
    iconSrc: `data:image/svg+xml;base64,${icon.toString("base64")}`,
  };
}

/** The app icon, the carved Mannaz rune with a racked bar */
export function Logo({ size }: { size: number }) {
  // Satori renders components after `renderOgImage` has loaded the assets
  const { iconSrc } = assets!;

  // biome-ignore lint/performance/noImgElement: rendered to a PNG by Satori
  return <img src={iconSrc} width={size} height={size} alt="" />;
}

/** Icon and wordmark, as in the app header */
export function Wordmark({ size = 56 }: { size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.3 }}>
      <Logo size={size} />
      <span
        style={{
          fontSize: size * 0.62,
          fontWeight: 700,
          letterSpacing: "-0.02em",
          color: color.foreground,
        }}
      >
        {APP_NAME}
      </span>
    </div>
  );
}

/** The warm glow and bar of the icon, stretched to a card */
export async function renderOgImage(children: React.ReactNode) {
  assets = await (pending ??= loadAssets());

  return new ImageResponse(
    <div
      style={{
        position: "relative",
        display: "flex",
        width: "100%",
        height: "100%",
        fontFamily: "Sora",
        color: color.foreground,
        backgroundColor: color.background,
        backgroundImage: `radial-gradient(circle at 20% 0%, ${color.backgroundGlow} 0%, ${color.background} 70%)`,
      }}
    >
      {children}
      {/* An ember plate edge along the bottom, like the plates on the bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 8,
          backgroundImage: `linear-gradient(90deg, ${color.ember}, ${color.emberDeep})`,
        }}
      />
    </div>,
    { ...OG_SIZE, fonts: assets.fonts },
  );
}
