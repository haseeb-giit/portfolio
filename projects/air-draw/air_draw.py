"""AI Air Draw: draw in the air with your index finger.

Gestures: index only = draw | index + middle = choose colour / move | open hand = clear
Keys:     s = save drawing | c = clear | q = quit
"""
import time

import cv2
import numpy as np

from hand import HandTracker, fingers_up

COLORS = [("Blue", (255, 80, 0)), ("Green", (60, 200, 60)), ("Red", (40, 40, 230)),
          ("Yellow", (0, 220, 255)), ("Eraser", (0, 0, 0))]
BAR = 70  # height of the colour bar in pixels


def gesture(up):
    index, middle, ring, pinky = up
    if all(up):
        return "clear"
    if index and middle and not ring and not pinky:
        return "select"
    if index and not middle and not ring and not pinky:
        return "draw"
    return "idle"


def color_at(x, width):
    return min(max(x * len(COLORS) // width, 0), len(COLORS) - 1)


def merge(frame, canvas):
    """Paint the drawing over the camera image."""
    mask = canvas.any(axis=2)
    out = frame.copy()
    out[mask] = canvas[mask]
    return out


def main():
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        raise SystemExit("Camera not found.")
    tracker, canvas, last, current, clear_since = HandTracker(), None, None, 0, None
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        frame = cv2.flip(frame, 1)
        h, w = frame.shape[:2]
        if canvas is None:
            canvas = np.zeros_like(frame)
        lm = tracker.find(frame)
        mode = "idle"
        if lm:
            x, y = int(lm[8].x * w), int(lm[8].y * h)
            mode = gesture(fingers_up(lm))
            if mode == "draw" and y > BAR:
                color = COLORS[current][1]
                size = 40 if COLORS[current][0] == "Eraser" else 7
                if last:
                    cv2.line(canvas, last, (x, y), color, size)
                last = (x, y)
            else:
                last = None
                if mode == "select" and y <= BAR:
                    current = color_at(x, w)
            cv2.circle(frame, (x, y), 9, (255, 255, 255), 2)
        else:
            last = None
        # hold an open hand for 1 second to clear (avoids accidents)
        clear_since = (clear_since or time.time()) if mode == "clear" else None
        if clear_since and time.time() - clear_since > 1:
            canvas[:] = 0

        view = merge(frame, canvas)
        step = w // len(COLORS)
        for i, (name, color) in enumerate(COLORS):
            cv2.rectangle(view, (i * step, 0), ((i + 1) * step, BAR), color, -1)
            if i == current:
                cv2.rectangle(view, (i * step + 3, 3), ((i + 1) * step - 3, BAR - 3), (255, 255, 255), 3)
            cv2.putText(view, name, (i * step + 10, 44), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
        cv2.putText(view, f"Mode: {mode}", (10, h - 15), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
        cv2.imshow("AI Air Draw", view)
        key = cv2.waitKey(1) & 0xFF
        if key == ord("q"):
            break
        if key == ord("c"):
            canvas[:] = 0
        if key == ord("s"):
            name = f"drawing_{int(time.time())}.png"
            cv2.imwrite(name, canvas)
            print("Saved", name)
    tracker.close()
    cap.release()
    cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
