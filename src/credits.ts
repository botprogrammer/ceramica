// Every third-party asset in the build, with its licence and what we changed.
// CC BY 4.0 requires credit and a note of changes; CC0 needs neither, but we
// credit everyone anyway.
export type Credit = {
  what: string;
  used: string;
  author: string;
  licence: 'CC BY 4.0' | 'CC0 1.0';
  source: string;
  changes: string;
};

const CC_BY = 'CC BY 4.0' as const;
const CC0 = 'CC0 1.0' as const;
const KH = 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/';
const PH = 'https://polyhaven.com/a/';

export const CREDITS: Credit[] = [
  { what: 'Glam Velvet Sofa', used: 'Sofa', author: '© 2021 Wayfair, LLC', licence: CC_BY, source: KH + 'GlamVelvetSofa', changes: 'Champagne variant kept, fabric recoloured deep green, feet recoloured brass; textures resized and converted to WebP; geometry quantised.' },
  { what: 'Sheen Chair', used: 'Armchair', author: '© 2020 Wayfair, LLC', licence: CC0, source: KH + 'SheenChair', changes: 'Mango Velvet variant recoloured oatmeal; label removed; textures converted to WebP.' },
  { what: 'Diffuse Transmission Plant', used: 'Corner plant', author: '© 2024 Darmstadt Graphics Group GmbH; plant scan public domain (Poly Haven)', licence: CC_BY, source: KH + 'DiffuseTransmissionPlant', changes: 'Butterfly removed; textures resized and converted to WebP; geometry quantised.' },
  { what: 'Glass Vase with Flowers', used: 'Flowers on the coffee table', author: 'Public domain (Wayfair / Khronos)', licence: CC0, source: KH + 'GlassVaseFlowers', changes: 'Textures resized and converted to WebP.' },
  { what: 'Anisotropy Barn Lamp', used: 'Wall lamp above the console', author: '© 2023 Wayfair, LLC', licence: CC_BY, source: KH + 'AnisotropyBarnLamp', changes: 'Textures resized to 512 px and converted to WebP; geometry quantised.' },
  { what: 'Modern Wooden Cabinet', used: 'Teak console', author: 'Patrik Pangerl, Poly Haven', licence: CC0, source: PH + 'modern_wooden_cabinet', changes: 'Textures converted to WebP.' },
  { what: 'Modern Coffee Table 01', used: 'Coffee table', author: 'Amin, Poly Haven', licence: CC0, source: PH + 'modern_coffee_table_01', changes: 'Textures converted to WebP.' },
  { what: 'Side Table Tall 01', used: 'Side table', author: 'James Ray Cock, Poly Haven', licence: CC0, source: PH + 'side_table_tall_01', changes: 'Textures resized and converted to WebP.' },
  { what: 'Brass Vase 01', used: 'Tall brass vase', author: 'Rico Cilliers, Poly Haven', licence: CC0, source: PH + 'brass_vase_01', changes: 'Textures resized and converted to WebP.' },
  { what: 'Brass Pot 01', used: 'Brass pot', author: 'Rico Cilliers, Poly Haven', licence: CC0, source: PH + 'brass_pot_01', changes: 'Textures resized and converted to WebP; shown smaller.' },
  { what: 'Brass Diya Lantern', used: 'Lantern on the side table', author: 'Bhargav Kubal, Poly Haven', licence: CC0, source: PH + 'brass_diya_lantern', changes: 'Textures resized and converted to WebP.' },
  { what: 'Carved Wooden Elephant', used: 'Elephant on the console', author: 'Greg Zaal, Poly Haven', licence: CC0, source: PH + 'carved_wooden_elephant', changes: 'Textures resized and converted to WebP; shown larger.' },
  { what: 'Ceramic Vase 02', used: 'Cream vase', author: 'James Ray Cock, Poly Haven', licence: CC0, source: PH + 'ceramic_vase_02', changes: 'Textures resized and converted to WebP.' },
  { what: 'Hanging Picture Frame 02', used: 'Picture frame', author: 'James Ray Cock, Poly Haven', licence: CC0, source: PH + 'hanging_picture_frame_02', changes: 'Frame recoloured brass; photo replaced by an original artwork made for Ceramica.' },
  { what: 'Throw Pillows 01', used: 'Cushions', author: 'Serhii Khromov, Poly Haven', licence: CC0, source: PH + 'throw_pillows_01', changes: 'Textures converted to WebP.' },
  { what: 'Marble 019', used: 'Sample floor tile (six faces cut from one scan)', author: 'ambientCG (Lennart Demes)', licence: CC0, source: 'https://ambientcg.com/view?id=Marble019', changes: 'Cut into six 600 × 1200 mm faces and converted to WebP. Colour not changed.' },
  { what: 'Ninomaru Teien HDRI', used: 'Garden outside the window and its light', author: 'Greg Zaal, Poly Haven', licence: CC0, source: PH + 'ninomaru_teien', changes: '1K HDR used for light; tonemapped image resized to 2048 px for the view.' },
];

export const SOFTWARE = [
  ['three.js', 'MIT', 'https://github.com/mrdoob/three.js'],
  ['React', 'MIT', 'https://github.com/facebook/react'],
  ['react-three-fiber and drei', 'MIT', 'https://github.com/pmndrs/react-three-fiber'],
  ['postprocessing and N8AO', 'Zlib / CC0', 'https://github.com/pmndrs/postprocessing'],
  ['Inter and Fraunces typefaces', 'SIL Open Font Licence', 'https://fontsource.org'],
];
