
import React, { useEffect, useRef, useState } from "react";
import {
  FaceLandmarker,
  FilesetResolver,
} from "@mediapipe/tasks-vision";

const MAKEUP_TYPES = [
  { id: "lipbalm", label: "Lip Balm", emoji: "💋" },
  { id: "lipstick", label: "Lipstick", emoji: "💄" },
  { id: "lipgloss", label: "Lip Gloss", emoji: "✨" },
  { id: "blush", label: "Blush", emoji: "🌸" },
  { id: "foundation", label: "Foundation", emoji: "🧴" },
  { id: "eyeliner", label: "Eyeliner", emoji: "👁️" },
  { id: "eyeshadow", label: "Eyeshadow", emoji: "🎨" },
];

const SHADES = [
  { name: "Rose Pink", color: "#e75480" },
  { name: "Red", color: "#d71920" },
  { name: "Nude", color: "#bd806c" },
  { name: "Coral", color: "#ff7f50" },
  { name: "Berry", color: "#800040" },
  { name: "Peach", color: "#ffb07c" },
  { name: "Brown", color: "#8b4513" },
  { name: "Plum", color: "#8e4585" },
];

const FOUNDATION_SHADES = [
  { name: "Ivory", color: "#f5e6d3" },
  { name: "Porcelain", color: "#f0d9c0" },
  { name: "Sand", color: "#e8c99a" },
  { name: "Beige", color: "#d4a574" },
  { name: "Honey", color: "#c68642" },
  { name: "Caramel", color: "#a0522d" },
  { name: "Mocha", color: "#7b3f00" },
  { name: "Espresso", color: "#4a2512" },
];

// MediaPipe lip outer contour landmarks
const LIPS = [
  61, 185, 40, 39, 37, 0, 267, 269, 270, 409,
  291, 375, 321, 405, 314, 17, 84, 181, 91, 146,
];

const INNER_LIPS = [
  78, 191, 80, 81, 82, 13, 312, 311, 310, 415,
  308, 324, 318, 402, 317, 14, 87, 178, 88, 95,
];

const LEFT_EYE = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE = [362, 385, 387, 263, 373, 380];

