# Ceramica PRD (the first one, for the visualiser only)

**The plan we follow now is [PRD.md](../PRD.md).** This one still describes how the visualiser itself works: rooms, tiles, finishes, the look.

Dec 24, 2026 · @Pranav

**Ceramica** is Italian for “ceramics”. It is a 3D tile visualiser for floors and walls.

**In one line:** pick a real tile, see it in a beautiful 3D room, walk around, and send an enquiry on WhatsApp.

## Where we are

| Part | What it covers | Status |
| --- | --- | --- |
| 1 | Living room look, glossy and matt, natural swipe controls | Done |
| 2 | Code quality, tests and licences | Done |
| 3 | Three room sizes and a better phone view | Done |
| 4A | Walking around by tapping the floor | Built, walking works on phone and laptop. Full test run needed before merge |
| 4B-1 | Satin, carving and textured finishes | Done. Full test run needed before merge |
| 4B-2 | Size, pattern, grout and tile photo upload | Done. Full laptop check needed before merge |
| 4B-3 | Wall tiles | Done, approved 25 Dec 2026. Laptop check (`npm run check`) still to run |
| 5 | Bathroom | Done, approved 25 Dec 2026. Laptop check (`npm run check`) still to run |
| 6 | Kitchen | Done, approved 25 Dec 2026. Laptop check (`npm run check`) still to run |
| 4C | Evening light | Done, approved 25 Dec 2026. Laptop check (`npm run check`) still to run |
| 6B | Bedroom, and every room in three sizes (12 views), with a new room switch | Done, approved 25 Dec 2026. Laptop check (`npm run check`) still to run |
| 7 | Tile count, WhatsApp enquiry, saved picture and share link | Next. The real catalogue waits for the factory’s files |

Moving furniture is postponed. Automatic GitHub checks and public hosting wait until closer to launch.

Travertine is only a placeholder for the textured finish, until the factory’s own tiles arrive.

## 1. The problem

A buyer sees a small tile sample or a catalogue photo and has to imagine a whole room. That leads to doubt, many back-and-forth messages and slow orders.

This is our assumption. Section 11 lists what to ask the tile factory before building the full version.

## 2. Who uses it

| Person | What they need |
| --- | --- |
| Home buyer | “Will this look good in my home?” |
| Dealer or showroom | A quick way to help a customer decide |
| Factory sales team | A link to send instead of another photo |
| Factory admin | An easy way to add new tiles |

The first version is made for the home buyer, opened from a link sent by a dealer or the factory. It is designed for high-end phones, tablets and laptops.

## 3. What it should feel like

- The room is already beautiful when it opens, with a tile on the floor.
- One tap changes the tile. No instructions needed.
- The tile is the hero. Furniture and buttons stay out of its way.
- Plain words, in English first. Hindi and Gujarati come later.

## 4. Rooms

Four rooms, each in three sizes: 12 views. Every size has its own layout and furniture, not one room stretched.

| Room | Tiles go on | Cosy | Spacious | Grand |
| --- | --- | --- | --- | --- |
| Bedroom | Floor and one wall | 3.6 × 4.2 m | 4.8 × 4.6 m | 6.6 × 5.6 m |
| Living room | Floor and one wall | 5.4 × 4.8 m | 7.5 × 6 m (opens first) | 10 × 7.5 m |
| Kitchen | Floor and the wall behind the counter | 2.9 × 3 m | 4 × 3.8 m | 5.6 × 5 m |
| Bathroom | Floor and walls | 2.2 × 2.7 m | 3.2 × 3.6 m | 4.8 × 4.4 m |

A balcony may come later.

All rooms use the same tile engine, so a new room means new furniture and lighting, not new logic.

## 5. Features

### Version 1

**Tiles**

- Choose from the catalogue, or upload a tile photo
- Set size, pattern (straight or half offset), grout colour and finish (glossy, satin, matt, carving or textured)
- Put it on the floor or a wall

**Room**

- Walk around by touch, mouse or keyboard
- Choose a room (bedroom, living room, kitchen or bathroom) and its size (Cosy, Spacious or Grand). Each room remembers its own tiles
- Switch between daytime and evening light
- Hide all buttons with the eye icon

**Buying**

- Enter the room size and see the number of tiles and boxes
- “Ask about this tile” opens WhatsApp with the tile name, size, area and boxes already written
- Save a picture of the room
- Share a link that opens the same room and catalogue tile

### Version 2

- **Family vote:** send three options, and everyone taps a favourite without signing up
- **Showroom QR codes:** scan a display and see that tile in a room
- **Dealer links:** each dealer’s name and WhatsApp number on their own link
- **Take photo:** stay still for a few seconds and get a more realistic picture
- **Admin page:** the factory adds tiles by itself

### Later

- Move and rotate furniture, never through walls or other furniture (postponed on Dec 24, 2026; it was part of version 1)
- See the tile in a photo of the buyer’s own room
- Laying plan that wastes fewer tiles
- Container builder for export orders

### Not planned

Online payment, buyer accounts, live stock levels and an app-store app.

## 6. How tiles work

