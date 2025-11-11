// Credit: https://sketchfab.com/3d-models/van-gogh-bedroom-in-arles-night-7c28126099404406bd0f5c150d809394

gsap.registerPlugin(ScrollTrigger);

const app = document.getElementById("app");
const loadingEl = document.getElementById("loading");
const progressEl = document.getElementById("progress");
const progressTextEl = document.getElementById("progressText");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x708697);

/**
 * Camera
 */
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.01,
  1000
);
camera.position.set(0, 3, 4);

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

// renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;
// (optional but helps PBR look consistent)
renderer.physicallyCorrectLights = true;

app.appendChild(renderer.domElement);

/**
 * OrbitControls
 */
// const controls = new THREE.OrbitControls(camera, renderer.domElement);
// controls.enableDamping = true;
// controls.target.set(0, 1.5, 0);

/**
 * Lights
 */
scene.add(new THREE.AmbientLight(0xffffff, 0.8));

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x404040, 0.3);
hemiLight.position.set(0, 300, 0);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 4);
dirLight.position.set(5, 10, 5);
dirLight.castShadow = false;
scene.add(dirLight);

/**
 * A helper object we will "look at"
 */
const lookTarget = new THREE.Object3D();
scene.add(lookTarget);

/**
 * Load GLB
 */
const loader = new THREE.GLTFLoader();
const MODEL_URL = "https://assets.codepen.io/204808/computer_terminal.glb";

loader.load(
  MODEL_URL,
  (gltf) => {
    const model = gltf.scene;
    model.visible = false;
    scene.add(model);

    model.traverse((child) => {
      if (child.isMesh && child.material) {
        let m = child.material;
        if (m.isMeshStandardMaterial) {
          // m.metalness = 0; // avoid too-dark reflections
          // m.roughness = 0.7; // matte look
          m.transparent = true; // enable transparency
          // m.opacity = 0.9; // tweak this (0.0 = invisible, 1.0 = solid)
          m.depthWrite = false; // optional: avoids z-fighting for transparent objects
          m.needsUpdate = true;
        }
      }
    });

    const bbox = new THREE.Box3().setFromObject(model);
    const center = bbox.getCenter(new THREE.Vector3());

    let originalFocus = center.clone();

    const originalPos = camera.position.clone(); // (0, 3, 4)
    const originalFov = camera.fov; // 60

    camera.lookAt(originalFocus);

    setupScrollCamera(model, waypoints, {
      originalPos,
      originalFocus,
      originalFov
    });

    // Finish progress UI + reveal
    progressEl.style.width = "100%";
    progressTextEl.textContent = "100%";

    // Show the model and hide the overlay on the next frame (smoother)
    requestAnimationFrame(() => {
      model.visible = true;
      loadingEl.classList.add("hidden");
    });
  },
  (xhr) => {
    // progress
    console.log(`Loaded ${((xhr.loaded / xhr.total) * 100).toFixed(0)}%`);
    if (xhr.lengthComputable) {
      const pct = Math.max(0, Math.min(100, (xhr.loaded / xhr.total) * 100));
      progressEl.style.width = `${pct.toFixed(0)}%`;
      progressTextEl.textContent = `${pct.toFixed(0)}%`;
    } else {
      // Fallback if total size is unknown: animate toward 90%
      const current = parseFloat(progressEl.style.width) || 0;
      const next = Math.min(90, current + 1);
      progressEl.style.width = `${next}%`;
      progressTextEl.textContent = `${next}%`;
    }
  },
  (err) => {
    console.error("Failed to load GLB:", err?.message || err);
    progressTextEl.textContent = "Error";
  }
);

/**
 * Render loop
 */
