"use client";

import { motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { hudEase } from "@/lib/motion";

type UiPhase = "idle" | "initializing" | "scanning" | "detected";

type Props = {
  /** When true, disables starting a new scan session (e.g. analysis in flight). */
  locked: boolean;
  /** Fires when a camera session becomes active or inactive. */
  onSessionChange?: (active: boolean) => void;
  /** Called after camera is stopped and a barcode string is read. */
  onDecoded: (barcode: string) => void | Promise<void>;
};

function mapScannerFailure(err: unknown): string {
  if (err instanceof DOMException) {
    if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
      return "Camera access was denied. Allow camera permission for this site, then try again.";
    }
    if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
      return "No camera was found on this device.";
    }
    if (err.name === "NotReadableError" || err.name === "TrackStartError") {
      return "The camera is in use or unavailable. Close other apps using the camera and retry.";
    }
  }
  if (typeof err === "object" && err && "message" in err) {
    const m = String((err as { message?: string }).message ?? "");
    if (/not.*allowed/i.test(m)) {
      return "Camera access was denied. Update browser permissions and try again.";
    }
    if (m.length > 0 && m.length < 200) return m;
  }
  return "The barcode scanner could not start. Try a different browser or device.";
}

function pickCameraId(
  devices: Array<{ id: string; label: string }>,
): string | null {
  if (!devices.length) return null;
  const back = devices.find((d) =>
    /back|rear|environment|wide|tele/i.test(d.label),
  );
  return back?.id ?? devices[devices.length - 1]?.id ?? devices[0]?.id ?? null;
}

