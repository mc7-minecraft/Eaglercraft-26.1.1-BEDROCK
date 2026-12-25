import init, { main as startClient } from "./pkg/mc.js";

const CONFIG = {
  wasmPath: "./pkg/mc_bg.wasm",
  epkPath: "./assets/mc.epk",
  canvasId: "game-canvas",
  defaultServer: "wss://example.com",
};

async function loadAssetPack(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load asset pack (${response.status}): ${url}`);
  }
  const buffer = await response.arrayBuffer();
  return new Uint8Array(buffer);
}

function setupCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) {
    throw new Error(`Canvas element #${canvasId} not found.`);
  }

  const resize = () => {
    canvas.width = window.innerWidth * window.devicePixelRatio;
    canvas.height = window.innerHeight * window.devicePixelRatio;
  };

  window.addEventListener("resize", resize);
  resize();

  // Lock pointer on click for first-person camera movement
  canvas.addEventListener("click", () => {
    if (document.pointerLockElement !== canvas) {
      canvas.requestPointerLock();
    }
  });

  return canvas;
}

async function bootstrap() {
  try {
    console.log("[Client] Initializing WebAssembly module...");
    const wasm = await init(CONFIG.wasmPath);

    console.log("[Client] Setting up WebGL2 canvas...");
    const canvas = setupCanvas(CONFIG.canvasId);

    console.log("[Client] Loading asset archive (mc.epk)...");
    let epkBytes = new Uint8Array(0);
    try {
      epkBytes = await loadAssetPack(CONFIG.epkPath);
    } catch (err) {
      console.warn("[Client] No mc.epk found, starting with empty assets:", err.message);
    }

    // Pass canvas, asset bytes, and relay config into the Rust/WASM entry point
    if (typeof startClient === "function") {
      startClient(canvas, epkBytes, CONFIG.defaultServer);
    } else if (wasm.main) {
      wasm.main();
    }

    console.log("[Client] Startup complete.");
  } catch (error) {
    console.error("[Client] Fatal startup error:", error);
  }
}

window.addEventListener("DOMContentLoaded", bootstrap);