1. **Add:** the factory gives a design image, name, size, finish and pieces per box.
2. **Prepare:** the app straightens the image and crops it to the tile’s true shape.
3. **Lay:** tiles appear at true scale with real grout lines.
4. **Mix:** designs with several faces are mixed, so the same marble vein doesn’t repeat.
5. **Finish:** each tile shines, or doesn’t, like the real one. The finishes are listed below.

Original print design files are best. Phone photos work if taken straight from above, in even light, without flash.

An uploaded photo stays on the visitor’s phone. Only catalogue tiles can be shared by link in version 1.

### Tile finishes

Light must behave differently on every finish. This is what makes people feel the tile.

| Finish | What the user sees |
| --- | --- |
| Glossy | Clear reflections of the window, lamp and furniture. Bright highlights move as you walk |
| Satin | A soft glow with blurred reflections |
| Matt | No reflections. The colour looks even from every side |
| Carving | A matt tile with shiny raised veins that catch the light |
| Textured | A rough surface, like stone or wood, with tiny shadows |

- Walking around changes the shine, just as it does in a real room.
- Evening light shows the finish too: a lamp leaves a bright streak on glossy tiles and a soft patch on matt ones.
- Grout always stays matt, even between glossy tiles.
- Catalogue tiles open in their real finish. If a design is made in two finishes, one tap switches between them.
- For an uploaded photo, the user picks the finish, because a photo can’t show it reliably.
- Slip ratings appear only when the factory provides them. The app never guesses that a tile is safe for wet areas.

### Tile count

```
tiles = round up (area × 1.10 ÷ area of one tile)
boxes = round up (tiles ÷ pieces per box)
```

The extra 10% is for cuts and breakage, and the user can change it. For example, 25 m² with 600 × 600 mm tiles needs 27.5 ÷ 0.36 = 77 tiles. The result is always shown as an estimate.

## 7. How good it must look

This decides whether the project lives.

- Detailed furniture models with real fabric, wood and metal
- Light captured from a real room, with soft shadows under every object
- Shine that matches each finish and moves as you walk
- No flat boxes, floating furniture or stretched tiles
- True scale, so a 600 × 1200 mm tile looks right beside the sofa

A room you can walk around in will not fully match a photo. The “Take photo” feature narrows that gap in version 2.

**Checked so far:** a free, openly licensed collection has realistic sofas, chairs, plants, a vase and lamps. Many require credit, so the app has a credits page. The bathroom, kitchen and bedroom furniture is mostly our own models.

## 8. How it is built

- **Website:** React, TypeScript and Three.js. Blender is needed only to change our own models (`scripts/own-models`)
- **Catalogue:** one simple file of tiles in version 1, with no server
- **Hosting:** a normal web host with its own link
- **Database:** added in version 2, for family votes, dealers and the admin page

**Targets**

- Something useful on screen within 3 seconds on a normal 4G connection, and the full room within 8 seconds
- 60 frames a second on high-end phones, tablets and laptops, with full reflections and soft shadows
- On a slower device, the app switches to a lighter mode by itself, so it still opens and works
- A clear message and a normal tile picture if 3D doesn’t work

These are goals. They must be measured on real phones. So far, the room is ready in 9.9 seconds on simulated 4G, so the 8-second target is not met yet.

## 9. Build plan

| Step | What gets built | Move on only if |
| --- | --- | --- |
| 1. The look | One living room, a small area to look around, and a floor tile in glossy and matt | It looks beautiful on a phone |
| 2. The play | Room sizes, walking, all finishes, tile options, evening light | It’s smooth and needs no explaining |
| 3. More rooms | Bathroom, kitchen, then bedroom, each in three sizes | Each looks as good as the living room |
| 4. The enquiry | Real catalogue, tile count, WhatsApp, sharing | The factory would send it to a real buyer |
| 5. Real use | Five real buyers or dealers try it | They use it without help |
| 6. Version 2 | Chosen from what those people ask for |  |

The room stays live 3D, because walking around is how people feel it. If step 1 looks fake, improve the light, models and reflections before adding any features.

## 10. How we know it works

- 4 out of 5 new users change a tile within 15 seconds without help
- The factory’s sales team sends the link to real buyers
- At least 10 WhatsApp enquiries come from it in the first month
- One honest sentence for the resume: “Built a 3D tile visualiser used by a tile manufacturer’s sales team.” Use it only once it’s true

## 11. Questions for the factory

- [ ] Who would open this link most: a dealer, a builder or a family?
- [ ] What do buyers ask again and again before ordering?
- [ ] Which five tiles should we start with?
- [ ] Can we get their design files, sizes, finishes and pieces per box?
- [ ] Which WhatsApp number should receive enquiries?
- [ ] Can we show the company name and logo?

## 12. Risks

| Risk | What we do |
| --- | --- |
| It looks fake | Step 1 tests the look before anything else |
| A buyer opens it on a slower phone | A lighter mode starts by itself. Ask the factory which devices its buyers use |
| Colours differ from the real tile | Say “colours may vary, please check a sample” beside the enquiry button |
| Similar tools already exist | Win on real tiles, a real factory and WhatsApp, not on being first |
| Too many ideas | Nothing from version 2 starts before five real people use version 1 |
