/** A scroll-based timeline with a bounded, finite visual settling step. */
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
/** Follow the scroll target without skipping suddenly through poses. No independent
 * playback: each step is towards a measured scroll position and ends exactly there. */
export const MAX_SCROLL_PROGRESS_PER_SECOND=.42;
export function settleScrollProgress(current:number,target:number,elapsedMs:number):number {
  const delta=target-current;
  const distance=Math.abs(delta);
  if(distance<=1/(FRAME_COUNT-1))return target;
  const dt=clamp(elapsedMs,0,34);
  const eased=distance*(1-Math.exp(-dt/95));
  const step=Math.min(distance,MAX_SCROLL_PROGRESS_PER_SECOND*dt/1000,eased);
  return current+Math.sign(delta)*step;
}
export type Gesture = 'walk';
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
  // Use one matching whole-body cel rather than switching disjoint arm
  // drawings. Horizontal travel plus a tiny continuous scroll-based rise
  // and fall suggest walking without twitching, color or scale changes.
  const cycle=Math.max(85,characterWidth*.95);
  const cycleP=(traveled%cycle)/cycle;
  const pose=0;
  const gesture: Gesture='walk';
  const bob=Math.sin(cycleP*Math.PI*2)*Math.min(.8,characterWidth*.002);
  return {frame,phase,x,pan,duskMix,alpha,pose,bob,gesture};
}
