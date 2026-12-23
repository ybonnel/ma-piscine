import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { GLTFExporter } from '../vendor/GLTFExporter.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { PLYLoader } from '../vendor/PLYLoader.js';
import { buildPoolScene } from './scene.js';

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 160);
camera.position.set(-7.8, 4.6, -9.2);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.025;
controls.minDistance = 2.0;
controls.maxDistance = 42.0;
controls.target.set(1.5, 0.8, 0.8);
controls.update();

// Lighting
const hemiLight = new THREE.HemisphereLight(0xdbe8f5, 0x6b5c49, 0.95);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff5e4, 1.8);
sunLight.position.set(12, 16, 8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 55;
const d = 18;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// Build architectural scene
const poolScene = buildPoolScene(scene);

// Atmosphere / time-of-day controller
let weatherMode = 'summer'; // 'summer' | 'winter'
let currentHour = 14.5;

function updateAtmosphere() {
  const h = currentHour;
  // Sun elevation curve: 6h = 0, 13h = peak, 20h = 0
  const sunAngle = ((h - 6) / 14) * Math.PI;
  const elev = Math.sin(sunAngle);
  const horiz = Math.cos(sunAngle);

  sunLight.position.set(horiz * 22, Math.max(0.5, elev * 22), 10 - horiz * 6);

  const isNight = h < 6.5 || h > 19.8;
  const duskFactor = isNight
    ? 1.0
    : h > 18.0
    ? (h - 18.0) / 1.8
    : h < 7.8
    ? (7.8 - h) / 1.3
    : 0.0;

  poolScene.setNightIntensity(duskFactor);

  if (weatherMode === 'winter' && duskFactor < 0.7) {
    // Overcast winter sky faithful to the user's December photos
    const skyCol = new THREE.Color(0xcbd3dc).lerp(new THREE.Color(0x131b2b), duskFactor);
    scene.background = skyCol;
    scene.fog = new THREE.Fog(skyCol, 28, 78);
    sunLight.color.setHex(0xf2f4f7);
    sunLight.intensity = Math.max(0.15, 0.95 * (1 - duskFactor * 0.85));
    hemiLight.color.setHex(0xd8e0ea);
    hemiLight.intensity = Math.max(0.2, 1.05 * (1 - duskFactor * 0.75));
  } else {
    // Sunny summer sky with golden hour / night transition
    const daySky = new THREE.Color(0x7ec0ee);
    const sunsetSky = new THREE.Color(0xe8905e);
    const nightSky = new THREE.Color(0x0d1526);

    let skyCol;
    if (duskFactor < 0.5) {
      skyCol = daySky.clone().lerp(sunsetSky, duskFactor * 2);
    } else {
      skyCol = sunsetSky.clone().lerp(nightSky, (duskFactor - 0.5) * 2);
    }
    scene.background = skyCol;
    scene.fog = new THREE.Fog(skyCol, 34, 88);

    const sunColor = new THREE.Color(0xfff6e5).lerp(new THREE.Color(0xff8c42), Math.min(1, duskFactor * 1.4));
    sunLight.color.copy(sunColor);
    sunLight.intensity = Math.max(0.08, 2.2 * Math.max(0, elev) * (1 - duskFactor * 0.6));
    hemiLight.color.copy(skyCol).lerp(new THREE.Color(0xffffff), 0.35);
    hemiLight.intensity = Math.max(0.18, 0.85 * (1 - duskFactor * 0.7));
  }
}

// Camera presets
const PRESETS = {
  overview: { pos: [-7.8, 4.6, -9.2], target: [1.5, 0.8, 0.8], photo: null, label: 'Vue 3/4' },
  aerial: { pos: [-1.0, 18.5, -9.5], target: [1.2, 0.0, 1.2], photo: null, label: 'Plan aérien' },
  pergola: { pos: [4.9, 1.55, 2.6], target: [-0.5, 0.7, -1.8], photo: null, label: 'Sous pergola' },
  photo1: { pos: [-4.2, 1.65, 5.2], target: [0.4, 1.0, -5.5], photo: './photos/photo1.jpg', label: 'Angle Photo 1' },
  photo2: { pos: [-3.2, 1.65, -5.8], target: [-2.2, 1.1, 8.8], photo: './photos/photo2.jpg', label: 'Angle Photo 2' },
  photo3: { pos: [-2.6, 1.65, -6.5], target: [2.2, 1.1, 3.8], photo: './photos/photo3.jpg', label: 'Angle Photo 3' },
  photo6: { pos: [-2.5, 1.55, 8.6], target: [3.5, 1.2, 3.2], photo: './photos/photo6.jpg', label: 'Angle Photo 6' },
  photo7: { pos: [-3.6, 1.65, 6.2], target: [2.5, 1.0, 0.6], photo: './photos/photo7.jpg', label: 'Angle Photo 7' },
  photo8: { pos: [-4.2, 1.65, 4.5], target: [0.8, 1.0, -5.0], photo: './photos/photo8.jpg', label: 'Angle Photo 8' },
};

let camAnim = null;
function goToPreset(key) {
  const p = PRESETS[key];
  if (!p) return;
  camAnim = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...p.pos),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...p.target),
    t: 0,
  };
  // Update active button state
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === key);
  });
  // Update photo comparison widget
  const photoBox = document.getElementById('photo-compare');
  const photoImg = document.getElementById('photo-compare-img');
  const photoLabel = document.getElementById('photo-compare-label');
  if (p.photo) {
    photoImg.src = p.photo;
    photoLabel.textContent = p.label + ' (originale)';
    photoBox.classList.remove('hidden');
  } else {
    photoBox.classList.add('hidden');
  }
}

