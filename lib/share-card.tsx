import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { logoMarkDataUri } from "./brand/mark";
import { isDemo } from "./demo";
import { getDictionary, type Locale } from "./i18n";
import { getMedia } from "./media";

export const SHARE_SIZE = { width: 1200, height: 630 };

type Card = {
  locale: Locale;
  title: string;
  subtitle: string;
  /** Media key of a published photo, shown on the right */
  photo?: string;
};

async function photoData(key: string | undefined): Promise<string | null> {
  const file = key ? getMedia(key).file : null;
  if (!file) return null;
  const bytes = await readFile(path.join(process.cwd(), "public", file));
  return `data:image/jpeg;base64,${bytes.toString("base64")}`;
}

/** The picture shown when a page is shared on WhatsApp, made when the site is built. */
export async function shareCard({ locale, title, subtitle, photo }: Card): Promise<ImageResponse> {
  const picture = await photoData(photo);
  const demo = getDictionary(locale).share.demo;
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#eef2fa" }}>
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* biome-ignore lint/performance/noImgElement: drawn at build time, not on a page */}
          <img src={logoMarkDataUri()} width={80} height={80} style={{ borderRadius: 18 }} alt="" />
          <span style={{ fontSize: 40, fontWeight: 700, color: "#2f52a2" }}>LYTE FOOD</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 68, fontWeight: 700, color: "#2f52a2", lineHeight: 1.1 }}>
            {title}
          </span>
          <span style={{ fontSize: 34, color: "#402417", marginTop: 18 }}>{subtitle}</span>
        </div>
        {isDemo ? (
          <span
            style={{
              alignSelf: "flex-start",
              background: "#f4b73b",
              color: "#402417",
              fontSize: 28,
              padding: "8px 24px",
              borderRadius: 999,
            }}
          >
            {demo}
          </span>
        ) : (
          <span />
        )}
      </div>
      {picture && (
        // biome-ignore lint/performance/noImgElement: drawn at build time, not on a page
        <img src={picture} width={480} height={630} style={{ objectFit: "cover" }} alt="" />
      )}
    </div>,
    SHARE_SIZE,
  );
}
