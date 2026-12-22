/** Midi: white sun from high above, short shadows. */
export function SceneLight() {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#d9c7b4", 1.4]} />
      <directionalLight position={[1.5, 8, 3]} intensity={2} color="#ffffff" />
    </>
  );
}