export function BarcodeScannerHud({
  locked,
  onSessionChange,
  onDecoded,
}: Props) {
  const [regionId] = useState(
    () => `h5qr-${Math.random().toString(36).slice(2, 11)}`,
  );
  const [sessionActive, setSessionActive] = useState(false);
  const [uiPhase, setUiPhase] = useState<UiPhase>("idle");
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const engineRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const handledRef = useRef(false);

  const stopEngine = useCallback(async () => {
    const engine = engineRef.current;
    engineRef.current = null;
    if (!engine) return;
    try {
      if (engine.isScanning) {
        await engine.stop();
      }
    } catch {
      /* ignore */
    }
    try {
      engine.clear();
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    onSessionChange?.(sessionActive);
  }, [sessionActive, onSessionChange]);

  useEffect(() => {
    return () => {
      void stopEngine();
    };
  }, [stopEngine]);

  useEffect(() => {
    if (!sessionActive) {
      setTorchSupported(false);
      setTorchOn(false);
    }
  }, [sessionActive]);

  useLayoutEffect(() => {
    if (!sessionActive) return;

    let cancelled = false;

    async function begin() {
      setScannerError(null);
      setUiPhase("initializing");
      handledRef.current = false;

      try {
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import(
          "html5-qrcode"
        );

        const formatsToSupport = [
          Html5QrcodeSupportedFormats.QR_CODE,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.ITF,
          Html5QrcodeSupportedFormats.CODABAR,
          Html5QrcodeSupportedFormats.DATA_MATRIX,
        ];

        const engine = new Html5Qrcode(regionId, {
          verbose: false,
          formatsToSupport,
          useBarCodeDetectorIfSupported: true,
        });
        engineRef.current = engine;

        const devices = await Html5Qrcode.getCameras();
        if (cancelled) {
          await stopEngine();
          return;
        }

        const cameraId = pickCameraId(devices);
        if (!cameraId) {
          try {
            engine.clear();
          } catch {
            /* ignore */
          }
          engineRef.current = null;
          setScannerError(
            "No camera was detected. Connect a camera or use manual entry.",
          );
          setUiPhase("idle");
          setSessionActive(false);
          return;
        }

        const qrbox = (vw: number, vh: number) => {
          const edge = Math.min(vw, vh);
          const size = Math.max(160, Math.floor(edge * 0.78));
          return { width: size, height: size };
        };

        const onSuccess = async (decodedText: string) => {
          if (cancelled || handledRef.current) return;
          handledRef.current = true;
          setUiPhase("detected");
          await stopEngine();
          if (cancelled) return;
          await new Promise((r) => setTimeout(r, 160));
          if (cancelled) return;
          setSessionActive(false);
          setUiPhase("idle");
          await Promise.resolve(onDecoded(decodedText));
        };

        const onScanError = () => {
          /* per-frame: silent */
        };

        await engine.start(
          cameraId,
          {
            fps: 18,
            qrbox,
            aspectRatio: 1.777,
          },
          onSuccess,
          onScanError,
        );

        if (cancelled) {
          await stopEngine();
          return;
        }
        setUiPhase("scanning");
        try {
          const caps = engine.getRunningTrackCameraCapabilities();
          setTorchSupported(caps.torchFeature().isSupported());
          setTorchOn(!!caps.torchFeature().value());
        } catch {
          setTorchSupported(false);
          setTorchOn(false);
        }
      } catch (e) {
        if (cancelled) return;
        setScannerError(mapScannerFailure(e));
        setUiPhase("idle");
        setSessionActive(false);
        await stopEngine();
      }
    }

    void begin();

    return () => {
      cancelled = true;
      void stopEngine();
    };
  }, [sessionActive, regionId, onDecoded, stopEngine]);

  const statusText =
    uiPhase === "initializing"
      ? "Initializing scanner..."
      : uiPhase === "scanning"
        ? "Scanning environmental tag..."
        : uiPhase === "detected"
          ? "Item detected"
          : "Camera idle — start when ready";

  const frameActive =
    sessionActive && (uiPhase === "initializing" || uiPhase === "scanning");

  async function toggleTorch() {
    const engine = engineRef.current;
    if (!engine?.isScanning) return;
    try {
      const caps = engine.getRunningTrackCameraCapabilities();
      const tf = caps.torchFeature();
      if (!tf.isSupported()) return;
      await tf.apply(!torchOn);
      setTorchOn(!!tf.value());
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.03] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl md:p-6">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px opacity-50"
        style={{
          background:
            "radial-gradient(520px circle at 50% 0%, rgba(60,240,197,0.12), transparent 55%)",
        }}
      />

      <div className="relative z-10 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.26em] text-muted">
              Optical lane
            </p>
            <p className="mt-1 text-sm text-foreground">
              Live barcode capture (rear camera on phones, webcam on desktop)
            </p>
            <p className="mt-2 max-w-md text-xs text-muted">
              Fill the guide frame, hold steady, and avoid glare on glossy tags. Use
              torch in low light when your device supports it.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!sessionActive ? (
              <motion.button
                type="button"
                disabled={locked}
                onClick={() => {
                  setScannerError(null);
                  setSessionActive(true);
                }}
                className="rounded-lg border border-accent/30 bg-accent/[0.08] px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-foreground transition-colors hover:border-accent/45 hover:bg-accent/[0.12] disabled:cursor-not-allowed disabled:opacity-40"
                whileHover={locked ? undefined : { y: -1 }}
                whileTap={locked ? undefined : { scale: 0.98 }}
              >
                Start barcode scan
              </motion.button>
            ) : (
              <>
                {torchSupported ? (
                  <motion.button
                    type="button"
                    onClick={() => void toggleTorch()}
                    className={`rounded-lg border px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] transition-colors ${
                      torchOn
                        ? "border-amber-400/40 bg-amber-500/15 text-amber-100"
                        : "border-white/[0.14] bg-white/[0.05] text-muted hover:border-accent/35 hover:text-foreground"
                    }`}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {torchOn ? "Torch off" : "Torch on"}
                  </motion.button>
                ) : null}
                <motion.button
                  type="button"
                  onClick={() => {
                    setSessionActive(false);
                    setUiPhase("idle");
                    void stopEngine();
                  }}
                  className="rounded-sm border border-white/[0.16] bg-white/[0.05] px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted transition-colors hover:border-red-400/35 hover:text-foreground"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Stop camera
                </motion.button>
              </>
            )}
          </div>
        </div>

        {scannerError ? (
          <div className="rounded-lg border border-amber-400/30 bg-amber-500/[0.07] px-4 py-3 text-sm text-amber-100">
            {scannerError}
          </div>
        ) : null}

        <div
          className={`relative mx-auto w-full max-w-lg overflow-hidden rounded-lg bg-black/70 ${
            frameActive
              ? "shadow-[0_0_0_1px_rgba(77,176,168,0.28),0_0_32px_rgba(77,176,168,0.08)]"
              : "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
          }`}
        >
          <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-b from-black/55 via-black/10 to-black/65" />

          {sessionActive ? (
            <>
              <div
                id={regionId}
                className="relative z-10 min-h-[220px] w-full sm:min-h-[280px]"
              />

              <div
                className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-6"
                aria-hidden
              >
                <motion.div
                  className={`relative aspect-square w-[min(72vw,320px)] rounded-md border ${
                    frameActive
                      ? "border-accent/45 shadow-[0_0_24px_rgba(77,176,168,0.1)]"
                      : "border-white/15"
                  }`}
                  initial={false}
                  animate={
                    frameActive
                      ? { opacity: [0.85, 1, 0.85] }
                      : { opacity: 0.75 }
                  }
                  transition={{
                    duration: 2.4,
                    repeat: frameActive ? Infinity : 0,
                    ease: "easeInOut",
                  }}
                >
                  {frameActive ? (
                    <motion.div
                      className="pointer-events-none absolute left-[8%] right-[8%] z-30 h-[2px] rounded-full bg-accent shadow-[0_0_12px_rgba(77,176,168,0.4)]"
                      animate={{ top: ["14%", "86%", "14%"] }}
                      transition={{
                        duration: 2.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  ) : null}
                </motion.div>
              </div>
            </>
          ) : (
            <div className="relative z-10 flex min-h-[220px] flex-col items-center justify-center gap-3 px-6 py-14 text-center sm:min-h-[280px]">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.28em] text-accent/70">
                Optical array offline
              </p>
              <p className="max-w-sm text-sm text-muted">
                Start the camera to read EAN, UPC, Code 128, QR, and other
                supported tags. Decoded data routes straight into analysis as{" "}
                <span className="text-foreground/90">Unknown</span> garment
                fields plus the raw barcode string.
              </p>
            </div>
          )}
        </div>

        <motion.p
          key={statusText}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: hudEase }}
          className="text-center font-mono text-[0.65rem] uppercase tracking-[0.28em] text-accent/85"
        >
          {statusText}
        </motion.p>
      </div>
    </div>
  );
}
