import { ImageResponse } from "next/og";
import { logoMarkDataUri } from "@/lib/brand/mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The home screen icon on iPhone. */
export default function AppleIcon() {
  return new ImageResponse(
    // biome-ignore lint/performance/noImgElement: the image is drawn at build time, not on a page
    <img src={logoMarkDataUri()} width={180} height={180} alt="" />,
    size,
  );
}