export default function VirtualTryOn({
  productType = "lipstick",
  productName = "Virtual Makeup Try-On",
}) {
  const initialType = /lip balm/i.test(productName)
    ? "lipbalm"
    : productType;

  const [activeType, setActiveType] = useState(initialType);
  const [selectedShade, setSelectedShade] = useState(SHADES[4]);
  const [foundationShade, setFoundationShade] = useState(FOUNDATION_SHADES[3]);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const landmarkerRef = useRef(null);
  const animationRef = useRef(null);
  const imageRef = useRef(null);
  const photoUrlRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const activeTypeRef = useRef(initialType);
  const selectedShadeRef = useRef(SHADES[4]);
  const foundationShadeRef = useRef(FOUNDATION_SHADES[3]);

  useEffect(() => { activeTypeRef.current = activeType; }, [activeType]);
  useEffect(() => { selectedShadeRef.current = selectedShade; }, [selectedShade]);
  useEffect(() => { foundationShadeRef.current = foundationShade; }, [foundationShade]);
  const [mode, setMode] = useState("upload");
  const [photo, setPhoto] = useState(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [faceDetected, setFaceDetected] = useState(false);

  // Initialize MediaPipe
  const initializeFaceLandmarker = async () => {
    if (landmarkerRef.current) return landmarkerRef.current;

    setLoading(true);
    setError("");

    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.2/wasm"
      );

      const landmarker = await FaceLandmarker.createFromOptions(
        vision,
        {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "IMAGE",
          numFaces: 1,
        }
      );

      landmarkerRef.current = landmarker;
      return landmarker;
    } catch (err) {
      console.error("MediaPipe initialization error:", err);
      setError(
        "Face detection could not load. Please check your internet connection."
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Draw a polygon from face landmarks
  const drawPolygon = (
    ctx,
    landmarks,
    indexes,
    width,
    height,
    color,
    opacity
  ) => {
    const points = indexes
      .map((index) => landmarks[index])
      .filter(Boolean);

    if (points.length < 3) return;

    ctx.beginPath();

    points.forEach((point, index) => {
      const x = point.x * width;
      const y = point.y * height;

      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.closePath();
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity;
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  // Natural realistic lip makeup effect
  const drawLipMakeup = (ctx, landmarks, width, height) => {
    const outerPoints = LIPS.map((i) => landmarks[i]).filter(Boolean);
    const innerPoints = INNER_LIPS.map((i) => landmarks[i]).filter(Boolean);

    if (outerPoints.length < 3 || innerPoints.length < 3) return;

    const outerPath = new Path2D();
    const innerPath = new Path2D();

    outerPoints.forEach((p, i) => {
      const x = p.x * width;
      const y = p.y * height;
      if (i === 0) outerPath.moveTo(x, y);
      else outerPath.lineTo(x, y);
    });
    outerPath.closePath();

    innerPoints.forEach((p, i) => {
      const x = p.x * width;
      const y = p.y * height;
      if (i === 0) innerPath.moveTo(x, y);
      else innerPath.lineTo(x, y);
    });
    innerPath.closePath();

    const xs = outerPoints.map((p) => p.x * width);
    const ys = outerPoints.map((p) => p.y * height);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const lipWidth = maxX - minX;
    const lipHeight = maxY - minY;
    const centerX = (minX + maxX) / 2;

    if (lipWidth <= 0 || lipHeight <= 0) return;

    const currentType = activeTypeRef.current;
    const currentShade = selectedShadeRef.current;
    const isBalm = currentType === "lipbalm";
    const isGloss = currentType === "lipgloss";

    const hex = currentShade.color.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    ctx.save();

    // Clip to lip area only (evenodd keeps mouth opening clear)
    const lipArea = new Path2D();
    lipArea.addPath(outerPath);
    lipArea.addPath(innerPath);
    ctx.clip(lipArea, "evenodd");

    // multiply blends with skin — no sticker effect, preserves lip texture
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = isBalm ? 0.55 : isGloss ? 0.65 : 0.85;
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(minX, minY, lipWidth, lipHeight);

    // subtle vertical gradient for upper/lower lip depth
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.25;
    const depthGrad = ctx.createLinearGradient(centerX, minY, centerX, maxY);
    depthGrad.addColorStop(0,   `rgb(${Math.max(r-25,0)},${Math.max(g-15,0)},${Math.max(b-15,0)})`);
    depthGrad.addColorStop(0.4, `rgb(${Math.min(r+10,255)},${Math.min(g+5,255)},${Math.min(b+5,255)})`);
    depthGrad.addColorStop(1,   `rgb(${Math.max(r-25,0)},${Math.max(g-15,0)},${Math.max(b-15,0)})`);
    ctx.fillStyle = depthGrad;
    ctx.fillRect(minX, minY, lipWidth, lipHeight);

    // gloss: small soft white highlight spot on upper lip only
    if (isGloss) {
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 0.22;
      const shineGrad = ctx.createRadialGradient(
        centerX, minY + lipHeight * 0.25, 0,
        centerX, minY + lipHeight * 0.25, lipWidth * 0.15
      );
      shineGrad.addColorStop(0, `rgba(255,255,255,1)`);
      shineGrad.addColorStop(1, `rgba(255,255,255,0)`);
      ctx.fillStyle = shineGrad;
      ctx.fillRect(minX, minY, lipWidth, lipHeight);
    }

    ctx.restore();
  };
  // Draw eye makeup
  const drawEyeMakeup = (
    ctx,
    landmarks,
    indexes,
    width,
    height,
    color,
    opacity
  ) => {
    drawPolygon(
      ctx,
      landmarks,
      indexes,
      width,
      height,
      color,
      opacity
    );
  };

  // Draw all selected makeup
  const drawMakeup = (ctx, landmarks, width, height) => {
    const currentType = activeTypeRef.current;
    const currentShade = selectedShadeRef.current;

    if (
      currentType === "lipbalm" ||
      currentType === "lipstick" ||
      currentType === "lipgloss"
    ) {
      drawLipMakeup(ctx, landmarks, width, height);
    }

    if (currentType === "blush") {
      const hex = currentShade.color.replace("#", "");
      const br = parseInt(hex.substring(0, 2), 16);
      const bg2 = parseInt(hex.substring(2, 4), 16);
      const bb = parseInt(hex.substring(4, 6), 16);
      // landmarks 205=left cheek, 425=right cheek
      [landmarks[205], landmarks[425]].filter(Boolean).forEach((lm) => {
        const bx = lm.x * width;
        const by = lm.y * height;
        const rx = width * 0.10;
        const ry = height * 0.065;
        ctx.save();
        const grad = ctx.createRadialGradient(bx, by, 0, bx, by, rx);
        grad.addColorStop(0,    `rgba(${br},${bg2},${bb},0.42)`);
        grad.addColorStop(0.5,  `rgba(${br},${bg2},${bb},0.18)`);
        grad.addColorStop(1,    `rgba(${br},${bg2},${bb},0)`);
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    if (currentType === "eyeshadow") {
      const hex = currentShade.color.replace("#", "");
      const er = parseInt(hex.substring(0, 2), 16);
      const eg = parseInt(hex.substring(2, 4), 16);
      const eb = parseInt(hex.substring(4, 6), 16);
      // Upper lid + brow area landmarks
      const LEFT_LID  = [33, 246, 161, 160, 159, 158, 157, 173, 133, 130, 247, 30, 29, 27, 28, 56, 190];
      const RIGHT_LID = [362, 398, 384, 385, 386, 387, 388, 466, 263, 359, 467, 260, 259, 257, 258, 286, 414];
      [LEFT_LID, RIGHT_LID].forEach((indexes) => {
        const pts = indexes.map((i) => landmarks[i]).filter(Boolean);
        if (pts.length < 3) return;
        const exs = pts.map((p) => p.x * width);
        const eys = pts.map((p) => p.y * height);
        const minEx = Math.min(...exs), maxEx = Math.max(...exs);
        const minEy = Math.min(...eys), maxEy = Math.max(...eys);
        const ecx = (minEx + maxEx) / 2;
        const eyw = maxEy - minEy;
        ctx.save();
        // Gradient: transparent at brow, dense at lash line
        const grad = ctx.createLinearGradient(ecx, minEy - eyw * 0.5, ecx, maxEy);
        grad.addColorStop(0,   `rgba(${er},${eg},${eb},0)`);
        grad.addColorStop(0.5, `rgba(${er},${eg},${eb},0.35)`);
        grad.addColorStop(1,   `rgba(${er},${eg},${eb},0.55)`);
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(ecx, maxEy - eyw * 0.15, (maxEx - minEx) * 0.50, eyw * 1.0, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    if (currentType === "eyeliner") {
      // Always black eyeliner — real kohl look
      const LEFT_UPPER = [33, 246, 161, 160, 159, 158, 157, 173, 133];
      const RIGHT_UPPER = [362, 398, 384, 385, 386, 387, 388, 466, 263];

      [LEFT_UPPER, RIGHT_UPPER].forEach((eye) => {
        const pts = eye.map((i) => landmarks[i]).filter(Boolean);
        if (pts.length < 2) return;
        ctx.save();
        // Thick black line with soft shadow for depth
        ctx.strokeStyle = "rgba(10,10,10,0.95)";
        ctx.lineWidth = Math.max(2, width * 0.005);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.shadowColor = "rgba(0,0,0,0.6)";
        ctx.shadowBlur = Math.max(3, width * 0.004);
        ctx.beginPath();
        pts.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x * width, p.y * height);
          else ctx.lineTo(p.x * width, p.y * height);
        });
        ctx.stroke();
        // Second thinner pass for crisp edge
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(0,0,0,0.85)";
        ctx.lineWidth = Math.max(1, width * 0.002);
        ctx.beginPath();
        pts.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x * width, p.y * height);
          else ctx.lineTo(p.x * width, p.y * height);
        });
        ctx.stroke();
        ctx.restore();
      });
    }

    if (currentType === "foundation") {
      const FACE_OVAL = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
      const facePoints = FACE_OVAL.map((i) => landmarks[i]).filter(Boolean);
      if (facePoints.length < 4) return;
      const fShade = foundationShadeRef.current;
      const fhex = fShade.color.replace("#", "");
      const fr = parseInt(fhex.substring(0, 2), 16);
      const fg = parseInt(fhex.substring(2, 4), 16);
      const fb = parseInt(fhex.substring(4, 6), 16);
      ctx.save();
      const facePath = new Path2D();
      facePoints.forEach((p, i) => {
        if (i === 0) facePath.moveTo(p.x * width, p.y * height);
        else facePath.lineTo(p.x * width, p.y * height);
      });
      facePath.closePath();
      ctx.clip(facePath);
      // multiply only — blends with real skin, no flat sticker look
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = `rgb(${fr},${fg},${fb})`;
      ctx.fill(facePath);
      // second pass for richer coverage
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = `rgb(${fr},${fg},${fb})`;
      ctx.fill(facePath);
      ctx.restore();
    }
  };

  // Render photo or camera frame
  const renderFrame = (source, runningMode) => {
    const canvas = canvasRef.current;
    const landmarker = landmarkerRef.current;

    if (!canvas || !source || !landmarker) return;

    const width = source.videoWidth || source.naturalWidth;
    const height = source.videoHeight || source.naturalHeight;

    if (!width || !height) return;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, width, height);

    ctx.save();

    if (runningMode === "VIDEO") {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(source, 0, 0, width, height);
    ctx.restore();

    try {
      const result =
        runningMode === "VIDEO"
          ? landmarker.detectForVideo(source, performance.now())
          : landmarker.detect(source);

      const landmarks = result.faceLandmarks?.[0];

      setFaceDetected((previous) =>
        previous === Boolean(landmarks) ? previous : Boolean(landmarks)
      );

      if (landmarks) {
        ctx.save();

        if (runningMode === "VIDEO") {
          ctx.translate(width, 0);
          ctx.scale(-1, 1);
        }

        drawMakeup(ctx, landmarks, width, height);
        ctx.restore();
      }
    } catch (err) {
      console.error("Face detection error:", err);
    }
  };

  // Upload photo
  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    stopCamera();

    if (photoUrlRef.current) {
      URL.revokeObjectURL(photoUrlRef.current);
    }

    setError("");
    setFaceDetected(false);
    setMode("upload");

    const imageUrl = URL.createObjectURL(file);
    photoUrlRef.current = imageUrl;
    setPhoto(imageUrl);

    try {
      const landmarker = await initializeFaceLandmarker();

      await landmarker.setOptions({
        runningMode: "IMAGE",
      });

      const image = new Image();

      image.onload = () => {
        imageRef.current = image;
        renderFrame(image, "IMAGE");
      };

      image.onerror = () => {
        setError("Unable to load this photo. Please select another image.");
      };

      image.src = imageUrl;
    } catch (err) {
      console.error(err);
    }

    event.target.value = "";
  };

  // Start live camera
  const startCamera = async () => {
    setError("");
    setFaceDetected(false);
    setMode("camera");

    try {
      const landmarker = await initializeFaceLandmarker();

      await landmarker.setOptions({
        runningMode: "VIDEO",
      });

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) return;

      video.srcObject = stream;
      await video.play();

      setCameraOn(true);

      lastVideoTimeRef.current = -1;

      const processFrame = () => {
        if (
          video.readyState >= 2 &&
          video.currentTime !== lastVideoTimeRef.current
        ) {
          lastVideoTimeRef.current = video.currentTime;
          renderFrame(video, "VIDEO");
        }

        animationRef.current = requestAnimationFrame(processFrame);
      };

      processFrame();
    } catch (err) {
      console.error("Camera error:", err);
      setError(
        "Camera access failed. Please allow camera permission and use localhost or HTTPS."
      );
      stopCamera();
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraOn(false);
  };

  // Refresh uploaded photo when shade or makeup changes
  useEffect(() => {
    if (
      mode === "upload" &&
      photo &&
      imageRef.current &&
      landmarkerRef.current
    ) {
      renderFrame(imageRef.current, "IMAGE");
    }
  }, [activeType, selectedShade, foundationShade, photo, mode]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      if (landmarkerRef.current) {
        landmarkerRef.current.close();
      }

      if (photoUrlRef.current) {
        URL.revokeObjectURL(photoUrlRef.current);
      }
    };
  }, []);

  return (
    <div className="w-full rounded-2xl bg-white p-4 shadow-lg sm:p-6">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-pink-600">
          Laviab Beauty
        </p>

        <h2 className="mt-1 text-2xl font-bold text-gray-900">
          {productName}
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Try different makeup shades using your photo or live camera.
        </p>
      </div>

      {/* Camera and Upload */}
      <div className="mb-6 flex flex-wrap gap-3">
        <label className="cursor-pointer rounded-xl bg-pink-600 px-5 py-3 text-sm font-semibold text-white hover:bg-pink-700">
          Upload Photo
          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </label>

        {!cameraOn ? (
          <button
            type="button"
            onClick={startCamera}
            disabled={loading}
            className="rounded-xl border border-pink-600 px-5 py-3 text-sm font-semibold text-pink-600 hover:bg-pink-50 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Start Live Camera"}
          </button>
        ) : (
          <button
            type="button"
            onClick={stopCamera}
            className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
          >
            Stop Camera
          </button>
        )}
      </div>

      {/* Makeup types */}
      <h3 className="mb-3 font-bold text-gray-800">
        Select Makeup Type
      </h3>

      <div className="mb-6 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {MAKEUP_TYPES.map((type) => (
          <button
            key={type.id}
            type="button"
            onClick={() => setActiveType(type.id)}
            className={`rounded-xl border p-3 transition ${
              activeType === type.id
                ? "border-pink-500 bg-pink-50 text-pink-700"
                : "border-gray-200 text-gray-600 hover:border-pink-300"
            }`}
          >
            <span className="block text-2xl">{type.emoji}</span>
            <span className="mt-1 block text-xs font-semibold">
              {type.label}
            </span>
          </button>
        ))}
      </div>

      {/* Preview */}
      <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl bg-gray-100 sm:min-h-[450px]">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="hidden"
        />

        {mode === "upload" && !photo && (
          <div className="p-8 text-center">
            <div className="mb-3 text-5xl">📸</div>
            <h3 className="font-bold text-gray-800">
              Upload a photo to get started
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Use a clear, front-facing photo with good lighting.
            </p>
          </div>
        )}

        {(photo || cameraOn) && (
          <canvas
            ref={canvasRef}
            className="max-h-[600px] w-full object-contain"
          />
        )}

        {mode === "camera" && !cameraOn && (
          <p className="p-6 text-center text-sm text-gray-500">
            Camera preview will appear here.
          </p>
        )}

        {faceDetected && (
          <span className="absolute left-3 top-3 rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white">
            Face detected
          </span>
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {loading && (
        <p className="mt-4 text-sm text-pink-600">
          Loading face detection model...
        </p>
      )}

      {/* Shades */}
      <div className="mt-6">
        {activeType === "foundation" ? (
          <>
            <h3 className="mb-3 font-bold text-gray-800">
              Foundation Shade: {foundationShade.name}
            </h3>
            <div className="flex flex-wrap gap-3">
              {FOUNDATION_SHADES.map((shade) => (
                <button
                  key={shade.name}
                  type="button"
                  title={shade.name}
                  aria-label={shade.name}
                  onClick={() => setFoundationShade(shade)}
                  style={{ backgroundColor: shade.color }}
                  className={`h-10 w-10 rounded-full border-2 transition ${
                    foundationShade.name === shade.name
                      ? "scale-110 border-gray-900 ring-2 ring-pink-300"
                      : "border-white shadow"
                  }`}
                />
              ))}
            </div>
          </>
        ) : (
          <>
            <h3 className="mb-3 font-bold text-gray-800">
              Select Shade: {selectedShade.name}
            </h3>
            <div className="flex flex-wrap gap-3">
              {SHADES.map((shade) => (
                <button
                  key={shade.name}
                  type="button"
                  title={shade.name}
                  aria-label={shade.name}
                  onClick={() => setSelectedShade(shade)}
                  style={{ backgroundColor: shade.color }}
                  className={`h-10 w-10 rounded-full border-2 transition ${
                    selectedShade.name === shade.name
                      ? "scale-110 border-gray-900 ring-2 ring-pink-300"
                      : "border-white shadow"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <p className="mt-5 text-xs leading-5 text-gray-400">
        Virtual makeup is an approximate visual preview. Results depend on
        lighting, camera angle and face position. Foundation preview does
        not provide an accurate skin-tone match.
      </p>
    </div>
  );
}
