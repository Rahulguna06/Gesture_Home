import { useState, useCallback, useRef, useEffect } from 'react';
import type { CameraSettings } from '../types/settings';

export interface CameraHookReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  error: string | null;
  isLoading: boolean;
  devices: MediaDeviceInfo[];
  startCamera: (deviceId?: string) => Promise<void>;
  stopCamera: () => void;
  captureFrame: () => string | null;
}

export function useCamera(settings: CameraSettings): CameraHookReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);

  // Get list of cameras
  const getCameraDevices = useCallback(async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = allDevices.filter(d => d.kind === 'videoinput');
        setDevices(videoDevices);
      }
    } catch {
      // Ignored
    }
  }, []);

  useEffect(() => {
    getCameraDevices();
  }, [getCameraDevices]);

  // Parse width / height from resolution string (e.g. '1280x720')
  const getResolutionDimensions = useCallback((resString: string) => {
    const [w, h] = resString.split('x').map(Number);
    return { width: w || 1280, height: h || 720 };
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stream]);

  const startCamera = useCallback(async (deviceId?: string) => {
    setIsLoading(true);
    setError(null);

    // Stop existing stream if any
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    let mediaStream: MediaStream | null = null;
    const { width, height } = getResolutionDimensions(settings.resolution);

    // Attempt 1: Preferred constraints
    try {
      const targetDeviceId = deviceId || (settings.deviceId && settings.deviceId !== '' ? settings.deviceId : undefined);
      const constraints: MediaStreamConstraints = {
        video: targetDeviceId
          ? { deviceId: { exact: targetDeviceId }, width: { ideal: width }, height: { ideal: height } }
          : { width: { ideal: width }, height: { ideal: height }, frameRate: { ideal: settings.targetFps } },
        audio: false,
      };

      mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
    } catch (primaryErr) {
      console.warn('Preferred camera constraints failed, attempting basic fallback:', primaryErr);
      // Attempt 2: Basic video fallback
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      } catch (fallbackErr: unknown) {
        setIsLoading(false);
        const errObj = fallbackErr as { name?: string; message?: string };
        if (errObj.name === 'NotAllowedError' || errObj.name === 'PermissionDeniedError') {
          setError('Camera permission denied. Please allow browser camera access in your address bar.');
        } else if (errObj.name === 'NotFoundError' || errObj.name === 'DevicesNotFoundError') {
          setError('No camera device detected on your system. You can test using DEMO MODE.');
        } else {
          setError(errObj.message || 'Failed to start webcam stream.');
        }
        return;
      }
    }

    if (!mediaStream) {
      setIsLoading(false);
      setError('Failed to obtain webcam media stream.');
      return;
    }

    setStream(mediaStream);

    if (videoRef.current) {
      const video = videoRef.current;
      video.srcObject = mediaStream;

      try {
        await video.play();
      } catch {
        // Autoplay policy or play interrupted
      }
    }

    setIsLoading(false);
    getCameraDevices();
  }, [getCameraDevices, getResolutionDimensions, settings.deviceId, settings.resolution, settings.targetFps, stream]);

  const captureFrame = useCallback((): string | null => {
    if (!videoRef.current || !stream) return null;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }, [stream]);

  return {
    videoRef,
    stream,
    error,
    isLoading,
    devices,
    startCamera,
    stopCamera,
    captureFrame,
  };
}