function render() {
  // controls.update();
  // camera.lookAt(lookTarget.position);
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(render);

/**
 * Resize handling
 */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/**
 * Waypoints
 */
const waypoints = [
  {
    label: "Keyboard",
    targetName: "keyboard",
    fallback: { x: 0, y: 0.3, z: 0.3 },
    theta: Math.PI * 0.15,
    phi: Math.PI * 0.35,
    radius: 4.0,
    fov: 20,
    duration: 1,
    hold: 1
  },
  {
    label: "Left Side",
    targetName: "leftside",
    fallback: { x: -0.3, y: 0.5, z: -0.2 },
    theta: Math.PI * 0.3,
    phi: Math.PI * 0.4,
    radius: 3.2,
    fov: 40,
    duration: 1,
    hold: 1
  },
  {
    label: "Front",
    targetName: "front",
    fallback: { x: 0.085, y: 0.6, z: 0 },
    theta: Math.PI * 0,
    phi: Math.PI * 0.5,
    radius: 2.6,
    fov: 45,
    duration: 1,
    hold: 1
  },
  {
    label: "Top",
    targetName: "top",
    fallback: { x: 0.085, y: 0.6, z: 0 },
    theta: Math.PI * 0,
    phi: Math.PI / 2 - 0.92,
    radius: 2.6,
    fov: 50,
    duration: 1,
    hold: 1
  },
  {
    label: "Right Side",
    targetName: "rightside",
    fallback: { x: 0.1, y: 0.6, z: 0.2 },
    theta: Math.PI * 1.7,
    phi: Math.PI * 0.4,
    radius: 2.8,
    fov: 42,
    duration: 1,
    hold: 1
  }
];

/**
 * Move camera
 */
function setupScrollCamera(model, waypoints, originals = {}) {
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const getWorldPosByName = (root, substr) => {
    const needle = (substr || "").toLowerCase();
    let out = null;
    root.traverse((ch) => {
      if (out || !ch.isMesh) return;
      const n = (ch.name || "").toLowerCase();
      if (n.includes(needle)) {
        out = new THREE.Vector3();
        ch.getWorldPosition(out);
      }
    });
    return out;
  };
  const normalizeAngle = (a) => {
    const TWO_PI = Math.PI * 2;
    a = a % TWO_PI;
    return a < -Math.PI ? a + TWO_PI : a > Math.PI ? a - TWO_PI : a;
  };

  // Fallbacks for originals if not provided
  const originalPos = originals.originalPos
    ? originals.originalPos.clone()
    : camera.position.clone();
  const originalFocus = originals.originalFocus
    ? originals.originalFocus.clone()
    : lookTarget?.position?.clone?.() ?? center.clone();
  const originalFov = originals.originalFov ?? camera.fov;

  // Resolve waypoint targets (world space)
  const resolved = waypoints.map((w) => {
    let target = null;
    if (w.targetName) target = getWorldPosByName(model, w.targetName);
    if (!target && w.fallback)
      target = new THREE.Vector3(w.fallback.x, w.fallback.y, w.fallback.z);
    if (!target) target = center.clone();
    return {
      label: w.label || "",
      focus: target,
      theta: w.theta,
      phi: clamp(w.phi, 0.05, Math.PI - 0.05),
      radius: Math.max(0.1, w.radius),
      fov: w.fov ?? camera.fov,
      duration: w.duration ?? 1
    };
  });

  // Start from the true original view
  const startFocus = originalFocus.clone();
  const startOffset = new THREE.Vector3().subVectors(originalPos, startFocus);
  const startSph = new THREE.Spherical().setFromVector3(startOffset);
  const startState = {
    theta: normalizeAngle(startSph.theta),
    phi: clamp(startSph.phi, 0.1, Math.PI - 0.1),
    radius: Math.max(0.1, startSph.radius),
    fov: originalFov
  };

  // Mutable state
  const camState = { ...startState };
  const focusState = { x: startFocus.x, y: startFocus.y, z: startFocus.z };

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: document.body,
      start: "top top",
      end: "+=30000",
      scrub: 1,
      markers: true
    },
    onUpdate: () => {
      const focusV3 = new THREE.Vector3(
        focusState.x,
        focusState.y,
        focusState.z
      );
      const pos = new THREE.Vector3().setFromSpherical(
        new THREE.Spherical(camState.radius, camState.phi, camState.theta)
      );
      camera.position.copy(focusV3).add(pos);
      camera.fov = camState.fov;
      camera.updateProjectionMatrix();
      camera.lookAt(focusV3);
      if (lookTarget) lookTarget.position.copy(focusV3);
    }
  });

  // Waypoints (cam + focus in parallel)
  resolved.forEach((p) => {
    tl.to(camState, {
      theta: normalizeAngle(p.theta),
      phi: p.phi,
      radius: p.radius,
      fov: p.fov,
      duration: p.duration,
      ease: "none"
    }).to(
      focusState,
      {
        x: p.focus.x,
        y: p.focus.y,
        z: p.focus.z,
        duration: p.duration,
        ease: "none"
      },
      "<"
    );

    // HOLD at this point
    const holdDur = p.hold ?? 0.3; // default hold if not provided
    if (holdDur > 0) {
      tl.to(camState, {
        // no change, but consumes timeline time
        theta: "+=0",
        phi: "+=0",
        radius: "+=0",
        fov: "+=0",
        duration: holdDur,
        ease: "none"
      }).to(
        focusState,
        {
          x: "+=0",
          y: "+=0",
          z: "+=0",
          duration: holdDur,
          ease: "none"
        },
        "<"
      );
    }
  });

  // Return to originals
  tl.to(camState, {
    theta: 0.35,
    phi: 1.04,
    radius: 7,
    fov: 60,
    duration: 1.0,
    ease: "none"
  }).to(
    focusState,
    {
      x: originalFocus.x,
      y: originalFocus.y,
      z: originalFocus.z,
      duration: 1.0,
      ease: "none"
    },
    "<"
  );
}