// UI Bindings
const coverSlider = document.getElementById('cover-slider');
const coverVal = document.getElementById('cover-val');
const btnToggleCover = document.getElementById('btn-toggle-cover');
let targetCover = 0;
let currentCover = 0;

coverSlider.addEventListener('input', () => {
  targetCover = Number(coverSlider.value) / 100;
  coverVal.textContent = `${coverSlider.value} %`;
});

btnToggleCover.addEventListener('click', () => {
  targetCover = targetCover < 0.5 ? 1 : 0;
  coverSlider.value = String(Math.round(targetCover * 100));
  coverVal.textContent = `${coverSlider.value} %`;
});

// Ground mode
document.getElementById('btn-ground-earth').addEventListener('click', (e) => {
  poolScene.setGroundMode('earth');
  e.target.classList.add('active');
  document.getElementById('btn-ground-lawn').classList.remove('active');
});
document.getElementById('btn-ground-lawn').addEventListener('click', (e) => {
  poolScene.setGroundMode('lawn');
  e.target.classList.add('active');
  document.getElementById('btn-ground-earth').classList.remove('active');
});

// Weather mode
document.getElementById('btn-weather-winter').addEventListener('click', (e) => {
  weatherMode = 'winter';
  e.target.classList.add('active');
  document.getElementById('btn-weather-summer').classList.remove('active');
  updateAtmosphere();
});
document.getElementById('btn-weather-summer').addEventListener('click', (e) => {
  weatherMode = 'summer';
  e.target.classList.add('active');
  document.getElementById('btn-weather-winter').classList.remove('active');
  updateAtmosphere();
});

// Time of day
const hourSlider = document.getElementById('hour-slider');
const hourVal = document.getElementById('hour-val');
hourSlider.addEventListener('input', () => {
  currentHour = Number(hourSlider.value);
  const hh = Math.floor(currentHour);
  const mm = Math.round((currentHour - hh) * 60);
  hourVal.textContent = `${String(hh).padStart(2, '0')}h${String(mm).padStart(2, '0')}`;
  updateAtmosphere();
});

// Feature toggles
document.getElementById('chk-furniture').addEventListener('change', (e) => {
  poolScene.furnitureGroup.visible = e.target.checked;
});
document.getElementById('chk-shade').addEventListener('change', (e) => {
  poolScene.wisteriaGroup.visible = e.target.checked;
});
document.getElementById('chk-dims').addEventListener('change', (e) => {
  poolScene.dimensionsGroup.visible = e.target.checked;
});

// Camera presets buttons
document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => goToPreset(btn.dataset.preset));
});

// Panel collapse toggle
const panel = document.getElementById('control-panel');
document.getElementById('btn-collapse').addEventListener('click', () => {
  panel.classList.toggle('collapsed');
});

// Close photo compare
document.getElementById('btn-close-photo').addEventListener('click', () => {
  document.getElementById('photo-compare').classList.add('hidden');
});

// =========================================================================
// 3D MODE SWITCHER: Architectural vs AI Photorealistic Mesh vs Point Cloud
// =========================================================================
const reconStatus = document.getElementById('recon-status');
const archControls = document.getElementById('arch-controls');
const reconControls = document.getElementById('recon-controls');
const pointSizeWrap = document.getElementById('point-size-wrap');
const cameraBar = document.getElementById('camera-bar');

let reconMeshGroup = null;
let reconPointsObj = null;
let reconPointsMat = null;
let activeMode = 'arch';

function setActiveModeButtons(mode) {
  document.getElementById('btn-mode-arch').classList.toggle('active', mode === 'arch');
  document.getElementById('btn-mode-mesh').classList.toggle('active', mode === 'mesh');
  document.getElementById('btn-mode-ply').classList.toggle('active', mode === 'ply');
}

function frameReconCamera() {
  camAnim = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(10.5, 6.8, 10.5),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(0, 1.0, 0),
    t: 0,
  };
}

