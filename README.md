# GestureHome — AI Computer Vision Smart Home Control Center

**GestureHome** is a 100% software-based, browser-executed AI computer vision and smart home automation dashboard built with **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, **MediaPipe Hands**, **Recharts**, and a dual **In-Browser + Python Machine Learning Pipeline**.

It turns any standard webcam into a real-time, contactless smart home controller capable of tracking **21 3D hand landmarks**, classifying **9 distinct hand gestures** using geometric Euclidean rules, filtering false triggers with a **hold-stability + cooldown state machine**, and driving simulated smart appliances (**Ceiling Fan**, **Air Conditioner**, **Smart Lighting**, and **Smart TV**) with live telemetry, energy modeling, synthesized Web Audio feedback, persistent `localStorage` state, and an integrated **ML Studio**.

---

## Table of Contents

1. [Key Capabilities](#key-capabilities)
2. [System Architecture & Data Flow](#system-architecture--data-flow)
3. [Technology Stack](#technology-stack)
4. [Repository & File Structure](#repository--file-structure)
5. [Computer Vision & Gesture Classification Engine](#computer-vision--gesture-classification-engine)
   - [Webcam Acquisition & Fallback Constraints (`useCamera`)](#webcam-acquisition--fallback-constraints-usecamera)
   - [MediaPipe Hands Inference & Canvas HUD (`useGestureEngine`)](#mediapipe-hands-inference--canvas-hud-usegestureengine)
   - [3D Landmark Geometric Classifier (`classifyHandGesture`)](#3d-landmark-geometric-classifier-classifyhandgesture)
   - [Supported Gestures & Default Mappings](#supported-gestures--default-mappings)
6. [Gesture State Machine, Stability Hold & Cooldown Pipeline](#gesture-state-machine-stability-hold--cooldown-pipeline)
   - [Anti-Accident Execution Gates](#anti-accident-execution-gates)
   - [Supported Appliance Action Handlers](#supported-appliance-action-handlers)
   - [Software Gesture Simulator & Auto-Demo Mode](#software-gesture-simulator--auto-demo-mode)
   - [Audio Feedback & Toast Notifications](#audio-feedback--toast-notifications)
7. [Smart Appliance Simulator & Telemetry Modeling](#smart-appliance-simulator--telemetry-modeling)
8. [Multi-Page Dashboard & Visualization Suite](#multi-page-dashboard--visualization-suite)
9. [Machine Learning Pipeline (In-Browser Studio & Offline Python Trainer)](#machine-learning-pipeline-in-browser-studio--offline-python-trainer)
   - [Synthetic Dataset Schema (`data/appliance_dataset.csv`)](#synthetic-dataset-schema-dataappliance_datasetcsv)
   - [Offline Python Training Pipeline (`scripts/`)](#offline-python-training-pipeline-scripts)
   - [Pre-Trained Model Evaluation Artifact (`trained_appliance_model.json`)](#pre-trained-model-evaluation-artifact-trained_appliance_modeljson)
   - [In-Browser ML Studio (`MLTrainerService` & `MLStudioPage`)](#in-browser-ml-studio-mltrainerservice--mlstudiopage)
10. [Local Persistence Schema (`localStorage`)](#local-persistence-schema-localstorage)
11. [Cyber-HUD Design System](#cyber-hud-design-system)
12. [Getting Started & Running Locally](#getting-started--running-locally)
    - [Prerequisites](#prerequisites)
    - [Installation & NPM Scripts](#installation--npm-scripts)
    - [Running the Python ML Pipeline (Optional)](#running-the-python-ml-pipeline-optional)
13. [Configuration Reference](#configuration-reference)
14. [Troubleshooting & Known Implementation Notes](#troubleshooting--known-implementation-notes)
15. [License](#license)

---

## Key Capabilities

- **Contactless Webcam Hand Tracking:** Real-time 21-landmark 3D hand tracking using `@mediapipe/hands` with automatic primary (`cdn.jsdelivr.net`) and fallback (`unpkg.com`) WASM asset loading.
- **9-Gesture Geometric Classifier:** Instant classification of `OPEN_PALM`, `CLOSED_FIST`, `THUMBS_UP`, `THUMBS_DOWN`, `POINTING`, `VICTORY`, `THREE_FINGERS`, `FOUR_FINGERS`, and `PINCH` using normalized 3D landmark Euclidean ratios.
- **Anti-Accident Debounce Engine:** Requires gestures to pass a configurable confidence threshold (`70%` default), remain stable for a hold duration (`600 ms` default), and respect a post-execution cooldown window (`1500 ms` default).
- **Hardware-Free Software Simulator & Auto-Demo:** Trigger any of the 9 gestures manually via UI buttons or run an automated 9-step demonstration loop (`START AUTO DEMO`) without needing a physical camera.
- **Customizable Rule Engine:** Reassign gestures across 18 appliance actions, adjust per-gesture confidence thresholds (`50%–95%`), toggle rules on/off, or create new custom gesture mappings.
- **Real-Time Smart Appliance Simulation:** Interactive simulation cards for a Ceiling Fan (RPM & wattage curve), Air Conditioner (temperature & mode cycling), Smart Lighting (brightness & color presets), and Smart TV (8 channels & volume control).
- **Live Telemetry & Analytics:** Five KPI overview cards, four Recharts visualizations (`DetectionChart`, `EnergyChart`, `ConfidenceChart`, `UsageChart`), and a searchable/filterable **Live Command Audit Log** (up to 100 retained entries).
- **Dual Machine Learning Pipeline:** Includes an interactive client-side **ML Studio** (`2,500–20,000` synthetic samples, Decision Tree / KNN / Bagged Ensemble, confusion matrix, feature importance, live predictor, CSV export) plus reproducible Python dataset generation and model evaluation scripts.

---

## System Architecture & Data Flow

GestureHome separates media acquisition, MediaPipe inference, geometric classification, temporal debouncing, appliance state mutation, and persistence across distinct React hooks, services, and a centralized Context provider (`SmartHomeProvider`).

```mermaid
flowchart TD
    Cam["Webcam Stream\n(navigator.mediaDevices.getUserMedia)"] --> UseCam["useCamera Hook\n(src/hooks/useCamera.ts)"]
    UseCam -->|"HTMLVideoElement"| Engine["useGestureEngine Hook\n(src/hooks/useGestureEngine.ts)"]
    CDN["MediaPipe Hands WASM\n(jsDelivr / unpkg Fallback)"] --> Engine

    Engine -->|"21 3D Landmarks"| Classifier["classifyHandGesture()\n(src/services/gestureClassifier.ts)"]
    Engine -->|"Skeleton + BBox HUD"| Canvas["HTMLCanvasElement Overlay"]
    Demo["DemoControlBar / Auto-Demo\n(Software Simulation)"] -->|"triggerSimulatedGesture()"| Context

    Classifier -->|"Gesture + Confidence"| Context["SmartHomeContext\n(src/context/SmartHomeContext.tsx)"]

    subgraph Gate ["processGestureDetection() Pipeline"]
        Context --> Check1{"Mapped &\nEnabled?"}
        Check1 -->|"Yes"| Check2{"Confidence >=\nThreshold?"}
        Check2 -->|"Yes"| Check3{"Cooldown\nElapsed?"}
        Check3 -->|"Yes"| Check4{"Held >=\nStability ms?"}
    end

    Check4 -->|"Locked 100%"| Exec["executeGestureAction()"]
    Exec --> Appliances["Appliance States\n(Fan, AC, Light, TV)"]
    Exec --> Logs["CommandLog\n(Last 100 Entries)"]
    Exec --> Audio["audioService\n(Web Audio API Beeps)"]
    Exec --> Toast["NotificationToast\n(Up to 5 Active)"]
    Appliances --> Storage["storageService\n(localStorage v1 Keys)"]
    Logs --> Storage
```

### Real-Time Frame & Command Execution Sequence

```mermaid
sequenceDiagram
    participant V as HTMLVideoElement
    participant E as useGestureEngine (rAF Loop)
    participant MP as window.Hands (MediaPipe)
    participant C as classifyHandGesture
    participant SH as SmartHomeContext
    participant UI as Appliances & HUD

    loop Every Animation Frame (requestAnimationFrame)
        E->>V: Check readyState >= 2 & videoWidth > 0
        E->>E: Update FPS counter every 1000 ms
        E->>MP: await hands.send({ image: video })
        MP-->>E: onResults(multiHandLandmarks)
        E->>E: Draw video frame (mirrored if enabled)
        alt Hand Detected (landmarks.length >= 21)
            E->>C: classifyHandGesture(landmarks)
            C-->>E: { gesture, confidence, handCount: 1 }
            E->>E: Draw 21 skeleton bones, joints & dashed bbox
            E->>SH: processGestureDetection(gesture, confidence, true)
            SH->>SH: Validate mapping, threshold, cooldown & hold timer
            opt Hold Elapsed >= gestureHoldStabilityMs
                SH->>SH: executeGestureAction()
                SH->>UI: Update appliance watts/state, log, toast & audio
            end
        else No Hand Detected
            E->>SH: processGestureDetection('UNKNOWN', 0, false)
            SH->>SH: Reset stabilityProgress to 0
        end
    end
```

---

## Technology Stack

### Frontend & Tooling (`package.json`)

| Category | Package / Tool | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **UI Framework** | `react`, `react-dom` | `^19.2.8` | Component rendering and context state architecture |
| **Language** | `typescript` | `~6.0.2` | Strict static typing (`ES2023` target, `verbatimModuleSyntax`) |
| **Build Tool** | `vite`, `@vitejs/plugin-react` | `^8.2.2` / `^6.1.0` | Fast HMR dev server and production bundling |
| **Styling** | `tailwindcss`, `@tailwindcss/vite` | `^4.3.3` | Utility styling + custom Cyber-HUD CSS design tokens |
| **Computer Vision** | `@mediapipe/hands` | `^0.4.1675469240` | 21-landmark 3D hand tracking neural pipeline |
| **CV Utilities** | `@mediapipe/camera_utils`, `@mediapipe/drawing_utils` | `^0.3.x` | MediaPipe companion packages declared in project dependencies |
| **Charts** | `recharts` | `^3.10.1` | Responsive Area, Line, and Bar telemetry visualizations |
| **Icons** | `lucide-react` | `^1.34.0` | Vector iconography across HUD, appliances, and charts |
| **CSS Helpers** | `clsx`, `tailwind-merge` | `^2.1.1` / `^3.6.0` | Conditional class composition utilities |
| **Linter** | `oxlint` | `^1.79.0` | High-speed Rust-based React/TypeScript linting |

### Offline Data & ML Scripts (`scripts/`)

- **Python 3 Standard Library** (`csv`, `json`, `math`, `os`, `random`) — zero external Python package dependencies required to regenerate `data/appliance_dataset.csv` or retrain/evaluate models into `src/assets/trained_appliance_model.json`.

---

## Repository & File Structure

```text
Hand Gesture/
├── LICENSE                                 # MIT License
├── index.html                              # Root HTML, Google Fonts (Inter, IBM Plex Sans, Space Grotesk, JetBrains Mono)
├── package.json                            # Dependencies and Vite/TypeScript/Oxlint scripts
├── package-lock.json                       # Exact npm dependency lockfile
├── tsconfig.json                           # Project TypeScript references
├── tsconfig.app.json                       # App compiler options (strict unused checks, ES2023)
├── tsconfig.node.json                      # Vite/Node config TypeScript settings
├── vite.config.ts                          # Vite configuration with React + Tailwind CSS v4 plugins
├── .oxlintrc.json                          # Oxlint plugins (react, typescript, oxc) & hook rules
├── .gitignore                              # Ignores node_modules, dist, logs, editor files
├── data/
│   └── appliance_dataset.csv               # 5,000-sample synthetic dataset (5,001 lines incl. header)
├── scripts/
│   ├── generate_large_dataset.py           # Generates 5,000 labeled smart home samples (seed=42)
│   └── train_appliance_model.py            # Offline ML training, evaluation & JSON export script
├── public/
│   ├── favicon.svg                         # Browser tab icon
│   └── icons.svg                           # Public SVG sprite/icon asset
└── src/
    ├── main.tsx                            # React StrictMode mount point
    ├── App.tsx                             # Root layout, tab router, Navbar, Toast, LandingModal, Footer
    ├── index.css                           # Tailwind v4 import, Cyber-HUD theme, wireframe overlay, fan animations
    ├── App.css                             # Default starter stylesheet styles
    ├── assets/
    │   ├── trained_appliance_model.json    # Exported best offline model metrics & feature importances
    │   ├── hero.png                        # Static visual asset
    │   ├── react.svg                       # Framework asset
    │   └── vite.svg                        # Build tool asset
    ├── types/
    │   ├── appliance.ts                    # FanState, ACState, LightState, TVState, SummaryStats, SystemHealth
    │   ├── gesture.ts                      # GestureType, TargetAppliance, GestureActionType, Landmark, Mapping, Log
    │   ├── ml.ts                           # DatasetSample, MLTrainingConfig, MLMetrics, Prediction Input/Result
    │   └── settings.ts                     # CameraSettings & SystemSettings interfaces
    ├── services/
    │   ├── gestureClassifier.ts            # 21-landmark 3D Euclidean gesture classifier & GESTURE_METADATA
    │   ├── mlTrainerService.ts             # In-browser dataset generator, min-max scaler, DT/KNN/Ensemble, predictor
    │   ├── storageService.ts               # Default states/mappings & localStorage read/write wrapper
    │   └── audioService.ts                 # Web Audio API oscillator feedback (success, warning, click)
    ├── hooks/
    │   ├── useCamera.ts                    # MediaDevices stream manager, device enumeration, PNG frame capture
    │   └── useGestureEngine.ts             # MediaPipe Hands loader, rAF inference loop, canvas skeleton renderer
    ├── context/
    │   └── SmartHomeContext.tsx            # Global state store, debounce/hold pipeline, demo runner, telemetry stats
    └── components/
        ├── common/
        │   ├── Navbar.tsx                  # Sticky header, 6-tab navigation, live clock, demo button, health pills
        │   ├── LandingModal.tsx            # Hero welcome modal with gesture legend & Demo / Dashboard triggers
        │   └── NotificationToast.tsx       # Bottom-right auto-dismissing notification stack (max 5 toasts)
        ├── dashboard/
        │   ├── StatusOverview.tsx          # 5-card top KPI strip (Devices, Active, kW Draw, Commands, Camera AI)
        │   ├── DemoControlBar.tsx          # Manual 9-gesture trigger buttons + Auto Demo toggle
        │   └── CommandLog.tsx              # Searchable, appliance-filterable command audit table
        ├── camera/
        │   ├── CameraPanel.tsx             # Video/Canvas HUD container, corner brackets, controls & standby overlay
        │   └── GestureOverlay.tsx          # Live Telemetry sidebar (gesture, confidence, target action, hold bar)
        ├── appliances/
        │   ├── FanCard.tsx                 # Ceiling Fan card (speed 1–5, animated spin, RPM & wattage)
        │   ├── ACCard.tsx                  # Air Conditioner card (16–30°C thermostat, Cool/Dry/Fan/Auto modes)
        │   ├── LightCard.tsx               # Smart Lighting card (10–100% brightness slider, 4 color presets)
        │   └── TVCard.tsx                  # Smart TV card (8-channel switcher, 0–100% volume slider)
        ├── charts/
        │   ├── DetectionChart.tsx          # Recharts AreaChart: gesture detection frequency timeline
        │   ├── EnergyChart.tsx             # Recharts AreaChart: simulated kW draw timeline
        │   ├── ConfidenceChart.tsx         # Recharts LineChart: gesture confidence vs 70% threshold
        │   └── UsageChart.tsx              # Recharts BarChart: per-appliance real-time wattage draw
        └── pages/
            ├── MainDashboardPage.tsx       # Primary control dashboard combining camera, appliances, charts & logs
            ├── GestureMappingPage.tsx      # View/edit/toggle/add gesture-to-appliance rules & thresholds
            ├── AppliancesPage.tsx          # Dedicated 2x2 Smart Appliance Control Room view
            ├── AnalyticsPage.tsx           # Full telemetry KPIs + 4 Recharts analytics panels
            ├── MLStudioPage.tsx            # Interactive dataset builder, trainer, confusion matrix & inference bench
            └── CameraSettingsPage.tsx      # Camera parameters, 5-node system health strip & debounce controls
```

---

## Computer Vision & Gesture Classification Engine

### Webcam Acquisition & Fallback Constraints (`useCamera`)

`src/hooks/useCamera.ts` manages browser camera discovery, acquisition, teardown, and frame snapshots:

1. **Device Enumeration:** Calls `navigator.mediaDevices.enumerateDevices()` on mount and filters for `kind === 'videoinput'`.
2. **Primary Media Constraints:** Requests video (with `audio: false`) matching the configured `resolution` (`640x480`, `1280x720`, or `1920x1080`), optional `deviceId`, and `targetFps` (`15`, `30`, or `60`).
3. **Graceful Fallback:** If strict constraints fail (e.g., unsupported camera resolution), it retries automatically with `{ video: true, audio: false }`.
4. **Error Classification:** Distinguishes `NotAllowedError` / `PermissionDeniedError` from `NotFoundError` / `DevicesNotFoundError` and surfaces actionable prompts directing users to Demo Mode if no camera is present.
5. **Snapshot Export:** `captureFrame()` copies the active `<video>` frame onto a temporary `<canvas>` and exports a PNG data URL downloaded as `gesturehome-cv-frame-<timestamp>.png`.

### MediaPipe Hands Inference & Canvas HUD (`useGestureEngine`)

`src/hooks/useGestureEngine.ts` orchestrates the computer vision pipeline whenever `cameraActive && !isDemoMode`:

- **Dynamic CDN Script Loading:** Checks for `window.Hands`; if missing, injects `https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js` and automatically falls back to `https://unpkg.com/@mediapipe/hands/hands.js` on script load error.
- **Model Configuration:** Initializes `Hands` with `modelComplexity: 1`, `maxNumHands: cameraSettings.maxHands || 1`, `minDetectionConfidence`, and `minTrackingConfidence` (default `0.70` in `DEFAULT_CAMERA_SETTINGS`).
- **Render & Inference Loop:** Runs a `requestAnimationFrame` loop that:
  1. Computes live FPS every `1000 ms`.
  2. Synchronizes `<canvas>` dimensions to `video.videoWidth × video.videoHeight`.
  3. Mirrors the video/overlay horizontally when `mirrorCamera` is enabled (`ctx.translate(canvas.width, 0); ctx.scale(-1, 1)`).
  4. Sends frames asynchronously via `handsInstanceRef.current.send({ image: video })`.
- **21-Landmark HUD Overlay (`onResults`):**
  - Draws all 21 `HAND_CONNECTIONS` (Thumb `0→4`, Index `0,5→8`, Middle `5,9→12`, Ring `9,13→16`, Pinky `13,17→20`, Palm base `0→17`) in glowing cyan (`#06b6d4`, `3.5px` stroke, `8px` shadow blur).
  - Highlights fingertip landmarks `[4, 8, 12, 16, 20]` as `7px` emerald nodes (`#10b981`) and intermediate joints as `4.5px` sky-blue nodes (`#38bdf8`) with `2px` white borders.
  - Computes a padded (`±20px`) dashed cyan bounding box around the detected hand with an `AI Hand Tracker (<conf>%)` label.

### 3D Landmark Geometric Classifier (`classifyHandGesture`)

Rather than relying on a black-box gesture classifier on top of MediaPipe, `src/services/gestureClassifier.ts` implements a deterministic 3D Euclidean geometry analyzer over the 21 MediaPipe landmarks (`landmarks[0..20]`):

- **3D Euclidean Distance:**
  $$\text{distance}(a, b) = \sqrt{(a_x - b_x)^2 + (a_y - b_y)^2 + (a_z - b_z)^2}$$
- **Main Finger Extension Rules (Index, Middle, Ring, Pinky):**
  A finger is classified as extended if its fingertip is at least `15%` farther from the wrist (`landmarks[0]`) than its PIP joint:
  - Index (`landmarks[8]` vs `landmarks[6]`)
  - Middle (`landmarks[12]` vs `landmarks[10]`)
  - Ring (`landmarks[16]` vs `landmarks[14]`)
  - Pinky (`landmarks[20]` vs `landmarks[18]`)
  - Condition: `distance(tip, wrist) > distance(pip, wrist) * 1.15`
- **Thumb Extension & Direction Rules:**
  - `isThumbExtended`: `distance(thumbTip[4], wrist[0]) > distance(thumbMcp[2], wrist[0]) * 1.25`
  - `isThumbPointingUp`: `thumbTip.y < thumbMcp.y - 0.05 && thumbTip.y < wrist.y - 0.1`
  - `isThumbPointingDown`: `thumbTip.y > thumbMcp.y + 0.05 && thumbTip.y > wrist.y + 0.1`
- **Pinch Detection:**
  - `pinchDistance = distance(thumbTip[4], indexTip[8])`
  - `isPinch = pinchDistance < 0.075`
  - Dynamic confidence: $\min(0.96,\ 0.75 + (0.075 - \text{pinchDistance}) \times 3)$

### Supported Gestures & Default Mappings

The classifier evaluates rules in strict precedence order, and `DEFAULT_MAPPINGS` (`src/services/storageService.ts`) binds all 9 gestures as follows:

| Gesture Enum | UI Display Name | Exact Classification Rule | Confidence | Default Target | Default Action (`DEFAULT_MAPPINGS`) |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `PINCH` | Pinch Gesture | `isPinch && (isMiddleExtended \|\| !isIndexExtended)` | `0.75–0.96` | `AC` | `AC_TEMP_DEC` — Decrease AC Temp (`-1°C`) |
| `OPEN_PALM` | Open Palm | `extendedCount === 4 && isThumbExtended` (or fallback `extendedCount === 4`) | `0.94` (`0.85` fallback) | `FAN` | `FAN_ON` — Turn Fan ON |
| `CLOSED_FIST` | Closed Fist | `extendedCount === 0 && !isThumbExtended && !up && !down` (or fallback `0`) | `0.95` (`0.82` fallback) | `FAN` | `FAN_OFF` — Turn Fan OFF |
| `THUMBS_UP` | Thumbs Up | `extendedCount === 0 && isThumbPointingUp` | `0.92` | `FAN` | `FAN_SPEED_INC` — Increase Fan Speed (`+1`) |
| `THUMBS_DOWN` | Thumbs Down | `extendedCount === 0 && isThumbPointingDown` | `0.91` | `FAN` | `FAN_SPEED_DEC` — Decrease Fan Speed (`-1`) |
| `POINTING` | Pointing Finger | `extendedCount === 1 && isIndexExtended && !isMiddleExtended` | `0.93` | `TV` | `TV_ON` — Turn TV ON |
| `VICTORY` | Victory / V Sign | `extendedCount === 2 && index && middle && !ring` | `0.92` | `AC` | `AC_ON` — Turn AC ON |
| `THREE_FINGERS` | Three Fingers | `extendedCount === 3 && index && middle && ring && !pinky` | `0.89` | `AC` | `AC_MODE_CYCLE` — Cycle AC Mode |
| `FOUR_FINGERS` | Four Fingers | `extendedCount === 4 && !isThumbExtended` | `0.88` | `LIGHT` | `LIGHT_BRIGHTNESS_DEC` — Decrease Brightness (`-20%`) |
| `UNKNOWN` | Unknown Gesture | Any unmatched posture or `< 21` landmarks | `0.50` / `0` | `NONE` | No Action Taken |

---

## Gesture State Machine, Stability Hold & Cooldown Pipeline

### Anti-Accident Execution Gates

Every live frame classification enters `processGestureDetection(gesture, confidence, landmarksAvailable)` inside `src/context/SmartHomeContext.tsx`, passing through five sequential safety gates before modifying appliance states:

1. **Hand Presence Gate:** If `gesture === 'UNKNOWN'` or `!landmarksAvailable`, clears `gestureHoldStartRef`, resets `stabilityProgress` to `0`, and updates status to `Searching for Hand Gestures...`.
2. **Active Mapping Lookup:** Finds an entry in `mappings` matching `m.gesture === gesture && m.enabled`. Unmapped or disabled gestures halt here.
3. **Confidence Gate:** Compares `confidence >= matchedMapping.confidenceThreshold` (`0.70` default, tunable per mapping between `0.50` and `0.95`).
4. **Cooldown Buffer Gate:** Enforces `now - lastActionExecutionTimeRef.current >= systemSettings.gestureCooldownMs` (`1500 ms` default, tunable `500–3000 ms`) to prevent accidental rapid-fire repeats.
5. **Hold-Stability Lock-On Gate:** Tracks continuous holding of the same gesture in `gestureHoldStartRef`. While `elapsed < systemSettings.gestureHoldStabilityMs` (`600 ms` default, tunable `300–1500 ms`), updates `stabilityProgress` (`10% → 100%`) and renders the `LOCKING XX%` HUD indicator. Once `elapsed >= gestureHoldStabilityMs`, it records the execution timestamp and invokes `executeGestureAction()`.

### Supported Appliance Action Handlers

`executeGestureAction()` handles 18 executable `GestureActionType` commands (plus `SELECT_APPLIANCE` and `NONE` defined in `src/types/gesture.ts`):

- **Fan:** `FAN_ON`, `FAN_OFF`, `FAN_SPEED_INC` (`+1`, max `5`), `FAN_SPEED_DEC` (`-1`, min `1`)
- **AC:** `AC_ON`, `AC_OFF`, `AC_TEMP_INC` (`+1°C`, max `30°C`), `AC_TEMP_DEC` (`-1°C`, min `16°C`), `AC_MODE_CYCLE` (`Cool → Dry → Fan → Auto`)
- **Light:** `LIGHT_ON`, `LIGHT_OFF`, `LIGHT_BRIGHTNESS_INC` (`+20%`, max `100%`, powers light ON), `LIGHT_BRIGHTNESS_DEC` (`-20%`, min `10%`)
- **TV:** `TV_ON`, `TV_OFF`, `TV_VOL_INC` (`+10`, max `100`), `TV_VOL_DEC` (`-10`, min `0`), `TV_CHANNEL_NEXT` (cycles `1–20` via `(channel % 20) + 1`)

### Software Gesture Simulator & Auto-Demo Mode

For testing without a webcam (or demonstrating the dashboard on any machine):
- **Instant Gesture Trigger Buttons (`DemoControlBar`):** Clicking any of the 9 gesture buttons calls `triggerSimulatedGesture(gesture, 0.92..0.98)`, which bypasses the hold-stability timer and executes the currently configured mapping immediately (or plays a warning beep + warning toast if unmapped/disabled).
- **Auto-Demo Sequence (`startDemo`):** Sets `isDemoMode = true` and `cameraActive = true`, then runs an interval every `systemSettings.demoModeSpeedMs` (`3000 ms`) cycling through:
  `OPEN_PALM → THUMBS_UP → THUMBS_UP → VICTORY → PINCH → THREE_FINGERS → FOUR_FINGERS → POINTING → CLOSED_FIST`.

### Audio Feedback & Toast Notifications

- **Synthesized Web Audio (`src/services/audioService.ts`):** Uses the browser `AudioContext` (no external MP3/WAV assets required):
  - `playSuccessBeep()`: Sine wave sweep from `880 Hz` (A5) to `1320 Hz` (E6) over `150 ms`.
  - `playWarningBeep()`: Triangle wave stepping from `320 Hz` to `240 Hz` over `200 ms`.
  - `playClickSound()`: Short `600 Hz` sine pulse (`40 ms`).
- **Toast Stack (`src/components/common/NotificationToast.tsx`):** Displays up to `5` concurrent bottom-right toast alerts (`success`, `info`, `warning`) that auto-dismiss after `4000 ms`.

---

## Smart Appliance Simulator & Telemetry Modeling

All four smart home appliances maintain synchronized power consumption, operational telemetry, and UI controls, aggregated into `summaryStats.totalEnergyKw` (`totalWatts / 1000`, rounded to 2 decimal places).

| Appliance | State Fields & Ranges | Power Formula | Default Initial State (`DEFAULT_APPLIANCES`) | UI Controls (`src/components/appliances/`) |
| :--- | :--- | :--- | :--- | :--- |
| **Ceiling Fan** (`FanCard.tsx`) | `isOn`, `speed` (`1–5`), `rpm` (`speed * 300`, `0–1500`) | `10 + speed * 11` W (`21–65 W` ON, `0 W` OFF) | `ON`, Speed `3`, `900 RPM`, `36 W` *(recomputes to `43 W` on speed update)* | Power button, `-` / `+` buttons, direct `1–5` speed pills, speed-matched CSS rotation (`2.8s` to `0.3s`) |
| **Air Conditioner** (`ACCard.tsx`) | `isOn`, `temperature` (`16–30°C`), `mode` (`Cool`, `Dry`, `Fan`, `Auto`), `fanSpeed` | `1450 W` when ON, `0 W` when OFF | `OFF`, `24°C`, `Cool`, `Auto`, `0 W` | Power button, `COOLER` / `WARMER` (`±1°C`), 4 mode selector buttons |
| **Smart Lighting** (`LightCard.tsx`) | `isOn`, `brightness` (`10–100%` slider / `0–100` type), `color` (`Warm`, `Daylight`, `Cool White`, `Ambient RGB`) | `Math.round((brightness / 100) * 15)` W (`0–15 W`) | `ON`, `80%`, `Daylight`, `12 W` | Power button, range slider (`step=5`), 4 color preset buttons |
| **Smart TV** (`TVCard.tsx`) | `isOn`, `volume` (`0–100`), `channel` (`1–99` type; `1–8` in UI stepper), `channelName` | `85 W` when ON, `0 W` when OFF | `OFF`, Vol `25`, Ch `5` (`Discovery HD`), `0 W` | Power button, `PREV CH` / `NEXT CH` across 8 named channels, volume slider (`step=5`) |

> **Channel Lineup in `TVCard.tsx`:** `1` CNN International (`NEWS`), `2` BBC World News (`NEWS`), `3` ESPN Sports HD (`SPORTS`), `4` Discovery Channel (`DOCS`), `5` National Geographic (`NATURE`), `6` HBO Movies HD (`CINEMA`), `7` MTV Live Hits (`MUSIC`), `8` Tech & AI Today (`SCIENCE`).

---

## Multi-Page Dashboard & Visualization Suite

Navigation is managed via `activeTab` in `SmartHomeContext` and rendered through the sticky `Navbar` (with responsive mobile bottom-bar fallback):

| Tab / View | Component | Key Features |
| :--- | :--- | :--- |
| **Welcome Modal** | `LandingModal.tsx` | Shown on initial load (and reopenable via header brand or `?` icon); introduces capabilities, supported gesture summary, **Try Interactive Demo**, and **Launch Dashboard**. |
| **Dashboard** | `MainDashboardPage.tsx` | 5-card `StatusOverview`, 9-button `DemoControlBar`, 2:1 `CameraPanel` + `GestureOverlay` grid, 4 live appliance cards, `DetectionChart` + `EnergyChart`, and searchable/filterable `CommandLog`. |
| **Gesture Mapping** | `GestureMappingPage.tsx` | Displays cards for every rule with enable/disable switches, `50%–95%` confidence threshold sliders, inline action reassignment across 18 actions, and an **Add Custom Gesture Mapping** modal. |
| **Appliances** | `AppliancesPage.tsx` | Expanded `2×2` Smart Appliance Control Room displaying live active device count (`X / 4`) and total draw (`kW`). |
| **Analytics** | `AnalyticsPage.tsx` | 4 telemetry summary cards (Most Detected Gesture, Average AI Confidence, Most Used Appliance, Peak Power Period) + all 4 Recharts charts (`DetectionChart`, `ConfidenceChart`, `UsageChart`, `EnergyChart`). |
| **ML Studio** | `MLStudioPage.tsx` | Dataset generator (`2,500`–`20,000` samples), CSV export, model/hyperparameter configuration, live inference predictor bench, confusion matrix table, feature importance bars, and 10-row dataset preview. |
| **Settings** | `CameraSettingsPage.tsx` | Live `CameraPanel` preview, 5-indicator System Health strip (`CAMERA`, `GESTURE AI`, `HAND TRACKING`, `DASHBOARD`, `SIMULATION ENGINE`), camera resolution/FPS/confidence/max-hands controls, hold stability (`300–1500 ms`), cooldown (`500–3000 ms`), and audio toggle. |

---

## Machine Learning Pipeline (In-Browser Studio & Offline Python Trainer)

GestureHome includes two complementary implementations of a tabular smart home recommendation classifier that predicts whether a target appliance should be **`ON` or `OFF`** (alongside expected action and wattage) given environmental telemetry and hand gesture inputs.

### Synthetic Dataset Schema (`data/appliance_dataset.csv`)

Generated by `scripts/generate_large_dataset.py` (`5,000` rows, `random.seed(42)`), `data/appliance_dataset.csv` contains 12 columns:

| Column | Type / Range | Description |
| :--- | :--- | :--- |
| `id` | `sample-1` … `sample-5000` | Sequential sample identifier |
| `ambientTemp` | Integer (`16`–`35` °C) | Simulated room temperature |
| `timeOfDayHour` | Integer (`0`–`23`) | Hour of the day |
| `roomOccupancy` | Integer (`1`–`6`) | Number of occupants in the room |
| `humidity` | Integer (`30`–`85` %) | Relative indoor humidity |
| `heatIndex` | Float (`temp + 0.05 * humidity`) | Engineered apparent heat feature |
| `isNight` | Binary (`0` or `1`) | `1` when `hour >= 19 or hour <= 6`, else `0` |
| `currentGesture` | Enum (9 gestures) | Simulated gesture input (`OPEN_PALM`, `PINCH`, etc.) |
| `targetAppliance` | Enum (`FAN`, `AC`, `LIGHT`, `TV`) | Target smart home appliance |
| `applianceAction` | String | Expected action label (e.g., `AC_ON`, `FAN_SPEED_INC`, `LIGHT_BRIGHTNESS_DEC`) |
| `powerConsumptionWatts` | Integer | `0` when OFF; simulated active wattage (`FAN` ~45W, `AC` ~1450W, `LIGHT` ~12W, `TV` ~85W with `-5..+15` jitter) when ON |
| `recommendedState` | `ON` \| `OFF` | Ground-truth binary label with `3%` injected label noise for realism |

### Offline Python Training Pipeline (`scripts/`)

`scripts/train_appliance_model.py` implements leak-free evaluation:
1. **Strict Train/Test Split Before Scaling:** Shuffles the `5,000` rows (`seed=42`) into `4,000` training samples (`80%`) and `1,000` test samples (`20%`) **before** fitting feature scalers.
2. **Train-Only Min-Max Scaling & 7-Feature Vector:** Computes min/max bounds exclusively on `train_data` and encodes each record as:
   `[t_norm, h_norm, hum_norm, g_idx, a_idx, heat_norm, is_night]`
3. **Evaluates Three Classifiers:**
   - **Decision Tree Classifier (CART):** Rule-based split tree over normalized gesture, temperature, appliance, and night indicators.
   - **K-Nearest Neighbors (`K=7` Weighted):** Euclidean distance weighted by `[temp: 1.5, gesture: 3.0, appliance: 1.5, heatIndex: 1.0, isNight: 1.0]`.
   - **Random Forest / Bagged Ensemble:** Majority vote combining Decision Tree and Weighted KNN predictions (`(dt + knn) >= 1`).
4. **Best-Model Selection & Export:** Evaluates Accuracy, Precision, Recall, F1 Score, and Confusion Matrix (`[[TN, FP], [FN, TP]]`), then writes the winning model metadata to `src/assets/trained_appliance_model.json`.

### Pre-Trained Model Evaluation Artifact (`trained_appliance_model.json`)

The currently checked-in evaluation output in `src/assets/trained_appliance_model.json` records:

- **Winning Model:** `K-Nearest Neighbors (K=7 Weighted)`
- **Split:** `4,000` training samples / `1,000` test samples
- **Metrics:**
  - **Accuracy:** `82.60%` (`0.826`)
  - **Precision:** `85.03%` (`0.8503`)
  - **Recall:** `86.17%` (`0.8617`)
  - **F1 Score:** `85.60%` (`0.856`)
- **Confusion Matrix (`[[TN, FP], [FN, TP]]`):**
  - Actual `OFF`: `309` True Negatives, `91` False Positives
  - Actual `ON`: `83` False Negatives, `517` True Positives
- **Feature Importances:** `currentGesture` (`0.42`), `ambientTemp` (`0.24`), `targetAppliance` (`0.16`), `heatIndex` (`0.09`), `isNight` (`0.05`), `timeOfDayHour` (`0.04`).

### In-Browser ML Studio (`MLTrainerService` & `MLStudioPage`)

`src/services/mlTrainerService.ts` runs an interactive client-side training & inference loop directly in the browser:
- Generates `2,500`, `5,000`, `10,000`, or `20,000` synthetic samples (`5%` label noise; occupancy `1–5`, humidity `35–80%`).
- Performs train/test splitting (`0.50`–`0.90` configurable via slider) **before** calling `fitScalers(trainSet)`.
- Encodes 6 normalized features `[tempNorm, hourNorm, occNorm, humNorm, gestureNorm, appNorm]`.
- Supports **Decision Tree**, **KNN** (`k` from `1` to `15`), and **Bagged Ensemble** (`numTrees`, `maxDepth` `2–12`), reports live training latency (`ms`), Confusion Matrix, Feature Importance bars, CSV download (`exportDatasetToCSV()`), and a **Live ML Inference Predictor** bench (`predict()`).

---

## Local Persistence Schema (`localStorage`)

`src/services/storageService.ts` automatically persists state mutations via `useEffect` hooks in `SmartHomeContext` using five versioned `localStorage` keys:

| Storage Key | Persisted Data | Notes |
| :--- | :--- | :--- |
| `gesturehome_appliances_v1` | `ApplianceStates` (`fan`, `ac`, `light`, `tv`) | Defaults to `DEFAULT_APPLIANCES` |
| `gesturehome_mappings_v1` | `GestureMapping[]` | Defaults to 9 preconfigured rules (`DEFAULT_MAPPINGS`) |
| `gesturehome_command_logs_v1` | `CommandLogEntry[]` | Capped at the most recent **100** entries (`logs.slice(0, 100)`); seeds 3 sample logs initially |
| `gesturehome_camera_settings_v1` | `CameraSettings` | Resolution, FPS, detection/tracking confidence, mirror, landmarks, `maxHands` |
| `gesturehome_system_settings_v1` | `SystemSettings` | Confidence threshold, cooldown, hold stability, audio, notifications, demo interval |

---

## Cyber-HUD Design System

Defined in `src/index.css` and `index.html`:
- **Palette & Surface Layers:** Deep obsidian canvas (`#070a11`), elevated glass cards (`rgba(16, 24, 40, 0.85)` with `12px` backdrop blur via `.hud-card`), active cyan border accents (`rgba(6, 182, 212, 0.3)`), `32px × 32px` grid background (`.bg-ai-control-center`), and a subtle `3.5%` opacity SVG hand-wireframe watermark (`.bg-hand-wireframe-pattern`).
- **HUD Target Brackets:** Custom corner reticle utility classes (`.hud-corner-tl`, `.hud-corner-tr`, `.hud-corner-bl`, `.hud-corner-br`) framing the webcam feed.
- **Typography:** `Space Grotesk` for headings, `Inter` / `IBM Plex Sans` for UI copy, and `JetBrains Mono` for telemetry values, badges, and logs.

---

## Getting Started & Running Locally

### Prerequisites

- **Node.js** (v18+ or v20+ recommended) and **npm**
- A modern desktop browser with WebRTC (`getUserMedia`) and WebGL/WASM support (Chrome, Edge, or Firefox)
- **Webcam** for live computer vision tracking *(optional — Software Gesture Simulator & Auto-Demo work with zero camera hardware)*
- **Python 3** *(optional — only needed to re-run `scripts/` dataset generation or offline model evaluation)*

### Installation & NPM Scripts

```bash
# 1. Install Node dependencies
npm install

# 2. Start the Vite development server (default: http://localhost:5173/)
npm run dev

# 3. Type-check and build production bundle (outputs to dist/)
npm run build

# 4. Run Oxlint across src/
npm run lint

# 5. Preview the production build locally
npm run preview
```

> **Note on Webcam Permissions:** Browsers only expose `navigator.mediaDevices.getUserMedia` in secure contexts (`http://localhost` / `127.0.0.1` or `https://`). When opening over LAN IP, serve over HTTPS.

### Running the Python ML Pipeline (Optional)

```bash
# Regenerate the 5,000-sample synthetic dataset into data/appliance_dataset.csv
python scripts/generate_large_dataset.py

# Run strict 80/20 training & evaluation and export src/assets/trained_appliance_model.json
python scripts/train_appliance_model.py
```

---

## Configuration Reference

Default values defined in `src/services/storageService.ts`:

| Setting | Default | Tunable Range / Options | Location |
| :--- | :---: | :--- | :--- |
| `cameraSettings.resolution` | `'1280x720'` | `'640x480'`, `'1280x720'`, `'1920x1080'` | Settings Tab |
| `cameraSettings.targetFps` | `30` | `15`, `30`, `60` | Settings Tab |
| `cameraSettings.minDetectionConfidence` | `0.70` | `0.50` – `0.95` (`step 0.05`) | Settings Tab |
| `cameraSettings.minTrackingConfidence` | `0.70` | `0.50` – `0.95` (`step 0.05`) | Settings Tab |
| `cameraSettings.mirrorCamera` | `true` | `true` / `false` | Camera Toolbar |
| `cameraSettings.showLandmarks` | `true` | `true` / `false` | Camera Toolbar |
| `cameraSettings.maxHands` | `1` | `1` or `2` | Settings Tab |
| `systemSettings.confidenceThreshold` | `0.70` | Per-mapping `0.50` – `0.95` | Gesture Mapping Tab |
| `systemSettings.gestureHoldStabilityMs` | `600 ms` | `300 ms` – `1500 ms` (`step 100`) | Settings Tab |
| `systemSettings.gestureCooldownMs` | `1500 ms` | `500 ms` – `3000 ms` (`step 250`) | Settings Tab |
| `systemSettings.enableAudioFeedback` | `true` | `true` / `false` | Settings Tab |
| `systemSettings.enableNotifications` | `true` | `true` / `false` | `SmartHomeContext` |
| `systemSettings.demoModeSpeedMs` | `3000 ms` | Configured in `DEFAULT_SYSTEM_SETTINGS` | `storageService.ts` |

---

## Troubleshooting & Known Implementation Notes

- **MediaPipe CDN Access:** Live webcam hand tracking loads `@mediapipe/hands` assets from `cdn.jsdelivr.net` (with automatic fallback to `unpkg.com`). Ensure outbound internet access is available on first load, or use **Demo Mode** offline.
- **Camera Blocked or Missing:** If `getUserMedia` returns `NotAllowedError` or `NotFoundError`, allow camera permissions in the browser address bar or use the **Gesture Simulator** / **Start Auto Demo** controls.
- **Resetting Persisted State:** Because appliance states, mappings, logs, and settings persist in `localStorage` under `gesturehome_*_v1` keys, clearing site data in Browser DevTools restores `DEFAULT_APPLIANCES`, `DEFAULT_MAPPINGS`, and `DEFAULT_INITIAL_LOGS`.
- **In-Browser vs. Offline ML Implementations:** `scripts/train_appliance_model.py` exports static evaluation metrics to `src/assets/trained_appliance_model.json`, whereas **ML Studio** (`src/services/mlTrainerService.ts`) runs its own client-side synthetic generator, train/test splitter, and inference rules live in memory.
- **Note on `useGestureEngine` Initial Frame:** On initial camera activation, `initMediaPipe()` in `src/hooks/useGestureEngine.ts` runs immediately before `const onResults` is initialized in the effect body, which can log a transient initialization warning on the first tick before `processFrame()` initializes MediaPipe cleanly on the next animation frame.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
