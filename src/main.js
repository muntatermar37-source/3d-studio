import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const mount = document.querySelector('#scene');
const loading = document.querySelector('#loading');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#171f31');

const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(4.2, 3.1, 6.2);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
mount.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.45, 0);
controls.minDistance = 3.2;
controls.maxDistance = 10;
controls.maxPolarAngle = Math.PI * 0.88;

scene.add(new THREE.HemisphereLight(0xdce7ff, 0x343044, 2.0));
const key = new THREE.DirectionalLight(0xffffff, 3.0);
key.position.set(4, 7, 5); key.castShadow = true; scene.add(key);
const fill = new THREE.DirectionalLight(0x879bff, 1.1); fill.position.set(-4, 3, -3); scene.add(fill);

const floor = new THREE.Mesh(new THREE.CircleGeometry(5, 64), new THREE.MeshStandardMaterial({color:0x202a40, roughness:.9}));
floor.rotation.x = -Math.PI/2; floor.position.y = -0.04; floor.receiveShadow = true; scene.add(floor);
const grid = new THREE.GridHelper(10, 20, 0x526080, 0x35415c); grid.position.y = -0.025; scene.add(grid);

const avatar = new THREE.Group(); scene.add(avatar);
const mats = {
  skin: new THREE.MeshStandardMaterial({color:'#d6a17d',roughness:.82}),
  hair: new THREE.MeshStandardMaterial({color:'#292633',roughness:.9}),
  outfit: new THREE.MeshStandardMaterial({color:'#5969d8',roughness:.72}),
  dark: new THREE.MeshStandardMaterial({color:'#252a3a',roughness:.85}),
  shoe: new THREE.MeshStandardMaterial({color:'#171a25',roughness:.8})
};
function capsule(parent, radius, length, material, pos, scale=[1,1,1]) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 6, 12), material);
  mesh.position.set(...pos); mesh.scale.set(...scale); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function sphere(parent, size, material, pos, scale=[1,1,1]) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 24, 18), material);
  mesh.position.set(...pos); mesh.scale.set(...scale); mesh.castShadow = true; parent.add(mesh); return mesh;
}
function buildAvatar(){
  avatar.clear();
  // Stylized, fully clothed placeholder mannequin; proportions are intentionally neutral.
  capsule(avatar,.19,.76,mats.outfit,[0,1.45,0],[1.18,1.05,.72]); // torso
  sphere(avatar,.2,mats.skin,[0,2.17,0],[.88,1.05,.9]); // head
  sphere(avatar,.205,mats.hair,[0,2.29,-.035],[.91,.66,.94]); // hair cap
  // side hair
  capsule(avatar,.07,.22,mats.hair,[-.18,2.12,-.015],[1,1,.9]);
  capsule(avatar,.07,.22,mats.hair,[.18,2.12,-.015],[1,1,.9]);
  // neck
  capsule(avatar,.075,.12,mats.skin,[0,2.0,0]);
  // arms
  capsule(avatar,.075,.53,mats.outfit,[-.31,1.48,0],[1,1,.95]).rotation.z=-.12;
  capsule(avatar,.075,.53,mats.outfit,[.31,1.48,0],[1,1,.95]).rotation.z=.12;
  sphere(avatar,.075,mats.skin,[-.34,1.12,.01]); sphere(avatar,.075,mats.skin,[.34,1.12,.01]);
  // legs and shoes
  capsule(avatar,.095,.72,mats.dark,[-.115,.58,0],[1,1,.95]);
  capsule(avatar,.095,.72,mats.dark,[.115,.58,0],[1,1,.95]);
  sphere(avatar,.105,mats.shoe,[-.115,.12,.09],[1, .55,1.65]);
  sphere(avatar,.105,mats.shoe,[.115,.12,.09],[1, .55,1.65]);
  // simple facial details
  const eyeMat = new THREE.MeshStandardMaterial({color:0x252331,roughness:.5});
  sphere(avatar,.018,eyeMat,[-.065,2.18,.177],[1,1,.55]);
  sphere(avatar,.018,eyeMat,[.065,2.18,.177],[1,1,.55]);
  const mouthMat = new THREE.MeshStandardMaterial({color:0x875b59});
  capsule(avatar,.009,.045,mouthMat,[0,2.105,.178],[1,1,.4]);
}
buildAvatar();
// Optional high-quality character asset: public/models/avatar.glb
const gltfLoader = new GLTFLoader();
gltfLoader.load('./models/avatar.glb', (gltf) => {
  avatar.clear();
  const model = gltf.scene;
  const bounds = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3(); bounds.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  model.scale.setScalar(2.35 / maxDim);
  const centered = new THREE.Box3().setFromObject(model);
  const center = centered.getCenter(new THREE.Vector3());
  model.position.sub(center); model.position.y += 1.18;
  model.traverse(node => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
  avatar.add(model); loading?.remove();
}, undefined, () => { loading?.remove(); });

function resize(){
  const w=mount.clientWidth, h=mount.clientHeight;
  camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h,false);
}
new ResizeObserver(resize).observe(mount); resize();
loading?.remove();

