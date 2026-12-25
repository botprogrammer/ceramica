// Every third-party asset in the build, with its licence and what we changed.
// All of them allow commercial use. CC BY 4.0 requires this credit and a note
// of changes; CC0 needs neither, but we credit everyone anyway.
// Checked against each source's licence file on 2026-12-24 (see docs/licences.md).
import type { Credit } from './types';

const KH = 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/';
const PH = 'https://polyhaven.com/a/';
const WEBP = 'Textures resized and converted to WebP; geometry simplified and quantised.';

export const credits: Credit[] = [
  { what: 'Glam Velvet Sofa', usedAs: 'Sofa', author: '© 2021 Wayfair, LLC (Eric Chadwick)', licence: 'CC BY 4.0', source: KH + 'GlamVelvetSofa', changes: 'Champagne variant kept; fabric recoloured deep green; feet recoloured brass. ' + WEBP },
  { what: 'Sheen Chair', usedAs: 'Armchair', author: '© 2020 Wayfair, LLC (Eric Chadwick)', licence: 'CC0 1.0', source: KH + 'SheenChair', changes: 'Mango Velvet variant recoloured caramel, its colour map removed; label removed. ' + WEBP },
  { what: 'Diffuse Transmission Plant', usedAs: 'Corner plant', author: '© 2024 Darmstadt Graphics Group GmbH (Eric Chadwick); original plant by Rico Cilliers, public domain', licence: 'CC BY 4.0', source: KH + 'DiffuseTransmissionPlant', changes: 'Butterfly and fireflies removed; soil simplified. ' + WEBP },
  { what: 'Glass Vase with Flowers', usedAs: 'Flowers', author: 'Eric Chadwick (vase), Rico Cilliers (flowers), public domain', licence: 'CC0 1.0', source: KH + 'GlassVaseFlowers', changes: 'Glass drawn without refraction. ' + WEBP },
  { what: 'Modern Wooden Cabinet', usedAs: 'Teak console', author: 'Patrik Pangerl, Poly Haven', licence: 'CC0 1.0', source: PH + 'modern_wooden_cabinet', changes: WEBP },
  { what: 'Modern Coffee Table 01', usedAs: 'Coffee table', author: 'Amin, Poly Haven', licence: 'CC0 1.0', source: PH + 'modern_coffee_table_01', changes: WEBP },
  { what: 'Side Table Tall 01', usedAs: 'Side table', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'side_table_tall_01', changes: WEBP },
  { what: 'Brass Vase 01', usedAs: 'Tall brass vase', author: 'Rico Cilliers, Poly Haven', licence: 'CC0 1.0', source: PH + 'brass_vase_01', changes: WEBP },
  { what: 'Brass Pot 01', usedAs: 'Brass pot (also in the kitchen)', author: 'Rico Cilliers, Poly Haven', licence: 'CC0 1.0', source: PH + 'brass_pot_01', changes: 'Shown smaller. ' + WEBP },
  { what: 'Brass Diya Lantern', usedAs: 'Lantern on the side table', author: 'Bhargav Kubal, Poly Haven', licence: 'CC0 1.0', source: PH + 'brass_diya_lantern', changes: WEBP },
  { what: 'Carved Wooden Elephant', usedAs: 'Elephant on the console', author: 'Greg Zaal, Poly Haven', licence: 'CC0 1.0', source: PH + 'carved_wooden_elephant', changes: 'Shown larger. ' + WEBP },
  { what: 'Ceramic Vase 02', usedAs: 'Cream vase', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'ceramic_vase_02', changes: WEBP },
  { what: 'Hanging Picture Frame 02', usedAs: 'Picture frame', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'hanging_picture_frame_02', changes: 'Frame recoloured brass; photo replaced by an original artwork made for Ceramica. ' + WEBP },
  { what: 'Throw Pillows 01', usedAs: 'Cushions', author: 'Serhii Khromov, Poly Haven', licence: 'CC0 1.0', source: PH + 'throw_pillows_01', changes: 'Fabric tinted ochre. ' + WEBP },
  { what: 'Modern Arm Chair 01', usedAs: 'Teak armchair (Spacious, Grand)', author: 'Vibrant Nordic, Poly Haven', licence: 'CC0 1.0', source: PH + 'modern_arm_chair_01', changes: 'Black leather cushions recoloured ivory, their colour map removed. ' + WEBP },
  { what: 'Mid Century Lounge Chair', usedAs: 'Lounge chair (Grand)', author: 'Kuutti Siitonen, Poly Haven', licence: 'CC0 1.0', source: PH + 'mid_century_lounge_chair', changes: WEBP },
  { what: 'Round Wooden Table 02', usedAs: 'Breakfast table (Grand)', author: 'Ulan Cabanilla, Poly Haven', licence: 'CC0 1.0', source: PH + 'round_wooden_table_02', changes: WEBP },
  { what: 'Dining Chair 02', usedAs: 'Breakfast chairs (Grand)', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'dining_chair_02', changes: WEBP },
  { what: 'Potted Plant 02', usedAs: 'Terracotta plant (Spacious, Grand, kitchen)', author: 'Rico Cilliers, Poly Haven', licence: 'CC0 1.0', source: PH + 'potted_plant_02', changes: WEBP },
  { what: 'Brass Vase 02', usedAs: 'Brass jug (Grand, kitchen)', author: 'Rico Cilliers, Poly Haven', licence: 'CC0 1.0', source: PH + 'brass_vase_02', changes: WEBP },
  { what: 'Ceramic Vase 03', usedAs: 'Marble vase (Grand)', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'ceramic_vase_03', changes: WEBP },
  { what: 'Side Table 01', usedAs: 'Low table (Grand, bathroom)', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'side_table_01', changes: WEBP },
  { what: 'Marble 019', usedAs: 'Sample tile (six faces cut from one scan)', author: 'Lennart Demes, ambientCG', licence: 'CC0 1.0', source: 'https://ambientcg.com/view?id=Marble019', changes: 'Cut into six 600 × 1200 mm faces and converted to WebP. Colour not changed. Raised veins for the carving finish traced from it.' },
  { what: 'Travertine 014', usedAs: 'Sample tile (two faces cut from one scan)', author: 'Lennart Demes, ambientCG', licence: 'CC0 1.0', source: 'https://ambientcg.com/view?id=Travertine014', changes: 'Cut into two 600 × 1200 mm faces and converted to WebP. Colour and heights not changed; made rougher.' },
  { what: 'Wood 083 B', usedAs: 'Sample tile Rovere Oak (ten planks cut from one scan)', author: 'Lennart Demes, ambientCG', licence: 'CC0 1.0', source: 'https://ambientcg.com/view?id=Wood083B', changes: 'Cut into ten 200 × 1200 mm planks, made darker and greyer (smoked oak), and converted to WebP.' },
  { what: 'Potted Plant 01', usedAs: 'Plant (Japandi)', author: 'Rico Cilliers, Poly Haven', licence: 'CC0 1.0', source: PH + 'potted_plant_01', changes: 'Terracotta pot recoloured stone grey. ' + WEBP },
  { what: 'Wicker Basket 02', usedAs: 'Basket (Japandi)', author: 'Kuutti Siitonen, Poly Haven', licence: 'CC0 1.0', source: PH + 'wicker_basket_02', changes: 'Made a little less orange. ' + WEBP },
  { what: 'Ceramic Vase 04', usedAs: 'Vase on the round table (Japandi)', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'ceramic_vase_04', changes: WEBP },
  { what: 'Marble 002', usedAs: 'Sample tile "Nero Oro" (six faces cut from one scan) and black marble table tops', author: 'Lennart Demes, ambientCG', licence: 'CC0 1.0', source: 'https://ambientcg.com/view?id=Marble002', changes: 'Pale veins recoloured gold and the black ground made darker and calmer; turned, cut into six 600 × 1200 mm faces and converted to WebP.' },
  { what: 'Marble 014', usedAs: 'Ivory marble table tops (Dark Luxury)', author: 'Lennart Demes, ambientCG', licence: 'CC0 1.0', source: 'https://ambientcg.com/view?id=Marble014', changes: 'Resized and converted to WebP.' },
  { what: 'Horse Head', usedAs: 'Bronze horse (Dark Luxury)', author: 'Tina, Poly Haven', licence: 'CC0 1.0', source: PH + 'horse_head', changes: WEBP },
  { what: 'Brass Goblets', usedAs: 'Goblets (Dark Luxury)', author: 'Tina, Poly Haven', licence: 'CC0 1.0', source: PH + 'brass_goblets', changes: 'Shown smaller. ' + WEBP },
  { what: 'Wine Bottles 01', usedAs: 'Wine in the bar cabinet (Dark Luxury)', author: 'Rico Cilliers, Jurita Burger, Poly Haven', licence: 'CC0 1.0', source: PH + 'wine_bottles_01', changes: WEBP },
  { what: 'Pachira Aquatica 01', usedAs: 'Tree in a pot (Dark Luxury)', author: 'Rob Tuytel, Rico Cilliers, Poly Haven', licence: 'CC0 1.0', source: PH + 'pachira_aquatica_01', changes: 'One plant of the set, in a pot of our own. ' + WEBP },
  { what: 'Chess Set', usedAs: 'Chess set (Dark Luxury)', author: 'Riley Queen, Poly Haven', licence: 'CC0 1.0', source: PH + 'chess_set', changes: 'Shown smaller. ' + WEBP },
  // Design 4, Coastal
  { what: 'Ceramic Vase 04', usedAs: 'White jug (Coastal)', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'ceramic_vase_04', changes: WEBP },
  { what: 'Ceramic Vase 01', usedAs: 'White carafe (Coastal)', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'ceramic_vase_01', changes: 'Sometimes shown smaller. ' + WEBP },
  { what: 'Antique Ceramic Vase 01', usedAs: 'Blue and white vase (Coastal)', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'antique_ceramic_vase_01', changes: WEBP },
  { what: 'Wicker Basket 02', usedAs: 'Basket in the niche (Coastal)', author: 'Kuutti Siitonen, Poly Haven', licence: 'CC0 1.0', source: PH + 'wicker_basket_02', changes: WEBP },
  { what: 'Potted Plant 01', usedAs: 'Plant in a clay pot (Coastal)', author: 'Rico Cilliers, Poly Haven', licence: 'CC0 1.0', source: PH + 'potted_plant_01', changes: WEBP },
  { what: 'Potted Plant 04', usedAs: 'Small plant (Coastal)', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'potted_plant_04', changes: WEBP },
  { what: 'Pachira Aquatica 01', usedAs: 'Large plant (Coastal)', author: 'Rob Tuytel, Rico Cilliers, Poly Haven', licence: 'CC0 1.0', source: PH + 'pachira_aquatica_01', changes: 'One of its four plants kept, and put in a pot of our own. ' + WEBP },
  { what: 'Thompsons Beach Overlook HDRI', usedAs: 'The sea outside the windows (Coastal)', author: 'Dario Barresi, Poly Haven', licence: 'CC0 1.0', source: PH + 'thompsons_beach_overlook', changes: 'Tonemapped image cropped to the band round the horizon and resized to 4096 px; the quarter with open sea is repeated all the way round.' },
  { what: 'Terrazzo 013', usedAs: 'Sample tile (four faces made from one scan)', author: 'Lennart Demes, ambientCG', licence: 'CC0 1.0', source: 'https://ambientcg.com/view?id=Terrazzo013', changes: 'Four 600 × 600 mm faces made from one scan, its dark chips lightened and the whole a little darker, converted to WebP.' },
  { what: 'Ninomaru Teien HDRI', usedAs: 'Garden outside the window and its light', author: 'Greg Zaal, Poly Haven', licence: 'CC0 1.0', source: PH + 'ninomaru_teien', changes: 'HDR halved to 512 × 256 for light; tonemapped image resized to 2048 px for the view.' },

  // Design 5, Industrial (licence pages read on 2026-12-25)
  { what: 'Steel Frame Shelves 03', usedAs: 'Steel shelf (Industrial)', author: 'Ulan Cabanilla, Poly Haven', licence: 'CC0 1.0', source: PH + 'steel_frame_shelves_03', changes: WEBP },
  { what: 'Metal Stool 02', usedAs: 'Stool (Industrial)', author: 'Ulan Cabanilla, Poly Haven', licence: 'CC0 1.0', source: PH + 'metal_stool_02', changes: WEBP },
  { what: 'Hanging Industrial Lamp', usedAs: 'Hanging lamp (Industrial)', author: 'Kuutti Siitonen, Poly Haven', licence: 'CC0 1.0', source: PH + 'hanging_industrial_lamp', changes: 'Green enamel recoloured black. ' + WEBP },
  { what: 'Potted Plant 01', usedAs: 'Ivy (Industrial)', author: 'Rico Cilliers, Poly Haven', licence: 'CC0 1.0', source: PH + 'potted_plant_01', changes: 'Shown smaller in some rooms. ' + WEBP },
  { what: 'Potted Plant 04', usedAs: 'Aloe (Industrial)', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'potted_plant_04', changes: WEBP },
  { what: 'Pachira Aquatica 01', usedAs: 'Money tree (Industrial)', author: 'Rob Tuytel and Rico Cilliers, Poly Haven', licence: 'CC0 1.0', source: PH + 'pachira_aquatica_01', changes: 'One tree of the set, in a steel pot of our own. ' + WEBP },
  { what: 'Metal Jug', usedAs: 'Milk can (Industrial)', author: 'Anzor Lezhava, Poly Haven', licence: 'CC0 1.0', source: PH + 'metal_jug', changes: WEBP },
  { what: 'Wooden Bowl 01', usedAs: 'Wooden bowl (Industrial)', author: 'Oliver Harries, Poly Haven', licence: 'CC0 1.0', source: PH + 'wooden_bowl_01', changes: WEBP },
  { what: 'Wooden Crate 01', usedAs: 'Wooden chest (Industrial)', author: 'James Ray Cock, Poly Haven', licence: 'CC0 1.0', source: PH + 'wooden_crate_01', changes: WEBP },
  { what: 'Vintage Video Camera', usedAs: 'Old film camera (Industrial)', author: 'James Ray Cock and Jenelle van Heerden, Poly Haven', licence: 'CC0 1.0', source: PH + 'vintage_video_camera', changes: 'Shown larger. ' + WEBP },
  { what: 'Industrial Pipe Lamp', usedAs: 'Bedside lamp (Industrial)', author: 'Mateusz Sadek, Poly Haven', licence: 'CC0 1.0', source: PH + 'industrial_pipe_lamp', changes: WEBP },
  { what: 'Industrial Wall Lamp', usedAs: 'Bathroom lamp (Industrial)', author: 'Kuutti Siitonen, Poly Haven', licence: 'CC0 1.0', source: PH + 'industrial_wall_lamp', changes: WEBP },
  { what: 'Metal Stool 03', usedAs: 'Bar stool (Industrial)', author: 'Flo Tasser, Poly Haven', licence: 'CC0 1.0', source: PH + 'metal_stool_03', changes: WEBP },
  { what: 'Concrete 012', usedAs: 'Sample tile (four faces cut from one scan)', author: 'Lennart Demes, ambientCG', licence: 'CC0 1.0', source: 'https://ambientcg.com/view?id=Concrete012', changes: 'Cut into four 1200 × 1200 mm faces, made lighter and greyer, converted to WebP.' },
  { what: 'Concrete 006', usedAs: 'Concrete walls and ceiling (Industrial)', author: 'Lennart Demes, ambientCG', licence: 'CC0 1.0', source: 'https://ambientcg.com/view?id=Concrete006', changes: 'Formwork joints, tie holes and stains added; tinted; relief made much flatter.' },
  { what: 'Bricks 094', usedAs: 'Brick wall (Industrial)', author: 'Lennart Demes, ambientCG', licence: 'CC0 1.0', source: 'https://ambientcg.com/view?id=Bricks094', changes: 'Colours made quieter, joints shaded.' },
  { what: 'Leather 028', usedAs: 'Leather sofas, chair and bed (Industrial)', author: 'Lennart Demes, ambientCG', licence: 'CC0 1.0', source: 'https://ambientcg.com/view?id=Leather028', changes: 'Its grain, on our own cognac colour.' },
  { what: 'Leather 033 A', usedAs: 'Leather sofas, chair and bed (Industrial)', author: 'Lennart Demes, ambientCG', licence: 'CC0 1.0', source: 'https://ambientcg.com/view?id=Leather033A', changes: 'Its cracks, on our own cognac colour.' },
];

