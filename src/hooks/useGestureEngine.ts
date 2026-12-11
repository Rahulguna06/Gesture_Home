import { useEffect, useRef } from 'react';
import { useSmartHome } from '../context/SmartHomeContext';
import { classifyHandGesture } from '../services/gestureClassifier';
import type { Landmark } from '../types/gesture';
// MediaPipe 21 Hand Landmark Connections for Skeleton Drawing
const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [9, 13], [13, 14], [14, 15], [15, 16],// Ring
  [13, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [0, 17]                              // Palm base
];

// Fallback CDN list for MediaPipe WASM assets
const CDN_PRIMARY = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands';
const CDN_FALLBACK = 'https://unpkg.com/@mediapipe/hands';

export function useGestureEngine(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>
) {
  const {
    cameraActive,
    isDemoMode,
    cameraSettings,
    setFps,
    processGestureDetection,
  } = useSmartHome();

  const animFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const frameCountRef = useRef<number>(0);
  const handsInstanceRef = useRef<any>(null);
  const isInitializingRef = useRef<boolean>(false);

  // Script Loader fallback helper for CDN MediaPipe Hands if window symbol missing
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!(window as any).Hands) {
      const script = document.createElement('script');
      script.src = `${CDN_PRIMARY}/hands.js`;
      script.async = true;
      script.onerror = () => {
        // Fallback to unpkg CDN if jsdelivr is blocked
        const fallbackScript = document.createElement('script');
        fallbackScript.src = `${CDN_FALLBACK}/hands.js`;
        fallbackScript.async = true;
        document.body.appendChild(fallbackScript);
      };
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (!cameraActive || isDemoMode) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      if (handsInstanceRef.current) {
        try {
          handsInstanceRef.current.close();
        } catch {
          // Ignore close errors
        }
        handsInstanceRef.current = null;
      }
      return;
    }

    const getHandsConstructor = () => {
      if ((window as any).Hands) return (window as any).Hands;
      return null;
    };

    const initMediaPipe = () => {
      const HandsClass = getHandsConstructor();
      if (HandsClass && !handsInstanceRef.current && !isInitializingRef.current) {
        isInitializingRef.current = true;
        try {
          const instance = new HandsClass({
            locateFile: (file: string) => `${CDN_PRIMARY}/${file}`,
          });

          // Sensitivity settings: lower thresholds make hand detection much more reliable
          instance.setOptions({
            maxNumHands: cameraSettings.maxHands || 1,
            modelComplexity: 1,
            minDetectionConfidence: cameraSettings.minDetectionConfidence ?? 0.5,
            minTrackingConfidence: cameraSettings.minTrackingConfidence ?? 0.5,
          });

          instance.onResults(onResults);
          handsInstanceRef.current = instance;
        } catch (e) {
          console.warn('Primary MediaPipe CDN init failed, trying fallback CDN:', e);
          try {
            const instance = new HandsClass({
              locateFile: (file: string) => `${CDN_FALLBACK}/${file}`,
            });
            instance.setOptions({
              maxNumHands: cameraSettings.maxHands || 1,
              modelComplexity: 1,
              minDetectionConfidence: cameraSettings.minDetectionConfidence ?? 0.5,
              minTrackingConfidence: cameraSettings.minTrackingConfidence ?? 0.5,
            });
            instance.onResults(onResults);
            handsInstanceRef.current = instance;
          } catch (err2) {
            console.error('Failed to initialize MediaPipe Hands solution:', err2);
          }
        } finally {
          isInitializingRef.current = false;
        }
      }
    };

    initMediaPipe();

    // Draw raw video frame to canvas
    const drawVideoToCanvas = (video: HTMLVideoElement, canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const videoW = video.videoWidth || 640;
      const videoH = video.videoHeight || 480;

      if (canvas.width !== videoW || canvas.height !== videoH) {
        canvas.width = videoW;
        canvas.height = videoH;
      }

      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (cameraSettings.mirrorCamera) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    };

    // Render & Detection Loop
    const processFrame = async () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && video.readyState >= 2 && video.videoWidth > 0) {
        // Calculate FPS
        const now = performance.now();
        frameCountRef.current++;
        if (now - lastTimeRef.current >= 1000) {
          setFps(Math.round((frameCountRef.current * 1000) / (now - lastTimeRef.current)));
          frameCountRef.current = 0;
          lastTimeRef.current = now;
        }

        // Draw video frame to canvas
        if (canvas) {
          drawVideoToCanvas(video, canvas);
        }

        // Ensure MediaPipe instance exists
        if (!handsInstanceRef.current) {
          initMediaPipe();
        }

        // Send frame to MediaPipe AI
        if (handsInstanceRef.current) {
          try {
            await handsInstanceRef.current.send({ image: video });
          } catch {
            // Silence send frame errors when camera stream shifts
          }
        }
      }

      if (cameraActive && !isDemoMode) {
        animFrameRef.current = requestAnimationFrame(processFrame);
      }
    };

    const onResults = (results: any) => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      drawVideoToCanvas(video, canvas);

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const rawLandmarks: Landmark[] = results.multiHandLandmarks[0];

        // Classify Gesture with high precision algorithm
        const detection = classifyHandGesture(rawLandmarks);
        processGestureDetection(detection.gesture, detection.confidence, true);

        // Draw Landmarks visual overlay if enabled
        if (cameraSettings.showLandmarks) {
          ctx.save();
          if (cameraSettings.mirrorCamera) {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
          }

          // Draw glowing skeleton connections
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 3.5;
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = 8;

          for (const [start, end] of HAND_CONNECTIONS) {
            const p1 = rawLandmarks[start];
            const p2 = rawLandmarks[end];
            ctx.beginPath();
            ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
            ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
            ctx.stroke();
          }

          // Draw joint nodes
          ctx.shadowBlur = 0;
          for (let i = 0; i < rawLandmarks.length; i++) {
            const lm = rawLandmarks[i];
            const cx = lm.x * canvas.width;
            const cy = lm.y * canvas.height;
            const isTip = [4, 8, 12, 16, 20].includes(i);

            ctx.beginPath();
            ctx.arc(cx, cy, isTip ? 7 : 4.5, 0, 2 * Math.PI);
            ctx.fillStyle = isTip ? '#10b981' : '#38bdf8';
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          // Draw hand bounding box with cyan accents
          const xs = rawLandmarks.map(lm => lm.x * canvas.width);
          const ys = rawLandmarks.map(lm => lm.y * canvas.height);
          const minX = Math.max(0, Math.min(...xs) - 20);
          const maxX = Math.min(canvas.width, Math.max(...xs) + 20);
          const minY = Math.max(0, Math.min(...ys) - 20);
          const maxY = Math.min(canvas.height, Math.max(...ys) + 20);

          ctx.strokeStyle = 'rgba(6, 182, 212, 0.9)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);
          ctx.setLineDash([]);

          // Add Hand Label on Box
          ctx.fillStyle = '#06b6d4';
          ctx.font = 'bold 12px monospace';
          ctx.fillText(`AI Hand Tracker (${Math.round((detection.confidence || 0.9) * 100)}%)`, minX + 4, Math.max(16, minY - 6));

          ctx.restore();
        }
      } else {
        processGestureDetection('UNKNOWN', 0, false);
      }
    };

    animFrameRef.current = requestAnimationFrame(processFrame);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [cameraActive, isDemoMode, cameraSettings, processGestureDetection, setFps, videoRef, canvasRef]);
}