function switchMode(mode) {
  activeMode = mode;
  setActiveModeButtons(mode);
  const isArch = mode === 'arch';
  poolScene.root.visible = isArch;
  archControls.style.display = isArch ? 'flex' : 'none';
  reconControls.style.display = isArch ? 'none' : 'flex';
  pointSizeWrap.style.display = mode === 'ply' ? 'block' : 'none';
  cameraBar.style.display = isArch ? 'flex' : 'none';
  if (!isArch) {
    document.getElementById('photo-compare').classList.add('hidden');
    scene.background = new THREE.Color(0x162033);
    scene.fog = null;
  } else {
    updateAtmosphere();
    goToPreset('overview');
  }

  if (reconMeshGroup) reconMeshGroup.visible = mode === 'mesh';
  if (reconPointsObj) reconPointsObj.visible = mode === 'ply';

  if (mode === 'mesh') {
    if (!reconMeshGroup) {
      reconStatus.textContent = 'Chargement du maillage IA (11 Mo)...';
      const loader = new GLTFLoader();
      loader.load(
        './recon_mesh_web.glb',
        (gltf) => {
          reconMeshGroup = gltf.scene;
          reconMeshGroup.traverse((child) => {
            if (child.isMesh) {
              // Use unlit vertex colors so original photograph tones render crisply
              child.material = new THREE.MeshBasicMaterial({
                vertexColors: true,
                side: THREE.DoubleSide,
              });
            }
          });
          scene.add(reconMeshGroup);
          reconMeshGroup.visible = activeMode === 'mesh';
          reconStatus.textContent = 'Maillage 3D IA chargé (529k triangles)';
          frameReconCamera();
        },
        undefined,
        (err) => {
          console.error(err);
          reconStatus.textContent = 'Erreur chargement maillage IA';
        }
      );
    } else {
      reconStatus.textContent = 'Maillage 3D IA (8 photos)';
      frameReconCamera();
    }
  } else if (mode === 'ply') {
    if (!reconPointsObj) {
      reconStatus.textContent = 'Chargement du nuage de points (8 Mo)...';
      const loader = new PLYLoader();
      loader.load(
        './recon_pointcloud.ply',
        (geometry) => {
          reconPointsMat = new THREE.PointsMaterial({
            size: Number(document.getElementById('pt-size-slider').value),
            vertexColors: true,
            sizeAttenuation: true,
          });
          reconPointsObj = new THREE.Points(geometry, reconPointsMat);
          scene.add(reconPointsObj);
          reconPointsObj.visible = activeMode === 'ply';
          reconStatus.textContent = `Nuage de points IA (${geometry.attributes.position.count.toLocaleString('fr-FR')} pts)`;
          frameReconCamera();
        },
        undefined,
        (err) => {
          console.error(err);
          reconStatus.textContent = 'Erreur chargement nuage de points';
        }
      );
    } else {
      reconStatus.textContent = 'Nuage de points IA (8 photos)';
      frameReconCamera();
    }
  } else {
    reconStatus.textContent = '';
  }
}

document.getElementById('btn-mode-arch').addEventListener('click', () => switchMode('arch'));
document.getElementById('btn-mode-mesh').addEventListener('click', () => switchMode('mesh'));
document.getElementById('btn-mode-ply').addEventListener('click', () => switchMode('ply'));

const ptSizeSlider = document.getElementById('pt-size-slider');
const ptSizeVal = document.getElementById('pt-size-val');
ptSizeSlider.addEventListener('input', () => {
  const val = Number(ptSizeSlider.value);
  ptSizeVal.textContent = val.toFixed(3);
  if (reconPointsMat) reconPointsMat.size = val;
});

// GLB Export
document.getElementById('btn-export-glb').addEventListener('click', () => {
  const status = document.getElementById('export-status');
  status.textContent = 'Export GLB en cours...';
  const exporter = new GLTFExporter();
  exporter.parse(
    poolScene.root,
    (result) => {
      const blob = new Blob([result], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'piscine-terrasse-4x9m.glb';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = 'Fichier .GLB téléchargé !';
      setTimeout(() => (status.textContent = ''), 3500);
    },
    (err) => {
      console.error(err);
      status.textContent = 'Erreur export GLB';
    },
    { binary: true }
  );
});

// Initialize atmosphere & start animation loop
updateAtmosphere();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Smooth cover animation
  if (Math.abs(targetCover - currentCover) > 0.001) {
    currentCover += (targetCover - currentCover) * Math.min(1, dt * 4.5);
    poolScene.setCoverOpen(currentCover);
  }

  // Smooth camera transition
  if (camAnim) {
    camAnim.t = Math.min(1, camAnim.t + dt * 1.8);
    const ease = 1 - Math.pow(1 - camAnim.t, 3);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
    if (camAnim.t >= 1) camAnim = null;
  }

  // Animate water ripples when visible
  if (currentCover > 0.02) {
    poolScene.updateWater(elapsed);
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();
