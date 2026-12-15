import { APP_DESCRIPTION, APP_NAME } from "@/consts";

import { color, Logo, OG_SIZE, renderOgImage } from "./_og/brand";

export const alt = `${APP_NAME}: ${APP_DESCRIPTION}`;
export const size = OG_SIZE;
export const contentType = "image/png";

/**
 * The preview for the home and login pages. Rendered once at build time, so
 * it uses the default language rather than negotiating one per request.
 */
export default async function () {
  return renderOgImage(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 72,
        width: "100%",
        padding: "0 96px",
      }}
    >
      <Logo size={300} />
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <span
          style={{
            fontSize: 128,
            fontWeight: 700,
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          {APP_NAME}
        </span>
        <span
          style={{
            marginTop: 28,
            fontSize: 38,
            lineHeight: 1.35,
            color: color.muted,
          }}
        >
          {APP_DESCRIPTION}
        </span>
      </div>
    </div>,
  );
}
