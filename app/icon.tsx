import { ImageResponse } from "next/og";
import { logoMarkDataUri } from "@/lib/brand/mark";

const SIZES = [32, 192, 512];

export function generateImageMetadata() {
  return SIZES.map((size) => ({
    id: String(size),
    size: { width: size, height: size },
    contentType: "image/png",
  }));
}

/** The app icon and favicon: the LYTE table mark on blue, made at build time. */
export default async function Icon({ id }: { id: Promise<string> }) {
  const size = Number(await id);
  return new ImageResponse(
    // biome-ignore lint/performance/noImgElement: the image is drawn at build time, not on a page
    <img src={logoMarkDataUri()} width={size} height={size} alt="" />,
    { width: size, height: size },
  );
}
