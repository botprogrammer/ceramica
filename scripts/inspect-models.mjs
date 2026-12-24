// Prints bounds, materials, textures and variants of each glTF passed in.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { getBounds } from '@gltf-transform/core';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const file of process.argv.slice(2)) {
  const doc = await io.read(file);
  const root = doc.getRoot();
  const scene = root.getDefaultScene() || root.listScenes()[0];
  const b = getBounds(scene);
  const size = b.max.map((v, i) => (v - b.min[i]).toFixed(2));
  const tris = root.listMeshes().reduce((n, m) => n + m.listPrimitives().reduce((k, p) => k + (p.getIndices()?.getCount() ?? 0) / 3, 0), 0);
  console.log(`\n== ${file.split(/[\\/]/).pop()}  size(m) ${size.join(' x ')}  min ${b.min.map(v=>v.toFixed(2))}  tris ${tris}`);
  console.log('  ext:', root.listExtensionsUsed().map(e => e.extensionName).join(', '));
  for (const m of root.listMaterials()) {
    const c = m.getBaseColorFactor().map(v => v.toFixed(2)).join(',');
    console.log(`  mat "${m.getName()}" base[${c}] rough ${m.getRoughnessFactor()} metal ${m.getMetallicFactor()} map:${!!m.getBaseColorTexture()} alpha:${m.getAlphaMode()}`);
  }
  for (const t of root.listTextures()) {
    const s = t.getSize();
    console.log(`  tex "${t.getName() || t.getURI()}" ${s?.join('x')} ${t.getMimeType()} ${(t.getImage()?.byteLength / 1024).toFixed(0)}KB`);
  }
  const v = root.listExtensionsUsed().find(e => e.extensionName === 'KHR_materials_variants');
  if (v) console.log('  variants:', v.listVariants().map(x => x.getName()).join(' | '));
}
