/** One deterministic scroll-based timeline. No autonomous clock or interpolation after scroll. */
export const FPS = 30;
export const DURATION = 24;
export const FRAME_COUNT = FPS * DURATION;
export const ENTER_END = 0.28;
export const PAN_END = 0.72;
export const EXIT_END = 0.94;
export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
/** Character exits as the portfolio reaches the sticky scene's lower edge.
 *  The scene then leaves with its containing section; posts begin immediately after. */
export function sectionProgress(scroll:number, sectionHeight:number, stageHeight:number):number {
  const end=Math.max(1,sectionHeight);
  const exit=Math.max(1,end-stageHeight);
  const y=clamp(scroll,0,end);
  return y<=exit
    ? EXIT_END*y/exit
    : EXIT_END+(1-EXIT_END)*clamp((y-exit)/Math.max(1,end-exit));
}
export type Gesture = 'walk'|'hair-tuck'|'look-at-viewer'|'turn-away'|'back-facing-walk'|'turn-forward';
export type FrameState = {
  frame: number; phase: 'enter'|'pan'|'exit'|'fade'; x: number;
  pan: number; duskMix: number; alpha: number; pose: number; bob: number;
  gesture: Gesture;
};
export function sceneFrame(progress:number, width:number, characterWidth:number):FrameState {
  const frame = Math.min(FRAME_COUNT-1, Math.floor(clamp(progress)*(FRAME_COUNT-1)));
  const p = progress>=EXIT_END ? Math.max(EXIT_END,frame/(FRAME_COUNT-1)) : frame/(FRAME_COUNT-1);
  const center = width*.5-characterWidth*.70; // keep face/torso in center, hair trails.
  const start = -characterWidth-2;
  const exit = width+2;
  const enterDistance = center-start;
  const panDistance = width*.5;
  let x = start, pan = 0, duskMix = 0, alpha = 1, traveled = 0;
  let phase:FrameState['phase']='enter';
  if (p <= ENTER_END) {
    const k=p/ENTER_END; x=start+enterDistance*k; traveled=enterDistance*k;
  } else if (p <= PAN_END) {
    phase='pan';
    const k=clamp((p-ENTER_END)/(PAN_END-ENTER_END));
    x=center; pan=panDistance*k; duskMix=k*k*(3-2*k); traveled=enterDistance+pan;
  } else if (p <= EXIT_END) {
    phase='exit'; pan=panDistance; duskMix=1;
    const k=(p-PAN_END)/(EXIT_END-PAN_END);
    x=center+(exit-center)*k; traveled=enterDistance+panDistance+(x-center);
  } else {
    phase='fade'; x=exit; pan=panDistance; duskMix=1;
    alpha=1-clamp((p-EXIT_END)/(1-EXIT_END));
    traveled=enterDistance+panDistance+exit-center;
  }
  // Whole-pose cadence is tied to distance rather than wall-clock time.
  const cycle=Math.max(42,characterWidth*.40);
  const cycleP=(traveled%cycle)/cycle;
  const order=[0,1,2,3,4,5,7,5];
  let pose=order[Math.floor(cycleP*order.length)];
  // Choreograph complete generated poses against the central scroll segment.
  // The body anchor stays centered; world travel is still rightward because
  // the background pans left, including while her back faces the viewer.
  let gesture: Gesture='walk';
  if (phase==='pan') {
    const k=(p-ENTER_END)/(PAN_END-ENTER_END);
    if (k>=.10 && k<.29) {
      gesture='hair-tuck';
      pose=k<.16?8:k<.23?9:10;
    } else if (k>=.29 && k<.39) {
      gesture='look-at-viewer';
      pose=11;
    } else if (k>=.39 && k<.53) {
      gesture='turn-away';
      pose=k<.44?12:k<.48?13:14;
    } else if (k>=.53 && k<.74) {
      gesture='back-facing-walk';
      const backward=[15,16,17,18,17,16];
      pose=backward[Math.floor(cycleP*backward.length)];
    } else if (k>=.74 && k<.95) {
      gesture='turn-forward';
      pose=k<.79?19:k<.84?20:k<.90?21:22;
    }
  }
  const amplitude=gesture==='walk'||gesture==='back-facing-walk'?1:.35;
  const bob=Math.sin(cycleP*Math.PI*4)*Math.min(1.2,characterWidth*.003)*amplitude;
  return {frame,phase,x,pan,duskMix,alpha,pose,bob,gesture};
}
