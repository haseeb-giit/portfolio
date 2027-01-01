"""Computer-vision game controller: play keyboard games with your hand.

Move your hand out of the centre box : arrow keys (diagonals work)
Make a fist                          : space (jump / fire)
Esc (anywhere) or q (preview window) : quit
Click your game window after starting, so it receives the key presses.
"""
import cv2

from hand import HandTracker, fingers_up

DEAD_ZONE = 0.12  # size of the neutral area around the centre; increase if too sensitive


def keys_for(x, y, fist):
    """Map palm position (0..1) and fist state to the set of keys that should be held."""
    keys = set()
    if x < 0.5 - DEAD_ZONE:
        keys.add("left")
    elif x > 0.5 + DEAD_ZONE:
        keys.add("right")
    if y < 0.5 - DEAD_ZONE:
        keys.add("up")
    elif y > 0.5 + DEAD_ZONE:
        keys.add("down")
    if fist:
        keys.add("space")
    return keys


class Keyboard:
    """Presses and releases only what changed, so no key stays stuck."""

    def __init__(self, press, release):
        self.press, self.release, self.held = press, release, set()

    def set(self, wanted):
        for k in self.held - wanted:
            self.release(k)
        for k in wanted - self.held:
            self.press(k)
        self.held = set(wanted)


def main():
    from pynput import keyboard  # needs a desktop session

    names = {k: getattr(keyboard.Key, k) for k in ("left", "right", "up", "down", "space")}
    out = keyboard.Controller()
    pad = Keyboard(lambda k: out.press(names[k]), lambda k: out.release(names[k]))
    stop = []
    listener = keyboard.Listener(on_press=lambda k: stop.append(1) if k == keyboard.Key.esc else None)
    listener.start()

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        raise SystemExit("Camera not found.")
    tracker = HandTracker()
    try:
        while not stop:
            ok, frame = cap.read()
            if not ok:
                break
            frame = cv2.flip(frame, 1)
            h, w = frame.shape[:2]
            lm = tracker.find(frame)
            if lm:
                x, y = lm[9].x, lm[9].y  # palm centre
                pad.set(keys_for(x, y, not any(fingers_up(lm))))
                cv2.circle(frame, (int(x * w), int(y * h)), 12, (255, 255, 0), -1)
            else:
                pad.set(set())  # hand lost: release everything
            cv2.rectangle(frame, (int((0.5 - DEAD_ZONE) * w), int((0.5 - DEAD_ZONE) * h)),
                          (int((0.5 + DEAD_ZONE) * w), int((0.5 + DEAD_ZONE) * h)), (255, 255, 255), 2)
            cv2.putText(frame, "Keys: " + (" ".join(sorted(pad.held)) or "-"), (10, 35),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 2)
            cv2.imshow("Hand Game Controller", frame)
            if cv2.waitKey(1) & 0xFF == ord("q"):
                break
    finally:
        pad.set(set())
        listener.stop()
        tracker.close()
        cap.release()
        cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
