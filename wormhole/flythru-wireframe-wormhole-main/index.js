import * as THREE from "three"
import { OrbitControls } from "jsm/controls/OrbitControls.js";
import { EffectComposer } from "jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "jsm/postprocessing/UnrealBloomPass.js";
import getStarfield from "../src/getStarfield.js";
import spline from "/wormhole/flythru-wireframe-wormhole-main/spline.js"

const w = window.innerWidth;
const h = window.innerHeight;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.06);
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
camera.position.z = 5;
const renderer = new THREE.WebGLRenderer({antialias: true});
renderer.setSize(w, h);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.03; 

const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(w, h),
  1.5,
  0.4,
  0.85
);
bloomPass.threshold = 0;
bloomPass.strength = 0.5;
bloomPass.radius = 0;

const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

const points = spline.getPoints(100);
const geometry = new THREE.BufferGeometry().setFromPoints(points);
const material = new THREE.LineBasicMaterial({color: 0x00ff00});
const line = new THREE.Line(geometry, material);
//scene.add(line);




const tubeGeo = new THREE.TubeGeometry(spline, 222, 0.65, 16, true);
const tubeMat = new THREE.MeshBasicMaterial({
color: 0xffffff,
//side: THREE.DoubleSide,
wireframe: true,
});
const tube = new THREE.Mesh(tubeGeo, tubeMat);
//scene.add(tube);

const edges = new THREE.EdgesGeometry(tubeGeo,0.2);
const lineMat = new THREE.LineBasicMaterial({ color: 0xff0000});
const tubeLines = new THREE.LineSegments(edges, lineMat);
scene.add(tubeLines); 

const stars = getStarfield({numStars: 5500});
scene.add(stars);

const numMoons = 55;
const load = new THREE.TextureLoader();
const moonGeometry = new THREE.IcosahedronGeometry(0.075, 2);
const moonTexture = load.load("../textures/06_moonmap4k.jpg");
const moonMaterial = new THREE.MeshStandardMaterial({
side: THREE.DoubleSide,
  map: moonTexture
});

const sunLight = new THREE.DirectionalLight(0xffffff, 2);
sunLight.position.set(-2, 0.5, 1.5);
scene.add(sunLight);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
scene.add(ambientLight);

for (let i = 0; i < numMoons; i += 1) {

  const moon = new THREE.Mesh(moonGeometry, moonMaterial);
  const p = (i / numMoons + Math.random() * 0.1) % 1;
  const pos = tubeGeo.parameters.path.getPointAt(p);
  pos.x += Math.random() - 0.4;
  pos.z += Math.random() - 0.4;
  moon.position.copy(pos);
  moon.rotation.set(
  Math.random() * Math.PI,
  Math.random() * Math.PI,
  Math.random() * Math.PI
  );

  scene.add(moon);
}

function updateCamera(t) {
  const time = t * 0.09;
  const looptime = 8 * 1000;
  const p = (time % looptime) / looptime;
  const pos = tubeGeo.parameters.path.getPoint(p);
  const lookAt = tubeGeo.parameters.path.getPoint((p + 0.03) % 1);
  camera.position.copy(pos);
  camera.lookAt(lookAt);
}

function animate(t = 0){
    requestAnimationFrame(animate);
    updateCamera(t);
    line.rotation.y = t * 0.0001;
    line.rotation.x = t * 0.0003;
    composer.render();
    controls.update();
}
animate();