/** What we made ourselves, in `scripts/own-models`: no licence to follow, listed so that nothing on screen goes unexplained. */
export const ours =
  'The oak sofas, beds, wardrobes, bedside tables, table and hanging lamps, bench and stools, the bathroom and kitchen fittings (cabinets, islands, basins, baths, taps, toilet, shower, mirrors, wall lamps, hobs, hoods, ovens, shelves, towels, doors and the small things on the counters), the teak, oak, walnut, cane, linen, wool, velvet, leather, paper, glaze and towel textures on them, and the artwork in the picture frames were made for Ceramica. So was everything in the Japandi, Dark Luxury, Coastal and Industrial rooms that is not listed here by name: the paper screens, slat walls and paper lamps; the velvet seats, walnut walls, drapes and gold lamps; the linen sofas, rattan chairs, woven lamps and beams; and the leather sofas, steel furniture, pipes, radiators and lamps.';
  'The oak and leather sofas, beds, leather chairs, coffee table, radiators, pipes, ducts, joists and columns, books, wardrobe, clothes rail, lockers, bedside tables, floor, table and hanging lamps, bench and stools, the bathroom and kitchen fittings (cabinets, steel benches, island, basins, washstands, baths, taps, toilet, showers, screens, mirror, wall lamp, hob, range, fridge, hoods, ovens, shelves, pans, towels, doors and the small things on the counters), the teak, oak, reclaimed wood, cane, brushed steel, linen, wool and towel textures on them, and the artwork in the picture frames were made for Ceramica.';

/** Code and fonts shipped in the app. Full licence texts: licences/third-party.txt in the build. */
export const software: { name: string; licence: string; url: string }[] = [
  { name: 'three.js', licence: 'MIT', url: 'https://github.com/mrdoob/three.js' },
  { name: 'React', licence: 'MIT', url: 'https://github.com/facebook/react' },
  { name: 'react-three-fiber', licence: 'MIT', url: 'https://github.com/pmndrs/react-three-fiber' },
  { name: 'postprocessing', licence: 'Zlib', url: 'https://github.com/pmndrs/postprocessing' },
  { name: 'N8AO', licence: 'CC0 1.0', url: 'https://github.com/N8python/n8ao' },
  { name: 'Inter typeface (Rasmus Andersson)', licence: 'SIL Open Font Licence 1.1', url: 'https://github.com/rsms/inter' },
  { name: 'Fraunces typeface (Undercase Type)', licence: 'SIL Open Font Licence 1.1', url: 'https://github.com/undercasetype/Fraunces' },
];
