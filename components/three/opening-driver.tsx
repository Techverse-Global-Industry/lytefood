import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useRef } from "react";
import { levelAfterSampling, SAMPLE_SECONDS } from "@/lib/quality";
import { cameraAt } from "@/lib/three/camera";
import { OPENING_END, openingAt } from "@/lib/three/opening";

type Props = {
  fold: RefObject<number>;
  lift: RefObject<number>;
  /** Set when the visitor scrolls or taps, or the table leaves the screen */
  skip: RefObject<boolean>;
  play: boolean;
  /** Called once the first frame is on screen */
  onFirstFrame: () => void;
  onDone: () => void;
  onSample: (level: "full" | "light") => void;
};

/**
 * Runs the opening sequence and keeps the camera framed. Frames are only requested while
 * something moves, so the scene draws nothing once the table has settled.
 */
export function OpeningDriver({ fold, lift, skip, play, onFirstFrame, onDone, onSample }: Props) {
  const invalidate = useThree((state) => state.invalidate);
  const startedAt = useRef<number | null>(null);
  const drawn = useRef(0);
  const frames = useRef(0);
  const sampled = useRef(false);
  const finished = useRef(!play);

  useFrame(({ camera, size }) => {
    const now = performance.now() / 1000;
    // The first frame compiles every shader and can hold the page for a moment,
    // so the sequence starts once it is on screen.
    if (drawn.current === 1) {
      startedAt.current = now;
      onFirstFrame();
    }
    drawn.current += 1;
    const elapsed = startedAt.current === null ? 0 : now - startedAt.current;

    const state = finished.current || skip.current ? OPENING_END : openingAt(elapsed);
    fold.current = state.fold;
    lift.current = state.lift;

    const pose = cameraAt(state.camera, size.width / Math.max(1, size.height));
    camera.position.set(...pose.position);
    camera.lookAt(...pose.target);

    if (startedAt.current !== null && !sampled.current && !state.done) {
      frames.current += 1;
      if (elapsed >= SAMPLE_SECONDS) {
        sampled.current = true;
        onSample(levelAfterSampling(frames.current / elapsed));
      }
    }

    if (state.done && drawn.current > 1) {
      if (!finished.current) {
        finished.current = true;
        onDone();
      }
      return;
    }
    invalidate();
  });

  return null;
}
