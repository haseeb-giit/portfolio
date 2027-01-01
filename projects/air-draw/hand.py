"""Hand tracking helpers built on MediaPipe's pretrained ML hand-landmark model."""
import cv2
import mediapipe as mp

TIPS, PIPS = (8, 12, 16, 20), (6, 10, 14, 18)


def fingers_up(lm):
    """[index, middle, ring, pinky] -> True if the finger is raised (upright hand)."""
    return [lm[t].y < lm[p].y for t, p in zip(TIPS, PIPS)]


class HandTracker:
    def __init__(self):
        self.hands = mp.solutions.hands.Hands(max_num_hands=1, min_detection_confidence=0.7,
                                              min_tracking_confidence=0.6)

    def find(self, frame):
        """Return the 21 landmarks of one hand, or None."""
        result = self.hands.process(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
        if not result.multi_hand_landmarks:
            return None
        return result.multi_hand_landmarks[0].landmark

    def close(self):
        self.hands.close()