document.querySelector('#outfitColor').addEventListener('input', e=>mats.outfit.color.set(e.target.value));
document.querySelector('#hairColor').addEventListener('input', e=>mats.hair.color.set(e.target.value));
document.querySelector('#skinColor').addEventListener('input', e=>mats.skin.color.set(e.target.value));
document.querySelectorAll('[data-outfit]').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('[data-outfit]').forEach(b=>b.classList.remove('selected'));
  btn.classList.add('selected');
  const presets={casual:'#5969d8',formal:'#34394e',sport:'#278b78'};
  mats.outfit.color.set(presets[btn.dataset.outfit]);
  document.querySelector('#outfitColor').value=presets[btn.dataset.outfit];
}));
document.querySelector('#gridToggle').addEventListener('change',e=>grid.visible=e.target.checked);
document.querySelector('#lightToggle').addEventListener('change',e=>{key.intensity=e.target.checked?3:1.25;fill.intensity=e.target.checked?1.1:.25;});
document.querySelector('#resetView').addEventListener('click',()=>{
  camera.position.set(4.2,3.1,6.2); controls.target.set(0,1.45,0); controls.update();
});
document.querySelector('#randomize').addEventListener('click',()=>{
  const colors=['#5969d8','#278b78','#b56c91','#c18b43','#555d70','#8b72c8'];
  const pick=colors[Math.floor(Math.random()*colors.length)];
  mats.outfit.color.set(pick); document.querySelector('#outfitColor').value=pick;
  const hair=['#292633','#473126','#171923','#8a6a45'];
  const hc=hair[Math.floor(Math.random()*hair.length)];
  mats.hair.color.set(hc); document.querySelector('#hairColor').value=hc;
});
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}
animate();

const updateButton = document.querySelector('#checkUpdate');
const updateStatus = document.querySelector('#updateStatus');
const OWNER = 'muntatermar37-source', REPO = '3d-studio';
updateButton.addEventListener('click', async () => {
  updateButton.disabled = true; updateStatus.textContent = 'جاري الاتصال بـ GitHub وفحص آخر إصدار...';
  try {
    const response = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/releases/latest`, {headers:{Accept:'application/vnd.github+json'}});
    if (response.status === 404) throw new Error('لا يوجد Release منشور بعد يحتوي APK.');
    if (!response.ok) throw new Error(`تعذر الفحص (HTTP ${response.status}).`);
    const release = await response.json();
    const apk = (release.assets || []).find(a => a.name.toLowerCase().endsWith('.apk'));
    if (!apk) throw new Error('آخر إصدار لا يحتوي ملف APK.');
    updateStatus.textContent = `تم العثور على ${release.tag_name}، جاري فتح التنزيل...`;
    window.location.href = apk.browser_download_url;
  } catch (err) { updateStatus.textContent = err.message || 'تعذر الاتصال بـ GitHub.'; }
  finally { updateButton.disabled = false; }
});
