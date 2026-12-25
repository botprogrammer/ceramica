// Downloads the original, unoptimised source assets into assets-src/ (git-ignored).
// Run once on a fresh clone: `node scripts/fetch-sources.mjs`, then `npm run assets`.
// Files that already exist are skipped. Licences: see src/data/credits.ts.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const OUT = path.resolve('assets-src');
const KHRONOS = 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models';
const khronos = ['GlamVelvetSofa', 'SheenChair', 'DiffuseTransmissionPlant', 'GlassVaseFlowers'];
const polyhaven = [
  'modern_wooden_cabinet', 'modern_coffee_table_01', 'side_table_tall_01', 'brass_vase_01', 'brass_pot_01',
  'brass_diya_lantern', 'carved_wooden_elephant', 'throw_pillows_01', 'ceramic_vase_02', 'hanging_picture_frame_02',
  // Part 3: the bigger rooms
  'modern_arm_chair_01', 'mid_century_lounge_chair', 'round_wooden_table_02', 'dining_chair_02',
  'potted_plant_02', 'brass_vase_02', 'ceramic_vase_03', 'side_table_01',
  // Design 2, Japandi
  'potted_plant_01', 'wicker_basket_02', 'ceramic_vase_04',
  // Design 5, Industrial (pachira_aquatica_01 goes into our own pot: scripts/own-models/industrial.py)
  'steel_frame_shelves_03', 'metal_stool_02', 'hanging_industrial_lamp',
  'potted_plant_01', 'potted_plant_04', 'metal_jug', 'wooden_bowl_01', 'wooden_crate_01',
  'vintage_video_camera', 'pachira_aquatica_01', 'industrial_pipe_lamp', 'industrial_wall_lamp', 'metal_stool_03',
];

async function get(url, file) {
  if (fs.existsSync(file)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  console.log('got', path.relative(OUT, file));
}

for (const m of khronos) {
  await get(`${KHRONOS}/${m}/glTF-Binary/${m}.glb`, path.join(OUT, 'khronos', `${m}.glb`));
  await get(`${KHRONOS}/${m}/LICENSE.md`, path.join(OUT, 'khronos', `${m}.LICENSE.md`));
  await get(`${KHRONOS}/${m}/README.md`, path.join(OUT, 'khronos', `${m}.README.md`));
}

for (const id of polyhaven) {
  const dir = path.join(OUT, 'polyhaven', id);
  const files = await (await fetch(`https://api.polyhaven.com/files/${id}`)).json();
  const g = files.gltf['1k'].gltf;
  await get(g.url, path.join(dir, path.basename(g.url)));
  for (const [rel, v] of Object.entries(g.include ?? {})) await get(v.url, path.join(dir, rel));
  const info = path.join(dir, 'info.json');
  if (!fs.existsSync(info)) fs.writeFileSync(info, await (await fetch(`https://api.polyhaven.com/info/${id}`)).text());
}

// Sample tiles: ambientCG scans (CC0). A zip holds every map of one material.
// The oak scan shows 3.2 m of floor, so it needs 8K for the same sharpness.
const acg = path.join(OUT, 'ambientcg');
for (const [id, size] of [['Marble019', '4K'], ['Travertine014', '4K'], ['Wood083B', '8K'],
  // The last four are for our own Industrial models: walls and leather (scripts/own-models/industrial_textures.py).
  ['Concrete012', '4K'], ['Concrete006', '2K'], ['Bricks094', '2K'], ['Leather028', '2K'], ['Leather033A', '2K']]) {
  if (fs.existsSync(path.join(acg, `${id}_${size}-JPG_Color.jpg`))) continue;
  const zip = path.join(acg, `${id}_${size}-JPG.zip`);
  await get(`https://ambientcg.com/get?file=${id}_${size}-JPG.zip`, zip);
  // Windows' own tar.exe (bsdtar) reads zip files; GNU tar (e.g. Git Bash) does not.
  if (process.platform === 'win32') execFileSync('C:\\Windows\\System32\\tar.exe', ['-xf', zip, '-C', acg]);
  else execFileSync('unzip', ['-o', '-q', zip, '-d', acg]);
  fs.rmSync(zip);
}

// Garden seen through the window: Poly Haven "Ninomaru Teien" (CC0).
await get('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/ninomaru_teien_1k.hdr', path.join(OUT, 'hdri', 'ninomaru_teien_1k.hdr'));
await get('https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/ninomaru_teien.jpg', path.join(OUT, 'hdri', 'ninomaru_teien_tonemapped.jpg'));
console.log('sources ready');
