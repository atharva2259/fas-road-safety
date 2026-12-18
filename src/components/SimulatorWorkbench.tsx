import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Calculator,
  Camera,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquare,
  Play,
  RotateCcw,
  Square,
  Video,
} from 'lucide-react';
import {
  buildSmsParts,
  DEPLOYMENT_ZONES,
  getTierFromViolationCount,
  VEHICLE_PRESETS,
} from '../data/initialData';
import { DetectionRecord } from '../types/fas';

interface SimulatorWorkbenchProps {
  detections: DetectionRecord[];
  onRecordCreated: (record: DetectionRecord) => void;
  externalTriggerNonce: number;
}

type MonitorMode = 'simulation' | 'webcam';
type StepStatus = 'idle' | 'running' | 'completed';

interface PipelineStepState {
  id: number;
  label: string;
  status: StepStatus;
  timestamp: string;
}

interface TrackVehicle {
  uid: string;
  plate: string;
  vehicleClass: string;
  contact: string;
  fullContact: string;
  speed: number;
  xPercent: number;
  lane: 0 | 1;
  passedGateA: boolean;
  passedGateB: boolean;
  zoneName: string;
  zoneLimit: number;
  zoneBaseFine: number;
  cameraId: string;
  itmsNode: string;
  corridor: string;
}

interface SessionStats {
  vehiclesTracked: number;
  violations: number;
  concessionAlerts: number;
  fullFines: number;
  totalFinesLevied: number;
  savedViaConcession: number;
}

const DEFAULT_TIMESTAMPS = ['09:42:18.104', '09:42:18.412', '09:42:18.690', '09:42:19.018'];
const GATE_A_PERCENT = 28;
const GATE_B_PERCENT = 64;
const GATE_DISTANCE_METERS = 10;

