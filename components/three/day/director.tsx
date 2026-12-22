import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import { Color, type DirectionalLight, type HemisphereLight } from "three";
import { levelAfterSampling, SAMPLE_SECONDS } from "@/lib/quality";
import { type CameraPose, uprightPose } from "@/lib/three/camera";
import type { Vec3 } from "@/lib/three/logo-poses";
import { OPENING_END, openingAt } from "@/lib/three/opening";
import { SCENES, SLIDE_DISTANCE, sceneChange } from "@/lib/three/scenes";
import type { Moment } from "@/lib/types";
import type { DayClock } from "./day-clock";

const MOMENTS: Moment[] = ["matin", "midi", "gouter", "soir"];
/** Entrance moves and lamps are over within this many seconds of a scene arriving. */
const ENTRANCE_SECONDS = 2.4;
/** Goûter's slow quarter circle around the glass */
const ARC_SECONDS = 14;
const HIDDEN = 99;
/** Steam and ice alone are drawn at about 30 frames a second, to spare the battery. */
const AMBIENT_FRAME_MS = 33;

type Props = {
  moment: Moment;
  clock: RefObject<DayClock>;
  fold: RefObject<number>;
  skip: RefObject<boolean>;
  play: boolean;
  /** On screen and at the Full level: moves that never stop may play */
  lively: () => boolean;
  turning: RefObject<boolean>;
  onFirstFrame: () => void;
  onDone: () => void;
  onSample: (level: "full" | "light") => void;
};

function mix(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function mixPose(a: CameraPose, b: CameraPose, t: number): CameraPose {
  return { position: mix(a.position, b.position, t), target: mix(a.target, b.target, t) };
}

/** Turns the camera around the vertical line through its target. */
function around(pose: CameraPose, angle: number): CameraPose {
  const [x, y, z] = pose.position;
  const [tx, , tz] = pose.target;
  const dx = x - tx;
  const dz = z - tz;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { position: [tx + dx * cos - dz * sin, y, tz + dx * sin + dz * cos], target: pose.target };
}

/**
 * Runs the 3D day: the opening, changes of scene, camera, light and background. It asks for a
 * frame only while something moves, so a still table costs nothing.
 */
export function Director({
  moment,
  clock,
  fold,
  skip,
  play,
  lively,
  turning,
  onFirstFrame,
  onDone,
  onSample,
}: Props) {
  const invalidate = useThree((state) => state.invalidate);
  const scene = useThree((state) => state.scene);
  const sun = useRef<DirectionalLight>(null);
  const sky = useRef<HemisphereLight>(null);
  const change = useRef({ from: moment, to: moment, startedAt: null as number | null });
  const opening = useRef({ startedAt: null as number | null, drawn: 0, finished: !play });
  const sample = useRef({ frames: 0, done: false });
  const colour = useMemo(() => ({ a: new Color(), b: new Color() }), []);
  const ambientTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (ambientTimer.current !== null) window.clearTimeout(ambientTimer.current);
    },
    [],
  );

  useEffect(() => {
    const current = change.current;
    if (moment === current.to) return;
    current.from = current.to;
    current.to = moment;
    current.startedAt = null;
    invalidate();
  }, [moment, invalidate]);

  useFrame(({ camera, size }) => {
    const now = performance.now() / 1000;
    const day = clock.current;
    day.now = now;
    const open = opening.current;

    // The first frame compiles every shader; the opening starts once it is on screen.
    if (open.drawn === 1) {
      open.startedAt = now;
      onFirstFrame();
    }
    open.drawn += 1;
    const elapsed = open.startedAt === null ? 0 : now - open.startedAt;
    const state = open.finished || skip.current ? OPENING_END : openingAt(elapsed);
    fold.current = state.fold;
    day.lift = state.lift;
    if (state.done && !open.finished && open.drawn > 1) {
      open.finished = true;
      onDone();
    }

    const current = change.current;
    if (current.from !== current.to && current.startedAt === null) current.startedAt = now;
    const step =
      current.startedAt === null
        ? { outgoing: 1, incoming: 0, blend: 1 }
        : sceneChange(now - current.startedAt);
    if (current.startedAt !== null && step.blend >= 1) {
      current.from = current.to;
      current.startedAt = null;
      day.enteredAt[current.to] = now;
    }
    if (state.done && current.startedAt === null && day.enteredAt[current.to] === null) {
      day.enteredAt[current.to] = now;
    }
    day.current = current.to;
    day.full = lively();
    for (const each of MOMENTS) {
      if (each === current.to) day.slide[each] = -SLIDE_DISTANCE * step.incoming;
      else if (each === current.from && current.startedAt !== null)
        day.slide[each] = SLIDE_DISTANCE * step.outgoing;
      else day.slide[each] = HIDDEN;
    }

    const aspect = size.width / Math.max(1, size.height);
    let pose = mixPose(
      SCENES[current.from].camera(aspect),
      SCENES[current.to].camera(aspect),
      step.blend,
    );
    const entered = day.enteredAt[current.to];
    const arc =
      current.to === "gouter" && entered !== null ? Math.min(1, (now - entered) / ARC_SECONDS) : 0;
    if (arc > 0) pose = around(pose, (arc * Math.PI) / 2);
    if (!state.done) pose = mixPose(uprightPose(aspect), pose, state.camera);
    camera.position.set(...pose.position);
    camera.lookAt(...pose.target);

    const from = SCENES[current.from];
    const to = SCENES[current.to];
    const t = step.blend;
    if (sun.current) {
      sun.current.position.set(...mix(from.sun.position, to.sun.position, t));
      sun.current.color.lerpColors(colour.a.set(from.sun.color), colour.b.set(to.sun.color), t);
      sun.current.intensity = from.sun.intensity + (to.sun.intensity - from.sun.intensity) * t;
    }
    if (sky.current) {
      sky.current.color.lerpColors(colour.a.set(from.sky.top), colour.b.set(to.sky.top), t);
      sky.current.groundColor.lerpColors(
        colour.a.set(from.sky.ground),
        colour.b.set(to.sky.ground),
        t,
      );
      sky.current.intensity = from.sky.intensity + (to.sky.intensity - from.sky.intensity) * t;
    }
    if (scene.background instanceof Color) {
      scene.background.lerpColors(colour.a.set(from.background), colour.b.set(to.background), t);
    }

    if (!turning.current) day.turn = Math.abs(day.turn) < 0.002 ? 0 : day.turn * 0.86;

    if (open.startedAt !== null && !sample.current.done && !state.done) {
      sample.current.frames += 1;
      if (elapsed >= SAMPLE_SECONDS) {
        sample.current.done = true;
        onSample(levelAfterSampling(sample.current.frames / elapsed));
      }
    }

    const entering = entered === null || now - entered < ENTRANCE_SECONDS;
    const moving =
      !state.done ||
      current.startedAt !== null ||
      entering ||
      (arc > 0 && arc < 1) ||
      turning.current ||
      day.turn !== 0 ||
      open.drawn < 3;
    const ambient = day.full && to.continuous;
    if (moving) invalidate();
    else if (ambient && ambientTimer.current === null) {
      ambientTimer.current = window.setTimeout(() => {
        ambientTimer.current = null;
        invalidate();
      }, AMBIENT_FRAME_MS);
    }
  });

  return (
    <>
      <hemisphereLight ref={sky} />
      <directionalLight ref={sun} />
    </>
  );
}
