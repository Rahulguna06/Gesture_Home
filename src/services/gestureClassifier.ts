import type { Landmark, GestureDetectionResult, GestureType } from '../types/gesture';

/**
 * Calculates Euclidean distance between two 3D landmarks
 */
function distance(a: Landmark, b: Landmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z || 0) - (b.z || 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Classifies MediaPipe 21 Hand Landmarks into discrete hand gestures with confidence score.
 */
export function classifyHandGesture(landmarks: Landmark[]): GestureDetectionResult {
  if (!landmarks || landmarks.length < 21) {
    return { gesture: 'UNKNOWN', confidence: 0, handCount: 0 };
  }

  const wrist = landmarks[0];

  // Finger Joint References
  const thumbTip = landmarks[4];
  const thumbMcp = landmarks[2];

  const indexTip = landmarks[8];
  const indexPip = landmarks[6];

  const middleTip = landmarks[12];
  const middlePip = landmarks[10];

  const ringTip = landmarks[16];
  const ringPip = landmarks[14];

  const pinkyTip = landmarks[20];
  const pinkyPip = landmarks[18];

  // Measure distances from wrist to fingertips vs PIP joints
  const isIndexExtended = distance(indexTip, wrist) > distance(indexPip, wrist) * 1.15;
  const isMiddleExtended = distance(middleTip, wrist) > distance(middlePip, wrist) * 1.15;
  const isRingExtended = distance(ringTip, wrist) > distance(ringPip, wrist) * 1.15;
  const isPinkyExtended = distance(pinkyTip, wrist) > distance(pinkyPip, wrist) * 1.15;

  // Thumb extended check: distance from wrist
  const thumbDistanceToWrist = distance(thumbTip, wrist);
  const thumbMcpDistanceToWrist = distance(thumbMcp, wrist);
  const isThumbExtended = thumbDistanceToWrist > thumbMcpDistanceToWrist * 1.25;

  // Count extended main fingers (excluding thumb)
  const extendedFingers = [isIndexExtended, isMiddleExtended, isRingExtended, isPinkyExtended];
  const extendedCount = extendedFingers.filter(Boolean).length;

  // Check Pinch (Thumb tip close to Index tip)
  const pinchDistance = distance(thumbTip, indexTip);
  const isPinch = pinchDistance < 0.075;

  // Thumbs up / down vertical directions
  const isThumbPointingUp = thumbTip.y < thumbMcp.y - 0.05 && thumbTip.y < wrist.y - 0.1;
  const isThumbPointingDown = thumbTip.y > thumbMcp.y + 0.05 && thumbTip.y > wrist.y + 0.1;

  let recognizedGesture: GestureType = 'UNKNOWN';
  let confidence = 0.50;

  if (isPinch && (isMiddleExtended || !isIndexExtended)) {
    recognizedGesture = 'PINCH';
    confidence = Math.min(0.96, 0.75 + (0.075 - pinchDistance) * 3);
  } else if (extendedCount === 4 && isThumbExtended) {
    recognizedGesture = 'OPEN_PALM';
    confidence = 0.94;
  } else if (extendedCount === 0 && !isThumbExtended && !isThumbPointingUp && !isThumbPointingDown) {
    recognizedGesture = 'CLOSED_FIST';
    confidence = 0.95;
  } else if (extendedCount === 0 && isThumbPointingUp) {
    recognizedGesture = 'THUMBS_UP';
    confidence = 0.92;
  } else if (extendedCount === 0 && isThumbPointingDown) {
    recognizedGesture = 'THUMBS_DOWN';
    confidence = 0.91;
  } else if (extendedCount === 1 && isIndexExtended && !isMiddleExtended) {
    recognizedGesture = 'POINTING';
    confidence = 0.93;
  } else if (extendedCount === 2 && isIndexExtended && isMiddleExtended && !isRingExtended) {
    recognizedGesture = 'VICTORY';
    confidence = 0.92;
  } else if (extendedCount === 3 && isIndexExtended && isMiddleExtended && isRingExtended && !isPinkyExtended) {
    recognizedGesture = 'THREE_FINGERS';
    confidence = 0.89;
  } else if (extendedCount === 4 && !isThumbExtended) {
    recognizedGesture = 'FOUR_FINGERS';
    confidence = 0.88;
  } else if (extendedCount === 4) {
    recognizedGesture = 'OPEN_PALM';
    confidence = 0.85;
  } else if (extendedCount === 0) {
    recognizedGesture = 'CLOSED_FIST';
    confidence = 0.82;
  }

  return {
    gesture: recognizedGesture,
    confidence: Number(confidence.toFixed(2)),
    handCount: 1,
    landmarks,
  };
}

/**
 * Returns human readable info and default mapping metadata for each gesture.
 */
export const GESTURE_METADATA: Record<GestureType, { name: string; description: string; defaultAction: string }> = {
  OPEN_PALM: {
    name: 'Open Palm',
    description: 'All 5 fingers fully extended and spread out',
    defaultAction: 'Turn Appliance ON',
  },
  CLOSED_FIST: {
    name: 'Closed Fist',
    description: 'All fingers folded tightly into palm',
    defaultAction: 'Turn Appliance OFF',
  },
  THUMBS_UP: {
    name: 'Thumbs Up',
    description: 'Thumb pointing upwards with fingers closed',
    defaultAction: 'Increase Speed / Temp',
  },
  THUMBS_DOWN: {
    name: 'Thumbs Down',
    description: 'Thumb pointing downwards with fingers closed',
    defaultAction: 'Decrease Speed / Temp',
  },
  POINTING: {
    name: 'Pointing Finger',
    description: 'Index finger extended, other fingers closed',
    defaultAction: 'Select Next Appliance',
  },
  VICTORY: {
    name: 'Victory / V Sign',
    description: 'Index and Middle fingers extended in V shape',
    defaultAction: 'Activate Air Conditioner',
  },
  THREE_FINGERS: {
    name: 'Three Fingers',
    description: 'Index, Middle, and Ring fingers extended',
    defaultAction: 'Increase Appliance Level / Mode',
  },
  FOUR_FINGERS: {
    name: 'Four Fingers',
    description: 'Four main fingers extended, thumb folded',
    defaultAction: 'Decrease Appliance Level',
  },
  PINCH: {
    name: 'Pinch Gesture',
    description: 'Thumb tip pinched close to Index tip',
    defaultAction: 'Adjust Brightness / Temp Fine Control',
  },
  UNKNOWN: {
    name: 'Unknown Gesture',
    description: 'Unrecognized hand position or low confidence',
    defaultAction: 'No Action Taken',
  },
};