export const SimulatorWorkbench: React.FC<SimulatorWorkbenchProps> = ({
  detections,
  onRecordCreated,
  externalTriggerNonce,
}) => {
  const [mode, setMode] = useState<MonitorMode>('simulation');
  const [isMonitoring, setIsMonitoring] = useState<boolean>(false);

  const [selectedPresetPlate, setSelectedPresetPlate] = useState<string>(VEHICLE_PRESETS[0].plate);
  const [customPlate, setCustomPlate] = useState<string>(VEHICLE_PRESETS[0].plate);
  const [selectedZoneName, setSelectedZoneName] = useState<string>(DEPLOYMENT_ZONES[0].name);
  const [testSpeed, setTestSpeed] = useState<number>(78);

  const [trackVehicles, setTrackVehicles] = useState<TrackVehicle[]>([]);
  const [gateAFlash, setGateAFlash] = useState<boolean>(false);
  const [gateBFlash, setGateBFlash] = useState<boolean>(false);

  const [lastDetected, setLastDetected] = useState<{
    speed: number;
    limit: number;
    plate: string;
    isViolation: boolean;
  } | null>(null);

  const [sessionStats, setSessionStats] = useState<SessionStats>({
    vehiclesTracked: 0,
    violations: 0,
    concessionAlerts: 0,
    fullFines: 0,
    totalFinesLevied: 0,
    savedViaConcession: 0,
  });

  const [showCalculator, setShowCalculator] = useState<boolean>(false);
  const [safeConfirmation, setSafeConfirmation] = useState<string | null>(null);

  // Pipeline & SMS states
  const [isPipelineRunning, setIsPipelineRunning] = useState<boolean>(false);
  const [smsSentTime, setSmsSentTime] = useState<string>('09:42');
  const [smsZone, setSmsZone] = useState<string>(DEPLOYMENT_ZONES[0].name);
  const [smsPlate, setSmsPlate] = useState<string>(VEHICLE_PRESETS[0].plate);
  const [smsRecipient, setSmsRecipient] = useState<string>(VEHICLE_PRESETS[0].contact);
  const [pipelineSummary, setPipelineSummary] = useState<string>('Ready · 4-Stage Verification');
  const [pipelineSummaryTone, setPipelineSummaryTone] = useState<'primary' | 'safe' | 'running'>(
    'primary'
  );
  const [telemetryLog, setTelemetryLog] = useState<string>(
    '[ANPR-CAM-04] Plate=UP32AB1234 · VAHAN=284ms · SMS-GW=202 Accepted'
  );
  const [steps, setSteps] = useState<PipelineStepState[]>([
    { id: 1, label: 'Speed Camera Captured', status: 'completed', timestamp: DEFAULT_TIMESTAMPS[0] },
    {
      id: 2,
      label: 'Vehicle Database (VAHAN) Lookup',
      status: 'completed',
      timestamp: DEFAULT_TIMESTAMPS[1],
    },
    {
      id: 3,
      label: 'Opt-In Family Consent Verified',
      status: 'completed',
      timestamp: DEFAULT_TIMESTAMPS[2],
    },
    { id: 4, label: 'Gentle SMS Dispatched', status: 'completed', timestamp: DEFAULT_TIMESTAMPS[3] },
  ]);

  // Webcam state
  const [webcamStatus, setWebcamStatus] = useState<'idle' | 'active' | 'error'>('idle');
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [webcamGateState, setWebcamGateState] = useState<'waiting' | 'gateA'>('waiting');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const webcamGateATimeRef = useRef<number | null>(null);
  const webcamCooldownRef = useRef<number>(0);

  const timersRef = useRef<number[]>([]);
  const detectionsRef = useRef<DetectionRecord[]>(detections);
  detectionsRef.current = detections;

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const activeZone = useMemo(
    () => DEPLOYMENT_ZONES.find((z) => z.name === selectedZoneName) ?? DEPLOYMENT_ZONES[0],
    [selectedZoneName]
  );

  const activePreset = useMemo(
    () => VEHICLE_PRESETS.find((v) => v.plate === selectedPresetPlate) ?? VEHICLE_PRESETS[0],
    [selectedPresetPlate]
  );

  const normalizedPlate = useMemo(() => {
    const trimmed = customPlate.trim().toUpperCase();
    return trimmed.length > 0 ? trimmed : activePreset.plate;
  }, [customPlate, activePreset]);

  const activeContact = useMemo(() => {
    const matched = VEHICLE_PRESETS.find(
      (v) => v.plate.replace(/\s+/g, '') === normalizedPlate.replace(/\s+/g, '')
    );
    return matched ? matched.contact : activePreset.contact;
  }, [normalizedPlate, activePreset]);

  const activeFullContact = useMemo(() => {
    const matched = VEHICLE_PRESETS.find(
      (v) => v.plate.replace(/\s+/g, '') === normalizedPlate.replace(/\s+/g, '')
    );
    return matched ? matched.fullContact : activePreset.fullContact;
  }, [normalizedPlate, activePreset]);

  const activeVehicleClass = useMemo(() => {
    const matched = VEHICLE_PRESETS.find(
      (v) => v.plate.replace(/\s+/g, '') === normalizedPlate.replace(/\s+/g, '')
    );
    return matched ? `LMV · ${matched.vehicleClass}` : 'LMV · Registered Private';
  }, [normalizedPlate]);

  const plateViolationCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of detections) {
      const key = d.plate.replace(/\s+/g, '').toUpperCase();
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }, [detections]);

  const currentMonthlyCount = useMemo(() => {
    const key = normalizedPlate.replace(/\s+/g, '').toUpperCase();
    return plateViolationCounts[key] ?? 0;
  }, [plateViolationCounts, normalizedPlate]);

  const nextPolicyTier = useMemo(
    () => getTierFromViolationCount(currentMonthlyCount),
    [currentMonthlyCount]
  );

  const formatTimestampWithMs = (date: Date, offsetMs: number): string => {
    const d = new Date(date.getTime() + offsetMs);
    const base = d.toTimeString().slice(0, 8);
    const ms = String(d.getMilliseconds()).padStart(3, '0');
    return `${base}.${ms}`;
  };

  const processGateCrossing = useCallback(
    (payload: {
      plate: string;
      vehicleClass: string;
      contact: string;
      fullContact: string;
      speed: number;
      zoneName: string;
      zoneLimit: number;
      zoneBaseFine: number;
      cameraId: string;
      itmsNode: string;
      corridor: string;
    }) => {
      const now = new Date();
      const hhmm = now.toTimeString().slice(0, 5);
      const isViolation = payload.speed > payload.zoneLimit;

      setLastDetected({
        speed: payload.speed,
        limit: payload.zoneLimit,
        plate: payload.plate,
        isViolation,
      });

      if (!isViolation) {
        setSessionStats((prev) => ({
          ...prev,
          vehiclesTracked: prev.vehiclesTracked + 1,
        }));
        setSafeConfirmation('Vehicle within safe limit. No alert triggered.');
        setPipelineSummary(`Compliant (${payload.speed} km/h) · No Alert Needed`);
        setPipelineSummaryTone('safe');
        setTelemetryLog(
          `[${payload.cameraId}] Plate=${payload.plate.replace(/\s+/g, '')} · Speed=${payload.speed}km/h <= ${payload.zoneLimit}km/h · Suppressed`
        );
        setSteps([
          {
            id: 1,
            label: 'Speed Camera Captured',
            status: 'completed',
            timestamp: formatTimestampWithMs(now, 0),
          },
          { id: 2, label: 'Vehicle Database (VAHAN) Lookup', status: 'idle', timestamp: 'Skipped' },
          { id: 3, label: 'Opt-In Family Consent Verified', status: 'idle', timestamp: 'Skipped' },
          { id: 4, label: 'Gentle SMS Dispatched', status: 'idle', timestamp: 'Suppressed' },
        ]);
        return;
      }

      // Compute current monthly violation count for this plate from latest detections ref
      const plateKey = payload.plate.replace(/\s+/g, '').toUpperCase();
      const existingCount = detectionsRef.current.filter(
        (d) => d.plate.replace(/\s+/g, '').toUpperCase() === plateKey
      ).length;
      const tierInfo = getTierFromViolationCount(existingCount);

      const fineLevied =
        tierInfo.tier === 1
          ? 0
          : tierInfo.tier === 2
            ? Math.round(payload.zoneBaseFine * 0.5)
            : payload.zoneBaseFine;
      const savedAmount = payload.zoneBaseFine - fineLevied;

      setSessionStats((prev) => ({
        vehiclesTracked: prev.vehiclesTracked + 1,
        violations: prev.violations + 1,
        concessionAlerts: prev.concessionAlerts + (tierInfo.tier <= 2 ? 1 : 0),
        fullFines: prev.fullFines + (tierInfo.tier === 3 ? 1 : 0),
        totalFinesLevied: prev.totalFinesLevied + fineLevied,
        savedViaConcession: prev.savedViaConcession + savedAmount,
      }));

      setSafeConfirmation(null);
      clearTimers();
      setIsPipelineRunning(true);
      setPipelineSummary(`Processing · ${payload.plate} (${payload.zoneName})`);
      setPipelineSummaryTone('running');
      setTelemetryLog(
        `[${payload.cameraId}] Optical Gate Δt clocked · Plate=${plateKey} · +${payload.speed - payload.zoneLimit}km/h over limit`
      );

      const t1 = formatTimestampWithMs(now, 102);
      const t2 = formatTimestampWithMs(now, 486);
      const t3 = formatTimestampWithMs(now, 894);
      const t4 = formatTimestampWithMs(now, 1580);

      setSteps([
        { id: 1, label: 'Speed Camera Captured', status: 'running', timestamp: '...' },
        { id: 2, label: 'Vehicle Database (VAHAN) Lookup', status: 'idle', timestamp: 'Queued' },
        { id: 3, label: 'Opt-In Family Consent Verified', status: 'idle', timestamp: 'Queued' },
        { id: 4, label: 'Gentle SMS Dispatched', status: 'idle', timestamp: 'Queued' },
      ]);

      const timer1 = window.setTimeout(() => {
        setSteps((prev) =>
          prev.map((s) =>
            s.id === 1
              ? { ...s, status: 'completed', timestamp: t1 }
              : s.id === 2
                ? { ...s, status: 'running', timestamp: '...' }
                : s
          )
        );
      }, 350);

      const timer2 = window.setTimeout(() => {
        setSteps((prev) =>
          prev.map((s) =>
            s.id === 2
              ? { ...s, status: 'completed', timestamp: t2 }
              : s.id === 3
                ? { ...s, status: 'running', timestamp: '...' }
                : s
          )
        );
      }, 760);

      const timer3 = window.setTimeout(() => {
        setSteps((prev) =>
          prev.map((s) =>
            s.id === 3
              ? { ...s, status: 'completed', timestamp: t3 }
              : s.id === 4
                ? { ...s, status: 'running', timestamp: '...' }
                : s
          )
        );
      }, 1180);

      const timer4 = window.setTimeout(() => {
        setSteps((prev) =>
          prev.map((s) => (s.id === 4 ? { ...s, status: 'completed', timestamp: t4 } : s))
        );

        setIsPipelineRunning(false);
        setSmsSentTime(hhmm);
        setSmsZone(payload.zoneName);
        setSmsPlate(payload.plate);
        setSmsRecipient(payload.contact);
        setPipelineSummary(`Dispatched · ${payload.plate} (${payload.zoneName})`);
        setPipelineSummaryTone('primary');
        setTelemetryLog(
          `[${payload.cameraId}] Plate=${plateKey} · VAHAN=282ms · SMS-GW=202 Accepted`
        );

        const dateStr = now.toISOString().slice(0, 10);
        const timeStr = now.toTimeString().slice(0, 8);
        const consentNum = Math.floor(10000 + Math.random() * 89999);
        const recordNum = timeStr.replace(/:/g, '');

        const newRecord: DetectionRecord = {
          id: `det-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          recordCode: `FAS-2026-${recordNum}`,
          timestamp: `${dateStr} ${timeStr}`,
          dateStr,
          timeStr,
          plate: payload.plate,
          vehicleClass: payload.vehicleClass,
          zone: payload.zoneName,
          zoneLimit: payload.zoneLimit,
          detectedSpeed: payload.speed,
          cameraId: payload.cameraId,
          itmsNode: payload.itmsNode,
          corridor: payload.corridor,
          contact: payload.contact,
          fullContact: payload.fullContact,
          consentToken: `VHN-OPT-${consentNum}`,
          tier: tierInfo.tier,
          tierKey: tierInfo.tierKey,
          status: 'Delivered',
          isNew: true,
          timeline: [
            { id: 't1', label: `1. Speed Camera Captured (${payload.cameraId})`, time: t1 },
            { id: 't2', label: '2. Vehicle Database (VAHAN) Lookup Completed', time: t2 },
            {
              id: 't3',
              label: `3. Opt-In Family Consent Verified (VHN-OPT-${consentNum})`,
              time: t3,
            },
            { id: 't4', label: '4. Gentle SMS Dispatched to Trusted Contact', time: t4 },
          ],
        };

        onRecordCreated(newRecord);
      }, 1600);

      timersRef.current = [timer1, timer2, timer3, timer4];
    },
    [onRecordCreated]
  );

  // Spawn a vehicle onto the optical simulation track
  const spawnVehicle = useCallback(
    (override?: {
      plate: string;
      vehicleClass: string;
      contact: string;
      fullContact: string;
      speed: number;
    }) => {
      const targetPlate = override ? override.plate : normalizedPlate;
      const targetClass = override ? override.vehicleClass : activeVehicleClass;
      const targetContact = override ? override.contact : activeContact;
      const targetFullContact = override ? override.fullContact : activeFullContact;
      const targetSpeed = override ? override.speed : testSpeed;

      const vehicle: TrackVehicle = {
        uid: `veh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        plate: targetPlate,
        vehicleClass: targetClass,
        contact: targetContact,
        fullContact: targetFullContact,
        speed: targetSpeed,
        xPercent: -10,
        lane: Math.random() > 0.5 ? 0 : 1,
        passedGateA: false,
        passedGateB: false,
        zoneName: activeZone.name,
        zoneLimit: activeZone.limit,
        zoneBaseFine: activeZone.baseFine,
        cameraId: activeZone.cameraId,
        itmsNode: activeZone.itmsNode,
        corridor: activeZone.corridor,
      };

      setTrackVehicles((prev) => [...prev.slice(-4), vehicle]);
    },
    [activeContact, activeFullContact, activeVehicleClass, activeZone, normalizedPlate, testSpeed]
  );

  // Trigger from Navbar "Run Simulation" button
  useEffect(() => {
    if (externalTriggerNonce > 0) {
      setMode('simulation');
      setIsMonitoring(true);
      spawnVehicle();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalTriggerNonce]);

  // Animation loop for vehicles on the optical track
  useEffect(() => {
    if (mode !== 'simulation' || trackVehicles.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      setTrackVehicles((prev) => {
        const next: TrackVehicle[] = [];
        for (const v of prev) {
          // Visual speed scaling: 60 km/h ~ 28% width/sec, 120 km/h ~ 50% width/sec
          const pctPerSec = 10 + (v.speed / 120) * 42;
          const updatedX = v.xPercent + pctPerSec * dt;

          let passedGateA = v.passedGateA;
          let passedGateB = v.passedGateB;

          if (!passedGateA && updatedX >= GATE_A_PERCENT) {
            passedGateA = true;
            setGateAFlash(true);
            window.setTimeout(() => setGateAFlash(false), 260);
          }

          if (!passedGateB && updatedX >= GATE_B_PERCENT) {
            passedGateB = true;
            setGateBFlash(true);
            window.setTimeout(() => setGateBFlash(false), 260);
            processGateCrossing({
              plate: v.plate,
              vehicleClass: v.vehicleClass,
              contact: v.contact,
              fullContact: v.fullContact,
              speed: v.speed,
              zoneName: v.zoneName,
              zoneLimit: v.zoneLimit,
              zoneBaseFine: v.zoneBaseFine,
              cameraId: v.cameraId,
              itmsNode: v.itmsNode,
              corridor: v.corridor,
            });
          }

          if (updatedX < 112) {
            next.push({ ...v, xPercent: updatedX, passedGateA, passedGateB });
          }
        }
        return next;
      });

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, trackVehicles.length, processGateCrossing]);

  // Webcam stream & optical motion gate detection
  const stopWebcam = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    prevFrameRef.current = null;
    webcamGateATimeRef.current = null;
    setWebcamGateState('waiting');
    setWebcamStatus('idle');
    setIsMonitoring(false);
  }, []);

  const startWebcam = useCallback(async () => {
    setWebcamError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setWebcamStatus('error');
      setWebcamError('Camera API is unavailable in this browser context.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 360 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setWebcamStatus('active');
      setIsMonitoring(true);
    } catch {
      setWebcamStatus('error');
      setWebcamError(
        'Camera permission was denied or no webcam device was detected. Switch to Simulation Mode to test virtual traffic.'
      );
      setIsMonitoring(false);
    }
  }, []);

  useEffect(() => {
    if (mode !== 'webcam') {
      stopWebcam();
    }
  }, [mode, stopWebcam]);

  useEffect(() => {
    if (mode !== 'webcam' || webcamStatus !== 'active' || !isMonitoring) return;

    let rafId = 0;

    const analyzeFrame = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState >= 2) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.drawImage(video, 0, 0, w, h);
          const frame = ctx.getImageData(0, 0, w, h).data;

          if (prevFrameRef.current) {
            const prev = prevFrameRef.current;
            const gateAX = Math.floor((GATE_A_PERCENT / 100) * w);
            const gateBX = Math.floor((GATE_B_PERCENT / 100) * w);

            const measureStripMotion = (centerX: number) => {
              let diffSum = 0;
              let samples = 0;
              for (let y = Math.floor(h * 0.2); y < Math.floor(h * 0.8); y += 4) {
                for (let x = Math.max(0, centerX - 6); x <= Math.min(w - 1, centerX + 6); x += 2) {
                  const idx = (y * w + x) * 4;
                  const delta =
                    Math.abs(frame[idx] - prev[idx]) +
                    Math.abs(frame[idx + 1] - prev[idx + 1]) +
                    Math.abs(frame[idx + 2] - prev[idx + 2]);
                  if (delta > 65) diffSum++;
                  samples++;
                }
              }
              return samples > 0 ? diffSum / samples : 0;
            };

            const nowMs = performance.now();
            const motionA = measureStripMotion(gateAX);
            const motionB = measureStripMotion(gateBX);

            if (motionA > 0.14 && nowMs - webcamCooldownRef.current > 1800) {
              webcamGateATimeRef.current = nowMs;
              setWebcamGateState('gateA');
              setGateAFlash(true);
              window.setTimeout(() => setGateAFlash(false), 260);
            }

            if (
              motionB > 0.14 &&
              webcamGateATimeRef.current !== null &&
              nowMs - webcamGateATimeRef.current > 120 &&
              nowMs - webcamGateATimeRef.current < 4500
            ) {
              const dtSec = (nowMs - webcamGateATimeRef.current) / 1000;
              const computedKmh = Math.min(
                120,
                Math.max(15, Math.round((GATE_DISTANCE_METERS / dtSec) * 3.6))
              );
              webcamGateATimeRef.current = null;
              webcamCooldownRef.current = nowMs;
              setWebcamGateState('waiting');
              setGateBFlash(true);
              window.setTimeout(() => setGateBFlash(false), 260);

              processGateCrossing({
                plate: normalizedPlate,
                vehicleClass: activeVehicleClass,
                contact: activeContact,
                fullContact: activeFullContact,
                speed: computedKmh,
                zoneName: activeZone.name,
                zoneLimit: activeZone.limit,
                zoneBaseFine: activeZone.baseFine,
                cameraId: activeZone.cameraId,
                itmsNode: activeZone.itmsNode,
                corridor: activeZone.corridor,
              });
            }
          }

          prevFrameRef.current = new Uint8ClampedArray(frame);
        }
      }
      rafId = window.requestAnimationFrame(analyzeFrame);
    };

    rafId = window.requestAnimationFrame(analyzeFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    mode,
    webcamStatus,
    isMonitoring,
    normalizedPlate,
    activeVehicleClass,
    activeContact,
    activeFullContact,
    activeZone,
    processGateCrossing,
  ]);

  const handleToggleMonitoring = () => {
    if (mode === 'webcam') {
      if (isMonitoring) {
        stopWebcam();
      } else {
        void startWebcam();
      }
      return;
    }

    setIsMonitoring((prev) => !prev);
  };

  const handleResetSession = () => {
    setSessionStats({
      vehiclesTracked: 0,
      violations: 0,
      concessionAlerts: 0,
      fullFines: 0,
      totalFinesLevied: 0,
      savedViaConcession: 0,
    });
    setLastDetected(null);
    setSafeConfirmation(null);
    setTrackVehicles([]);
  };

  const overLimitBy = testSpeed - activeZone.limit;
  const isOverLimit = overLimitBy > 0;

  const tierPillStyle =
    nextPolicyTier.tier === 1
      ? 'bg-safe-container dark:bg-dark-safe-container text-on-safe-container dark:text-dark-on-safe-container'
      : nextPolicyTier.tier === 2
        ? 'bg-caution-container dark:bg-dark-caution-container text-on-caution-container dark:text-dark-on-caution-container'
        : 'bg-alert-container dark:bg-dark-alert-container text-on-alert-container dark:text-dark-on-alert-container';

  const statusLabel =
    mode === 'webcam'
      ? webcamStatus === 'active'
        ? webcamGateState === 'gateA'
          ? 'GATE A TRIGGERED'
          : 'MONITORING CAMERA'
        : 'CAMERA STANDBY'
      : isMonitoring
        ? 'MONITORING ROAD'
        : 'VIRTUAL STANDBY';

  return (
    <section
      id="simulator"
      className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-16 border-b border-outline-variant dark:border-dark-outline-variant"
    >
      {/* Section Header + Mode Segmented Control */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface dark:text-dark-on-surface text-balance">
            Interactive Roadside Monitor
          </h2>
          <p className="font-body text-body-md text-on-surface-variant dark:text-dark-on-surface-variant">
            Dual-mode optical detector: tracks real camera motion or tests simulated vehicles with
            the monthly 2-violation concession engine.
          </p>
        </div>

        {/* Simulation Mode / Webcam Mode Segmented Control */}
        <div
          role="group"
          aria-label="Detector Mode"
          className="inline-flex items-center p-1 rounded bg-surface-subtle dark:bg-dark-surface-subtle border border-outline-variant dark:border-dark-outline-variant self-start md:self-auto shrink-0"
        >
          <button
            type="button"
            onClick={() => setMode('simulation')}
            className={`px-3.5 py-1.5 rounded-sm font-label text-label-sm transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'simulation'
                ? 'bg-primary dark:bg-dark-primary text-on-primary dark:text-dark-on-primary shadow-sm'
                : 'text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            Simulation Mode
          </button>
          <button
            type="button"
            onClick={() => setMode('webcam')}
            className={`px-3.5 py-1.5 rounded-sm font-label text-label-sm transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'webcam'
                ? 'bg-primary dark:bg-dark-primary text-on-primary dark:text-dark-on-primary shadow-sm'
                : 'text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            Webcam Mode
          </button>
        </div>
      </div>

      {/* Main 12-Column Roadside Monitor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start mb-gutter-lg">
        {/* LEFT COLUMN (8 cols): Optical Track Viewport + Simulation Test Dispatcher */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Optical Track Card */}
          <div className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            {/* Optical Track Viewport */}
            <div className="relative h-[280px] sm:h-[320px] rounded border border-outline dark:border-dark-outline bg-[#0F172A] overflow-hidden select-none">
              {/* Hidden video + active canvas for Webcam Mode */}
              <video ref={videoRef} playsInline muted className="hidden" />
              {mode === 'webcam' && (
                <canvas
                  ref={canvasRef}
                  width={640}
                  height={360}
                  className="absolute inset-0 w-full h-full object-cover opacity-85"
                />
              )}

              {/* Calibration Corner Brackets */}
              <span
                aria-hidden="true"
                className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-caution/75 pointer-events-none"
              />
              <span
                aria-hidden="true"
                className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-caution/75 pointer-events-none"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-caution/75 pointer-events-none"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-caution/75 pointer-events-none"
              />

              {/* Top-left Track Mode Tag */}
              <div className="absolute top-4 left-5 z-10 inline-flex items-center gap-2 bg-[#111827]/90 border border-[#334155] px-2.5 py-1 rounded-sm">
                <Video className="w-3.5 h-3.5 text-[#34D399]" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-mono text-mono-sm text-[#F8FAFC] uppercase tracking-wider">
                  {mode === 'simulation' ? 'Virtual Track' : 'Live Webcam Feed'}
                </span>
              </div>

              {/* Road Lane Lines (Simulation Mode) */}
              {mode === 'simulation' && (
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute left-0 right-0 top-[28%] border-t border-dashed border-[#475569]/60" />
                  <div className="absolute left-0 right-0 top-[50%] border-t border-[#475569]/80" />
                  <div className="absolute left-0 right-0 top-[72%] border-t-2 border-dashed border-[#64748B]/70" />
                </div>
              )}

              {/* Optical Gate A (Amber) */}
              <div
                style={{ left: `${GATE_A_PERCENT}%` }}
                className={`absolute top-0 bottom-0 z-10 w-0.5 transition-all duration-150 pointer-events-none ${
                  gateAFlash ? 'bg-[#FBBF24] w-1' : 'bg-[#D97706]'
                }`}
              >
                <span className="absolute top-3 left-2 font-mono text-mono-sm text-[#FBBF24] bg-[#0F172A]/85 px-1.5 py-0.5 rounded-sm whitespace-nowrap">
                  Gate A
                </span>
              </div>

              {/* Optical Gate B (Emerald) */}
              <div
                style={{ left: `${GATE_B_PERCENT}%` }}
                className={`absolute top-0 bottom-0 z-10 w-0.5 transition-all duration-150 pointer-events-none ${
                  gateBFlash ? 'bg-[#34D399] w-1' : 'bg-[#059669]'
                }`}
              >
                <span className="absolute top-3 left-2 font-mono text-mono-sm text-[#34D399] bg-[#0F172A]/85 px-1.5 py-0.5 rounded-sm whitespace-nowrap">
                  Gate B
                </span>
              </div>

              {/* Moving Vehicles on Simulation Track */}
              {mode === 'simulation' &&
                trackVehicles.map((v) => {
                  const isFast = v.speed > v.zoneLimit;
                  const topClass = v.lane === 0 ? 'top-[33%]' : 'top-[56%]';
                  return (
                    <div
                      key={v.uid}
                      style={{ left: `${v.xPercent}%` }}
                      className={`absolute ${topClass} -translate-x-1/2 z-20 pointer-events-none`}
                    >
                      <div
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded border shadow-sm ${
                          isFast
                            ? 'bg-[#1E293B] border-[#F87171] text-[#F8FAFC]'
                            : 'bg-[#1E293B] border-[#34D399] text-[#F8FAFC]'
                        }`}
                      >
                        <div className="flex flex-col leading-none gap-0.5">
                          <span className="font-mono text-[11px] font-semibold tracking-tight tabular-nums whitespace-nowrap">
                            {v.plate}
                          </span>
                          <span
                            className={`font-mono text-[10px] tabular-nums whitespace-nowrap ${
                              isFast ? 'text-[#FCA5A5]' : 'text-[#6EE7B7]'
                            }`}
                          >
                            {v.speed} km/h
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-4 rounded-sm ${
                            isFast ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}

              {/* Empty / Standby prompt inside Virtual Track */}
              {mode === 'simulation' && trackVehicles.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4">
                  <div className="bg-[#111827]/85 border border-[#334155] rounded px-4 py-2 text-center">
                    <p className="font-mono text-mono-sm text-[#CBD5E1]">
                      Click &ldquo;Dispatch Vehicle&rdquo; below to send your test vehicle at{' '}
                      {testSpeed} km/h through Gate A &amp; Gate B
                    </p>
                  </div>
                </div>
              )}

              {/* Webcam Mode Standby / Permission Overlay */}
              {mode === 'webcam' && webcamStatus !== 'active' && (
                <div className="absolute inset-0 z-20 bg-[#0F172A]/90 flex flex-col items-center justify-center gap-gutter-sm px-6 text-center">
                  <Camera
                    className="w-7 h-7 text-[#94A3B8]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <p className="font-body text-body-md text-[#F8FAFC] max-w-md">
                    {webcamError ??
                      'Enable camera access to detect real object motion crossing Gate A and Gate B.'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-1">
                    <button
                      type="button"
                      onClick={() => void startWebcam()}
                      className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-on-primary-container transition-colors cursor-pointer"
                    >
                      Enable Camera Feed
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('simulation')}
                      className="px-4 py-2 rounded border border-[#475569] text-[#E2E8F0] font-label text-label-sm hover:bg-[#1E293B] transition-colors cursor-pointer"
                    >
                      Use Simulation Mode
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Control Bar under Track */}
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <button
                type="button"
                onClick={handleToggleMonitoring}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded border font-label text-label-lg transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                  isMonitoring
                    ? 'border-alert/50 dark:border-dark-alert/50 bg-alert-container/60 dark:bg-dark-alert-container/50 text-on-alert-container dark:text-dark-on-alert-container hover:bg-alert-container dark:hover:bg-dark-alert-container'
                    : 'border-primary dark:border-dark-primary bg-primary dark:bg-dark-primary text-on-primary dark:text-dark-on-primary hover:bg-on-primary-container dark:hover:bg-dark-on-primary-container'
                }`}
              >
                {isMonitoring ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" strokeWidth={1.75} aria-hidden="true" />
                    <span>Stop Monitoring</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" strokeWidth={1.75} aria-hidden="true" />
                    <span>Start Monitoring</span>
                  </>
                )}
              </button>

              <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Distance: <strong className="text-caution dark:text-dark-caution">10m</strong> ·
                Limit:{' '}
                <strong className="text-safe dark:text-dark-safe">{activeZone.limit} km/h</strong>
              </span>
            </div>
          </div>

          {/* Simulation Test Dispatcher Card */}
          <div className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <Camera
                  className="w-4 h-4 text-primary dark:text-dark-primary"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="font-title text-title-md text-on-surface dark:text-dark-on-surface">
                  Simulation Test Dispatcher
                </h3>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant">
                Test 1st Non-Penal vs 2nd 50% Concession vs 3rd+ Full Fine
              </span>
            </div>

            {/* Test Speed Slider */}
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-lg text-on-surface dark:text-dark-on-surface">
                  Vehicle Test Speed
                </span>
                <span
                  className={`font-mono text-mono-md font-semibold tabular-nums ${
                    isOverLimit
                      ? 'text-alert dark:text-dark-alert'
                      : 'text-safe dark:text-dark-safe'
                  }`}
                >
                  {testSpeed} km/h ({isOverLimit ? `+${overLimitBy} over` : 'Within Limit'})
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={140}
                value={testSpeed}
                onChange={(e) => {
                  setTestSpeed(Number(e.target.value));
                  setSafeConfirmation(null);
                }}
                aria-label="Vehicle test speed in kilometers per hour"
                className="w-full cursor-pointer"
              />
              <div className="flex justify-between font-mono text-mono-sm text-on-surface-muted dark:text-dark-on-surface-variant tabular-nums">
                <span>10 km/h</span>
                <span className="text-safe dark:text-dark-safe">Limit: {activeZone.limit} km/h</span>
                <span>140 km/h</span>
              </div>
            </div>

            {/* Vehicle Selector + Deployment Zone + Custom Plate */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface dark:text-dark-on-surface">
                    Vehicle to Dispatch
                  </span>
                  <select
                    value={selectedPresetPlate}
                    onChange={(e) => {
                      setSelectedPresetPlate(e.target.value);
                      setCustomPlate(e.target.value);
                      setSafeConfirmation(null);
                    }}
                    className="w-full rounded border border-outline dark:border-dark-outline bg-surface dark:bg-dark-surface px-3 py-2 font-mono text-mono-sm text-on-surface dark:text-dark-on-surface focus:border-primary dark:focus:border-dark-primary focus:outline-none tabular-nums"
                  >
                    {VEHICLE_PRESETS.map((preset) => {
                      const count =
                        plateViolationCounts[preset.plate.replace(/\s+/g, '').toUpperCase()] ?? 0;
                      return (
                        <option key={preset.plate} value={preset.plate}>
                          {preset.plate} — {preset.vehicleClass} ({count}{' '}
                          {count === 1 ? 'alert' : 'alerts'} this month)
                        </option>
                      );
                    })}
                  </select>
                </label>

                <input
                  type="text"
                  value={customPlate}
                  onChange={(e) => {
                    setCustomPlate(e.target.value);
                    setSafeConfirmation(null);
                  }}
                  placeholder="Or type custom plate (e.g. GJ 01 XY 9001)"
                  aria-label="Custom vehicle registration plate"
                  className="w-full rounded border border-outline-variant dark:border-dark-outline bg-surface dark:bg-dark-surface px-3 py-2 font-mono text-mono-sm text-on-surface dark:text-dark-on-surface placeholder:text-on-surface-muted focus:border-primary dark:focus:border-dark-primary focus:outline-none uppercase tabular-nums"
                />
              </div>

              {/* Deployment Zone Radio Selector */}
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface dark:text-dark-on-surface">
                  Deployment Zone
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5" role="radiogroup">
                  {DEPLOYMENT_ZONES.map((zone) => {
                    const isChecked = selectedZoneName === zone.name;
                    return (
                      <label
                        key={zone.name}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded border cursor-pointer transition-colors duration-state-change ${
                          isChecked
                            ? 'border-primary dark:border-dark-primary bg-primary-container/40 dark:bg-dark-primary-container/40'
                            : 'border-outline-variant dark:border-dark-outline-variant bg-surface dark:bg-dark-surface hover:bg-surface-subtle dark:hover:bg-dark-surface-subtle'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <input
                            type="radio"
                            name="deployment-zone"
                            value={zone.name}
                            checked={isChecked}
                            onChange={() => {
                              setSelectedZoneName(zone.name);
                              setSafeConfirmation(null);
                            }}
                            className="text-primary dark:text-dark-primary focus:ring-primary dark:focus:ring-dark-primary shrink-0"
                          />
                          <span className="font-body text-body-sm text-on-surface dark:text-dark-on-surface truncate">
                            {zone.name}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                          {zone.limit}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Monthly Status Summary + Dispatch Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pt-2 border-t border-outline-variant dark:border-dark-outline-variant">
              <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="font-mono tabular-nums">Contact: {activeContact}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Monthly Count: <strong className="text-on-surface dark:text-dark-on-surface">{currentMonthlyCount}</strong>
                </span>
                <span className={`font-label text-label-sm px-2 py-0.5 rounded-sm ${tierPillStyle}`}>
                  Next: {nextPolicyTier.tierKey}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (mode === 'webcam') setMode('simulation');
                  setIsMonitoring(true);
                  spawnVehicle();
                }}
                className="inline-flex items-center justify-center gap-gutter-sm bg-primary dark:bg-dark-primary text-on-primary dark:text-dark-on-primary px-5 py-2.5 rounded border border-primary dark:border-dark-primary hover:bg-on-primary-container dark:hover:bg-dark-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:focus-visible:outline-dark-primary transition-colors duration-state-change ease-state-change cursor-pointer font-label text-label-lg whitespace-nowrap shrink-0"
              >
                <Camera className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Dispatch Vehicle</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (4 cols): Last Detected Speed, 2x2 Session Metrics & Fine Impact */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-md">
          {/* Last Detected Speed Card */}
          <div className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col items-center text-center gap-gutter-md">
            <span className="font-mono text-label-sm uppercase tracking-wider px-3 py-1 rounded bg-surface-subtle dark:bg-dark-surface-subtle text-on-surface-variant dark:text-dark-on-surface-variant border border-outline-variant dark:border-dark-outline-variant">
              {statusLabel}
            </span>

            <div className="flex flex-col items-center gap-1 py-2">
              <span
                className={`font-mono text-4xl font-bold tracking-tight tabular-nums ${
                  !lastDetected
                    ? 'text-on-surface-muted dark:text-dark-on-surface-variant'
                    : lastDetected.isViolation
                      ? 'text-alert dark:text-dark-alert'
                      : 'text-safe dark:text-dark-safe'
                }`}
              >
                {lastDetected ? lastDetected.speed : '--'}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                KM/H · LAST DETECTED
              </span>
              {lastDetected && (
                <span className="font-mono text-mono-sm text-on-surface-muted dark:text-dark-on-surface-variant tabular-nums">
                  {lastDetected.plate}
                </span>
              )}
            </div>

            <div className="w-full pt-gutter-sm border-t border-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface-variant dark:text-dark-on-surface-variant">
                Speed Limit:
              </span>
              <span className="font-mono text-mono-md font-semibold text-on-surface dark:text-dark-on-surface tabular-nums">
                {activeZone.limit} km/h
              </span>
            </div>

            {safeConfirmation && (
              <div
                role="status"
                className="w-full bg-safe-container dark:bg-dark-safe-container border border-safe/30 dark:border-dark-safe/40 rounded px-3 py-2 flex items-center gap-2 text-left text-on-safe-container dark:text-dark-on-safe-container"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-body text-body-sm font-medium">{safeConfirmation}</span>
              </div>
            )}
          </div>

          {/* 2x2 Session Telemetry Grid */}
          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
              <span className="font-mono text-2xl font-bold text-on-surface dark:text-dark-on-surface tabular-nums">
                {sessionStats.vehiclesTracked}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Vehicles Tracked
              </span>
            </div>

            <div className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
              <span className="font-mono text-2xl font-bold text-alert dark:text-dark-alert tabular-nums">
                {sessionStats.violations}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Violations
              </span>
            </div>

            <div className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
              <span className="font-mono text-2xl font-bold text-caution dark:text-dark-caution tabular-nums">
                {sessionStats.concessionAlerts}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Concession Alerts
              </span>
            </div>

            <div className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
              <span className="font-mono text-2xl font-bold text-alert dark:text-dark-alert tabular-nums">
                {sessionStats.fullFines}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                100% Full Fines
              </span>
            </div>
          </div>

          {/* Financial Impact Card */}
          <div className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md shadow-sm flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-xl font-bold text-on-surface dark:text-dark-on-surface tabular-nums">
                ₹{sessionStats.totalFinesLevied.toLocaleString('en-IN')}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Total Fines Levied
              </span>
            </div>

            <div className="flex flex-col items-end text-right gap-0.5">
              <span className="font-mono text-xl font-bold text-safe dark:text-dark-safe tabular-nums">
                ₹{sessionStats.savedViaConcession.toLocaleString('en-IN')}
              </span>
              <span className="font-label text-label-sm text-safe dark:text-dark-safe uppercase">
                Saved via Concession
              </span>
            </div>
          </div>

          {/* Fine Calculator + Reset Session Row */}
          <div className="flex items-center justify-between gap-gutter-sm px-1">
            <button
              type="button"
              onClick={() => setShowCalculator((prev) => !prev)}
              className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{showCalculator ? 'Hide Fine Calculator' : 'Fine Calculator'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetSession}
              className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface dark:hover:text-dark-on-surface cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Reset Session</span>
            </button>
          </div>

          {showCalculator && (
            <div className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between font-label text-label-sm text-on-surface dark:text-dark-on-surface">
                <span>{activeZone.name} Challan Schedule</span>
                <span className="font-mono tabular-nums">
                  Base: ₹{activeZone.baseFine.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-on-surface-variant dark:text-dark-on-surface-variant font-mono tabular-nums">
                <span>1st Monthly Alert:</span>
                <span className="text-safe dark:text-dark-safe">
                  ₹0 (₹{activeZone.baseFine.toLocaleString('en-IN')} saved)
                </span>
              </div>
              <div className="flex justify-between text-on-surface-variant dark:text-dark-on-surface-variant font-mono tabular-nums">
                <span>2nd Monthly Alert (50%):</span>
                <span className="text-caution dark:text-dark-caution">
                  ₹{Math.round(activeZone.baseFine * 0.5).toLocaleString('en-IN')} (₹
                  {Math.round(activeZone.baseFine * 0.5).toLocaleString('en-IN')} saved)
                </span>
              </div>
              <div className="flex justify-between text-on-surface-variant dark:text-dark-on-surface-variant font-mono tabular-nums">
                <span>3rd+ Violation (100%):</span>
                <span className="text-alert dark:text-dark-alert">
                  ₹{activeZone.baseFine.toLocaleString('en-IN')} (Standard)
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Connected Lower Strip: 4-Stage Automated Dispatch Pipeline + Dynamic Family SMS Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Automated Dispatch Pipeline (7 cols) */}
        <article className="lg:col-span-7 bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h3 className="font-title text-title-md text-on-surface dark:text-dark-on-surface">
              Automated Dispatch Pipeline
            </h3>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                pipelineSummaryTone === 'safe'
                  ? 'text-safe dark:text-dark-safe'
                  : pipelineSummaryTone === 'running'
                    ? 'text-caution dark:text-dark-caution'
                    : 'text-primary dark:text-dark-primary'
              }`}
            >
              {pipelineSummary}
            </span>
          </div>

          <div
            className="flex flex-col md:flex-row lg:flex-col xl:flex-row items-stretch gap-1.5"
            role="list"
            aria-label="4-stage verification workflow"
          >
            {steps.map((step, index) => {
              const isDone = step.status === 'completed';
              const isActive = step.status === 'running';
              const nextStep = steps[index + 1];
              const isConnectorDone = isDone && nextStep?.status === 'completed';
              const isConnectorActive = isDone && nextStep?.status === 'running';

              return (
                <React.Fragment key={step.id}>
                  <div
                    role="listitem"
                    className={`flex-1 min-w-0 border rounded p-3 xl:px-2.5 flex flex-col justify-between gap-gutter-xs transition-colors duration-state-change ${
                      isDone
                        ? 'border-safe/30 dark:border-dark-safe/40 bg-safe-container/50 dark:bg-dark-safe-container/40'
                        : isActive
                          ? 'border-primary/40 dark:border-dark-primary/50 bg-primary-container/50 dark:bg-dark-primary-container/40'
                          : 'border-outline-variant dark:border-dark-outline-variant bg-surface dark:bg-dark-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`font-mono text-mono-sm tabular-nums ${
                          isDone
                            ? 'text-on-safe-container dark:text-dark-on-safe-container'
                            : isActive
                              ? 'text-primary dark:text-dark-primary'
                              : 'text-on-surface-muted dark:text-dark-on-surface-variant'
                        }`}
                      >
                        0{step.id}
                      </span>
                      {isDone ? (
                        <CheckCircle2
                          className="w-4 h-4 text-safe dark:text-dark-safe shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : isActive ? (
                        <Loader2
                          className="w-4 h-4 text-primary dark:text-dark-primary animate-spin shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : (
                        <Clock
                          className="w-4 h-4 text-on-surface-muted dark:text-dark-on-surface-variant shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <span className="font-label text-label-lg text-on-surface dark:text-dark-on-surface leading-snug">
                      {step.label}
                    </span>
                    <span className="font-mono text-[11px] text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                      {step.timestamp}
                    </span>
                  </div>

                  {nextStep && (
                    <div
                      aria-hidden="true"
                      className={`flex items-center justify-center shrink-0 py-0.5 md:py-0 lg:py-0.5 xl:py-0 transition-colors duration-state-change ${
                        isConnectorDone
                          ? 'text-safe dark:text-dark-safe'
                          : isConnectorActive
                            ? 'text-primary dark:text-dark-primary animate-pulse'
                            : 'text-outline dark:text-dark-outline'
                      }`}
                    >
                      <ArrowRight
                        className="hidden md:block lg:hidden xl:block w-4 h-4"
                        strokeWidth={2}
                      />
                      <ArrowDown
                        className="block md:hidden lg:block xl:hidden w-4 h-4"
                        strokeWidth={2}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="bg-surface dark:bg-dark-surface border border-outline-variant dark:border-dark-outline-variant rounded px-3 py-2 flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums break-all">
              {telemetryLog}
            </span>
            <span
              className={`font-label text-label-sm px-2 py-0.5 rounded-sm shrink-0 ${tierPillStyle}`}
            >
              {nextPolicyTier.tierKey}
            </span>
          </div>
        </article>

        {/* Family Member SMS Preview (5 cols) */}
        <article className="lg:col-span-5 bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h3 className="font-title text-title-md text-on-surface dark:text-dark-on-surface">
              Family Member SMS Preview
            </h3>
            <span className="font-mono text-mono-sm text-on-surface-muted dark:text-dark-on-surface-variant">
              Compassionate Care Protocol
            </span>
          </div>

          <div className="bg-surface dark:bg-dark-surface border border-outline dark:border-dark-outline rounded-md p-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm mb-gutter-sm border-b border-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <MessageSquare
                  className="w-4 h-4 text-primary dark:text-dark-primary"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="font-label text-label-lg text-on-surface dark:text-dark-on-surface">
                  IN-FAS-SAFETY
                </span>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-muted dark:text-dark-on-surface-variant tabular-nums">
                Today, {smsSentTime}
              </span>
            </div>
            {(() => {
              const smsParts = buildSmsParts(smsSentTime, smsZone);
              return (
                <p className="font-body text-body-sm text-on-surface dark:text-dark-on-surface text-pretty leading-relaxed">
                  {smsParts.prefix}
                  <mark className="bg-caution-container dark:bg-dark-caution-container text-on-caution-container dark:text-dark-on-caution-container font-semibold px-1 py-0.5 rounded-sm box-decoration-clone">
                    {smsParts.highlight}
                  </mark>
                  {smsParts.suffix}
                </p>
              );
            })()}
            <div className="mt-gutter-sm pt-gutter-sm border-t border-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Vehicle: {smsPlate}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Recipient: {smsRecipient}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant dark:text-dark-on-surface-variant">
            <span>No exact speed disclosed</span>
            <span aria-hidden="true">·</span>
            <span>No shaming language</span>
            <span aria-hidden="true">·</span>
            <span>Single consented contact only</span>
          </div>
        </article>
      </div>
    </section>
  );
};
