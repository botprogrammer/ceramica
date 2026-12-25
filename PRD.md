# Ceramica Workspaces PRD

Dec 25, 2026 · @Pranav

Every tile company gets its own page on Ceramica. Its customers see its tiles in our 3D rooms, send an order, and follow it until delivery.

## 1. Why a company will pay

A tile company pays for orders, not for a nice room. The 3D rooms bring its customers in. The order list is what it keeps paying for.

The closest rival is TilesView, also from India:

|  | TilesView | Ceramica Workspaces |
| --- | --- | --- |
| Rooms | 2D rooms and 360° panoramas | Live 3D rooms you walk around in |
| Orders with approval and delivery date | Not mentioned on its site | The core of this plan |
| Upload a photo of your own room | Yes | Not yet |
| PDF catalogues and showroom kiosk | Yes | Not yet |
| Customers | Says 200+ brands, one named in Morbi | None yet |
| Price a month | $87 to $234 (about ₹8,000 to ₹21,600) | ₹4,999, to be tested |

Our rooms are the better way to feel a tile. That alone won’t beat a rival with this many customers, so orders have to be the reason to switch.

Taken from TilesView’s [website](https://tilesview.ai/) and its [listed prices](https://www.softwareadvice.com/visual-search/tilesview-profile/) on 25 Dec 2026. We haven’t used the product ourselves. Rupees at about [₹92.4 a dollar](https://bestexchangerates.com/converter?b=USD&c=INR).

## 2. Who uses it

| Person | What they want | Pays |
| --- | --- | --- |
| Tile company, for example Nexara | More orders from its own customers, all in one list | Free or Premium |
| Its customer: dealer, builder or importer | See the tile properly, order, and know when it arrives | Never |
| Home buyer | See a tile in a room before going to a shop | Never |
| Us | Add companies, switch Premium on, help when something breaks |  |

The first version is made for dealers, builders and importers, because they order in boxes and containers.

**Customers come from the company’s own link, not from a search.** Nexara sends its link on WhatsApp, its customers register there, and they see only Nexara’s tiles. Its customers, orders and history then live on its page, which is a good reason for Nexara to stay.

## 3. How an order moves

*The diagram is in the [live PRD](https://claude.ai/artifact/8nVnw7Zh4AoDZ244bXrKQX). This file is a copy of it.*

Price and payment are settled between the two of them, on the phone. No money for tiles passes through Ceramica.

| Status | Set by | What it means |
| --- | --- | --- |
| Pending approval | Customer, by sending | The company has it and hasn’t answered yet |
| Changed | Company | New tiles or quantity after the call. The customer must accept them |
| Approved | Company | Order successful, with an estimated delivery date |
| Dispatched | Company | On its way |
| Delivered | Company | Finished |
| Declined | Company | Always with a reason |
| Cancelled | Customer | Only before approval |

## 4. What each side can do

### Customer

- **Company page:** logo, about, contact, and all its tiles. Filter by size, finish and room.
- **Tile page:** picture, sizes, finishes, pieces per box, and “See it in a room”.
- **3D rooms:** bedroom, living room, kitchen and bathroom, with only this company’s tiles in the list. “Add to cart” is right there in the room.
- **Cart:** boxes or containers for each tile, with the area in m² worked out. The tile count helps someone who only knows the room size.
- **Orders:** every order with its status, delivery date and history. One tap calls or WhatsApps the company.
- **One account for all companies.** Name, phone, email, city and business type, given once.

Anyone can look without an account. We ask for one only when they send an order, because a login at the door loses people.

### Company

- **Orders:** new ones first. Open one to see the tiles, quantity, contact and notes. Then change, approve with a date, or decline with a reason.
- **Customers:** everyone who registered or ordered on its page, with their contact and past orders.
- **Tiles:** add, edit, hide. Upload the picture, and set sizes, finishes, pieces per box and boxes per container.
- **Prices:** hidden by default and shown as “Price on request”. The company can choose to show them.
- **Page:** logo, cover picture, contact numbers, and the room and tile that open first.
- **Alerts:** an email for every new order and every order waiting more than a day.

### Us

- Add a company, switch its plan, and pause a page.
- See how many orders each company gets. That number decides who we talk to about Premium.

## 5. Free and Premium

**Looking is free. Taking orders is Premium.** Customers never pay.

|  | Free | Premium |
| --- | --- | --- |
| Address | ceramica.com/nexara | nexara.ceramica.com |
| Tiles | 20 | 1,000 |
| 3D rooms and finishes | 12 views: one design of every room, every finish | All 60 views, plus the extra rooms below |
| WhatsApp button | Yes | Yes |
| Orders | First 5 | No limit |
| Dashboard | For those 5 orders | Orders, customers, delivery dates |
| Customer list to download | No | Yes |
| Report: most viewed and most ordered tiles | No | Yes |
| Private page, for registered customers only | No | Yes |
| Team logins | 1 | 5 |
| “Made with Ceramica” on the page | Yes | No |
| Price | ₹0 | ₹4,999 a month, or ₹49,990 a year, plus GST |

**Why the line sits there**

- **The first 12 views stay free,** because every free page is an advert for us. A dealer who sees Nexara’s tiles there may ask his next factory for the same.
- **The first 5 orders are free,** so a company feels an order arrive before it pays. After the fifth, the cart is replaced by the WhatsApp button, so its customers are never stuck.
- **20 tiles** show one collection. A full catalogue needs Premium.
- **Reports** are worth money, because a factory can see which designs to make more of.

**Why ₹4,999**

- It is about 40% under TilesView’s cheapest plan, and under a quarter of its plan for manufacturers. We are new, so trying us must be an easy yes.
- A year costs ₹49,990. The test for every factory is one question: is one extra container a year worth more than that?
- 20 paying companies bring in about ₹1 lakh a month (20 × ₹4,999 = ₹99,980), before GST and running costs.

This price is a guess until a factory agrees to it.

**If a company stops paying,** its page goes back to Free. Nothing is deleted, open orders can still be finished, and extra tiles are hidden until it returns.

### Extras that make Premium worth it

| Extra | What it does | Why a company pays | Built in |
| --- | --- | --- | --- |
| Sample request | “Send me a sample” beside “Add to cart”, followed like an order | Many buyers want to hold a tile before a big order, so this catches them earlier | Step 3 |
| Walk-in showroom | A 3D hall with the company’s own tiles on display panels, under its own logo | Buyers in other cities and countries can visit without travelling | Step 5 |
| Project rooms | Hotel lobby, shop, office, balcony and outdoor. Two to start with | Large orders come from projects, not from one bedroom | Step 5 |
| Walk together | The salesperson and the buyer stand in the same room, each on their own phone. One changes the tile and both see it | It sells to a buyer abroad on a normal call | Step 6 |
| Dealer links | Each dealer gets the page under his own name, and his customers’ enquiries go to him | Dealers spread the page for the company | Step 6 |
| Same-batch reorder | Order again from an old order, with the batch number kept | Shades differ a little between batches, and it shows on the floor | Step 6 |

We build a room once and offer it to every Premium company, so each new company makes it cheaper.

## 6. How it is built

The 3D app stays as it is. It gets its tiles from a database instead of a file, and new pages are added around it.

| Part | Choice | Why |
| --- | --- | --- |
| Website | React and TypeScript, as now | One codebase, and we know it well |
| Database, login and pictures | Supabase | One service for all three, on a normal Postgres database we can move later |
| Company addresses | One app for all. It reads the company from the address | A new company needs no new website |
| Login | A code sent by email. Phone number is asked for, not checked by SMS | No password to forget, and no cost per message |
| Premium payments | Switched on by hand first, then Razorpay | Billing isn’t worth building before someone pays |

**Rules that can’t be broken**

- A company can never see another company’s customers, orders or hidden tiles. The database itself refuses, not only the page, and tests check it.
- A customer’s contact goes only to the companies they registered or ordered with, and they are told so before sending.
- A customer can ask us to delete their account. Before launch, check what India’s data protection law asks of us.
- Every change to an order is kept with who made it and when, so nobody can argue about it later.
- A photo a visitor uploads to try a tile still never leaves their device.

## 7. Build plan

We build with sample tiles and don’t wait for the factory. The first part is steps 0 and 1, with no backend. The second part starts at step 2 and brings the backend.

| Step | What gets built | Move on only if |
| --- | --- | --- |
| 0. Rooms and loader | 5 designs of every room, each in Cosy, Spacious and Grand: 60 views. Designs 2 to 5 are built side by side, one chat and one branch each. The design picker, the full loader and the memory clean-up are built apart from them, then everything is merged | Every design looks as good as today’s rooms, and no lag shows when changing |
| 1. Company page | Nexara’s page with sample tiles, tile pages, “See it in a room”, WhatsApp button, share link. No login | It feels like a real shop on a phone |
| 2. Orders | Cart, tile count, boxes or containers, registration, the customer’s Orders page | Someone new can order in 3 minutes without help |
| 3. Dashboard | Orders, customers, approve with a date, change, decline, sample requests, add and edit tiles | A test order goes from sent to delivered without us |
| 4. Show it | The family factory and two others try it for 30 days with their own dealers | Two of the three say yes to paying |
| 5. Premium | Billing, own addresses, team logins, reports, walk-in showroom, two project rooms | The first payment arrives |
| 6. Grow | Walk together, dealer links, same-batch reorder, company search, and whatever paying companies ask for |  |

### The five designs

Each design suits one kind of tile, so a company can always show its tile in a room that sells it.

| Design | Look | Tiles it suits |
| --- | --- | --- |
| 1. Warm Modern (done) | Cream, teak, brass, deep green | White marble |
| 2. Japandi | Light oak, paper lamps, low furniture | Wood look, beige, matt |
| 3. Dark Luxury | Walnut, charcoal, gold | Black and gold marble, glossy |
| 4. Coastal | White plaster, rattan, soft blue | Patterned, terrazzo, light matt |
| 5. Industrial | Concrete, black steel, leather | Cement and stone look, large sizes |

Each design comes in all four rooms and all three sizes. 12 views are done, 48 are left. The app downloads only the room on screen and frees the last room’s memory, so 60 views don’t make it heavier. Each design opens with a tile that suits it. Japandi gets a light oak plank, 200 × 1200 mm, and every other tile stays selectable.

Step 1 also covers the WhatsApp button and share link from [the first PRD](https://claude.ai/artifact/56o2SohgEqivDUFZ3zJZLw), and step 2 its tile count. From step 2 we need real hosting and a database.

**It works when**

- 3 companies use it, and at least one that isn’t family pays
- 10 real orders come in during the 30-day trial
- Companies answer most orders within a day

## 8. What waits

- **Company search:** once about 20 companies are in, and only for those that want to be found.
- **Container meter:** shows how full a container is as tiles are added. A strong Premium tool for export orders.
- **PDF catalogue and your own room photo:** TilesView has both. We build them if companies ask.
- **Not planned:** paying for tiles on Ceramica, live stock levels, app-store apps.

## 9. Risks

| Risk | What we do |
| --- | --- |
| Other factories fear that the family factory can see their dealers and orders | The family factory is a normal customer with no admin access. We say so in every company’s contract |
| Dealers keep ordering on WhatsApp and ignore the cart | Make the order page faster than typing a message. Keep the WhatsApp button beside it |
| A company doesn’t answer orders, and customers blame us | Remind it after a day, and show the customer its phone number |
| The name is too common. Many tile companies use “Ceramica” | Check the domain and trademark before step 4 |
| One company sees another’s data | Blocked in the database and tested before any real customer registers |
| It grows too big before anyone pays | Billing and search wait until two factories say yes |

## 10. Open questions

- [ ] Is ceramica.com free or for sale? If not, which name do we use?
- [ ] Do factories want prices hidden from the public?
- [ ] What is the smallest order a factory accepts: one box, one pallet or one container?
- [ ] Can one container mix several tiles?
- [ ] Which two factories, besides the family one, will try it?
- [ ] Who answers when a company calls us with a problem?
