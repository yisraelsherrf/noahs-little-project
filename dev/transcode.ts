// Dev tool: shrink a 3D scene file (fewer color details, centered on the plaza, upright).
import { transcodeSpz } from '@sparkjsdev/spark';

async function run(name: string, maxSh: number, pivot: number[], clipR: number) {
  const bytes = new Uint8Array(await (await fetch(`/dev-splats/${name}.spz`)).arrayBuffer());
  const { fileBytes } = await transcodeSpz({
    inputs: [{ fileBytes: bytes, transform: { quaternion: [1, 0, 0, 0], translate: pivot.map((v) => -v) } }],
    maxSh,
    clipXyz: clipR > 0 ? { min: [-clipR, -clipR, -clipR], max: [clipR, clipR, clipR] } : undefined,
    opacityThreshold: 0.02,
  });
  const out = fileBytes as Uint8Array;
  let s = '';
  for (let i = 0; i < out.length; i += 0x8000) s += String.fromCharCode(...out.subarray(i, i + 0x8000));
  return btoa(s);
}
(window as unknown as { transcode: typeof run }).transcode = run;
