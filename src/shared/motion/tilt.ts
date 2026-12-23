export interface Tilt {
  /** Where "down" is on the screen, in radians from its bottom edge. Positive swings to the left. */
  side: number;
  /** From -1 to 1: tipped back or forward from how the phone is usually held. */
  lean: number;
}

/** The latest reading. It stays at zero without a sensor, or when the visitor prefers less motion. */
export const tilt: Readonly<Tilt> = { side: 0, lean: 0 };

const listeners: ((t: Readonly<Tilt>) => void)[] = [];
export const onTilt = (listener: (t: Readonly<Tilt>) => void) => { listeners.push(listener); };

export const clamp = (v: number, max: number) => Math.min(max, Math.max(-max, v));

/** Reads the motion sensor on phones and tablets. iOS asks for consent after a tap on `asker`. */
export function startTilt(asker: HTMLElement) {
  if (!matchMedia('(pointer: coarse)').matches) return;
  const now = tilt as Tilt;
  const rad = Math.PI / 180;
  let usual: number | null = null;
  const read = ({ beta, gamma }: DeviceOrientationEvent) => {
    if (beta === null || gamma === null) return;
    // Gravity along the device's own axes, then turned to match the screen's rotation.
    const x = Math.cos(beta * rad) * Math.sin(gamma * rad);
    const y = -Math.sin(beta * rad);
    const turn = (screen.orientation?.angle ?? 0) * rad;
    const right = x * Math.cos(turn) - y * Math.sin(turn);
    const down = -(x * Math.sin(turn) + y * Math.cos(turn));
    // The floor on `down` keeps everything calm when the phone lies flat.
    now.side += (clamp(-Math.atan2(right, Math.max(0.35, down)), 0.5) - now.side) * 0.2;
    // The usual pose drifts to the current one.
    usual ??= down;
    usual += (down - usual) * 0.01;
    now.lean = clamp((down - usual) * 2.85, 1);
    listeners.forEach((listener) => listener(tilt));
  };
  addEventListener('deviceorientation', read);
  const sensor = window.DeviceOrientationEvent as
    | (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<PermissionState> })
    | undefined;
  // iOS only shares the sensor after a tap and the visitor's consent.
  // Chrome has the same method but sends readings unasked, so nobody is prompted there.
  asker.addEventListener('click', () => {
    if (usual !== null) return;
    sensor?.requestPermission?.().then((state) => {
      if (state !== 'granted') return;
      removeEventListener('deviceorientation', read);
      addEventListener('deviceorientation', read);
    }).catch(() => {});
  }, { once: true });
}
