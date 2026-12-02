# BF2026 — Nov 21–30 product selection (local record)

Generated 2026-11-20T09:18:46.255Z by `Black-Friday-2026/Build-Scripts/bf-select-products.js`.

**Basis:** `BF2026SKUlist (2).xlsx` (Notes sheet: NetSuite On Hand as at **19 Oct 2026**; the v2 13 Nov / v3 19 Nov lists referenced in the BF CLAUDE.md are NOT in the repo) filtered to *Email 15% Code = Y AND Email Feature OK = Y AND Stock Status = Normal*, then re-checked LIVE against BigCommerce on 2026-11-20.

**Live rules applied (a SKU failing any is excluded, never substituted to reach 20):** product visible; availability = available; purchasing not disabled; live stock >= 10 (>= 25 for number-series SKUs) — mirrors the SKU-list Notes rule "9 or fewer = do not feature"; price >= AUD $10; no BC sale price and no differing variant prices (promo/price treatment unverified); one product page per SKU; product page and image URL return HTTP 200 with an image content-type. SC only: Infinity-brand scooters / electric wheelchairs excluded per instruction.

**Price source:** BigCommerce `calculated_price` (live, 2026-11-20). No promotional/discounted price is calculated or shown; the 15% code is stated in text only.

## RDD

SKU-list qualified: 131 → live + HTTP verified pool: **79**. Rejected: 52.

### RDD-1121-EA — 2026-11-21 — Early Access - Past Customers

20/20 products · 20 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | IDNB15 | Lockable Notice Board 15xA4 Indoor | Indoor Notice Boards | 235.80 | 75 |
| 2 | IDSWNB1890GRE | Fabric Bulletin Board- 1800x900 Grey | Lockable Notice Board | 503.00 | 14 |
| 3 | TVS60100 | TV Floor Stand 65-100" | Mobile TV Stand | 326.63 | 40 |
| 4 | PIN1512GREY | Freestanding Pinboard 1500x1200mm- Grey | Cork Board & Pinboard | 253.00 | 10 |
| 5 | GBW1590 | Glass Whiteboard 1500x900mm WHITE | Glass Whiteboard | 191.25 | 38 |
| 6 | WBMOB1590 | Freestanding Whiteboard 1500x900mm Magnetic | Magnetic Whiteboard | 182.67 | 21 |
| 7 | SNAPWB | Outdoor A1 Poster Stand | Aframe Sign and Sandwich Board | 162.76 | 25 |
| 8 | ZZA3 | A3 Portable Brochure Stand | Magazine Stand and Brochure Stand | 153.91 | 11 |
| 9 | LEC02A | Lectern Portable | Lectern and Podiums | 134.24 | 23 |
| 10 | CIG202 | Wall Mounted Ashtrays | Outdoor Cigarette Bin | 96.75 | 34 |
| 11 | SNAPA0 | A0 Heavy Duty Snap Frames 32mm | Snap Frames | 66.56 | 86 |
| 12 | 83103 | A3 Menu Poster Stand | Floor Poster Stand | 45.07 | 82 |
| 13 | CSRA3P | A3 Portrait Sign Frame- Retractable Barrier | Rope & Retractable Barriers Sign Holders | 43.95 | 33 |
| 14 | 86112 | Large Suggestion Box or Ballot Box with A4 Header Smoke | Donation Box and Suggestion Box | 42.67 | 98 |
| 15 | SSDHPGRE | ErgoDC Hand Warmer Mouse Pad- Grey | Sit Stand Desk | 40.09 | 93 |
| 16 | CROWBR | Retractable Posts- Black Post Red Belt | Retractable Barriers and Posts | 32.90 | 81 |
| 17 | 48001A | A3 Acrylic Sign Holder | Acrylic Sign Holder | 17.42 | 187 |
| 18 | HANGSN1189 | Snap Poster Hanger- Sets Top and Bottom 1189mm | Hook Hanging Display System | 16.52 | 28 |
| 19 | OBH2 | Outdoor A4 Brochure Holder | Counter Top Brochure Holders | 12.90 | 145 |
| 20 | OBHA5 | A5 Outdoor Brochure Holder Waterproof | Wall Mounted Brochure Holders | 12.66 | 78 |

### RDD-1121-PREVIEW — 2026-11-21 — BF Preview - Other Subscribers

20/20 products · 20 categories · QA: PASS · lead product matches banner theme: NO (see notes)

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | IDSWNB1590CO | Public Bulletin Board- 1500x900 Cork | Lockable Notice Board | 346.80 | 22 |
| 2 | IDNB15BLA | Notice Board Cabinets 15xA4 Indoor Black | Indoor Notice Boards | 268.00 | 76 |
| 3 | TVS5580 | Mobile TV Trolley | Mobile TV Stand | 242.00 | 18 |
| 4 | PIN1512BLU | Mobile Pinboard 1500x1200mm- Blue | Cork Board & Pinboard | 227.70 | 15 |
| 5 | WB1890 | Magnetic Whiteboard 1800x900mm | Magnetic Whiteboard | 143.77 | 40 |
| 6 | LEC02A | Lectern Portable | Lectern and Podiums | 134.24 | 23 |
| 7 | GBB1290A | Glass Whiteboard 1200x900mm BLACK | Glass Whiteboard | 129.96 | 24 |
| 8 | MAGAZ02 | 5 Pockets Multi-Layers Magazine Stand Large | Magazine Stand and Brochure Stand | 100.12 | 18 |
| 9 | CIG201A | Wall Mounted Ashtray | Outdoor Cigarette Bin | 93.87 | 28 |
| 10 | AFRAMEC1A | Double Sided Corflute A Frame | Aframe Sign and Sandwich Board | 83.60 | 34 |
| 11 | SNAPA0HD32BLACK | A0 Heavy Duty Clip Frames Black 32mm | Snap Frames | 65.23 | 82 |
| 12 | CSGRA4P | A4 Portrait Sign Frame- Gold Rope Barrier | Rope & Retractable Barriers Sign Holders | 42.95 | 26 |
| 13 | 86111 | Large Suggestion Box or Ballot Box with A4 Header Clear | Donation Box and Suggestion Box | 38.40 | 65 |
| 14 | 83104 | A4 Menu Poster Stand | Floor Poster Stand | 37.02 | 94 |
| 15 | SSDDWBCALW | ErgoDC Desktop Buddy | Sit Stand Desk | 32.55 | 185 |
| 16 | CSRA4PPREM | A4 Portrait Sign Frame- For Brushed Finish Retractable Barrier | Retractable Barriers and Posts | 30.00 | 14 |
| 17 | HANGSN1189 | Snap Poster Hanger- Sets Top and Bottom 1189mm | Hook Hanging Display System | 16.52 | 28 |
| 18 | OBH2 | Outdoor A4 Brochure Holder | Counter Top Brochure Holders | 12.90 | 145 |
| 19 | OBHA5 | A5 Outdoor Brochure Holder Waterproof | Wall Mounted Brochure Holders | 12.66 | 78 |
| 20 | 60101DL | DL Menu Sign Holder Three Sided | Acrylic Sign Holder | 10.87 | 146 |

### RDD-1124 — 2026-11-24 — Main BF

20/20 products · 20 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | ZZA3 | A3 Portable Brochure Stand | Magazine Stand and Brochure Stand | 153.91 | 11 |
| 2 | IDSWNB1890GRE | Fabric Bulletin Board- 1800x900 Grey | Lockable Notice Board | 503.00 | 14 |
| 3 | IDNB15WB | Lockable Notice board 15xA4 Indoor Whiteboard | Indoor Notice Boards | 234.60 | 67 |
| 4 | LEC02A | Lectern Portable | Lectern and Podiums | 134.24 | 23 |
| 5 | GBW1260A | Glass Whiteboard 1200x600mm WHITE | Glass Whiteboard | 121.63 | 34 |
| 6 | WB1590 | Magnetic Whiteboard 1500x900mm | Magnetic Whiteboard | 119.15 | 24 |
| 7 | TVSCA55 | Floor TV Stand- Mobile | Mobile TV Stand | 116.39 | 25 |
| 8 | CORK1590 | Corkboard & Pinboard 1500x900mm | Cork Board & Pinboard | 100.86 | 56 |
| 9 | CIG101 | Wall Cigarette Bins | Outdoor Cigarette Bin | 81.53 | 42 |
| 10 | AFRAMEW02D | Aframe Black Board-Brown Wood | Aframe Sign and Sandwich Board | 56.31 | 26 |
| 11 | 83103 | A3 Menu Poster Stand | Floor Poster Stand | 45.07 | 82 |
| 12 | SNAPA1HD32BLACK | A1 Heavy Duty Clip Frames Black 32mm | Snap Frames | 38.99 | 77 |
| 13 | CSBBA4L | A4 Landscape Sign Frame- Black Retractable Barrier | Rope & Retractable Barriers Sign Holders | 35.95 | 36 |
| 14 | CROWBR | Retractable Posts- Black Post Red Belt | Retractable Barriers and Posts | 32.90 | 81 |
| 15 | SSDDBBLA | ErgoDC Under Desk CPU Mount | Sit Stand Desk | 30.46 | 346 |
| 16 | ABS2 | Large Suggestion Box Counter or Wall Mount | Donation Box and Suggestion Box | 18.41 | 48 |
| 17 | HANGSN1189 | Snap Poster Hanger- Sets Top and Bottom 1189mm | Hook Hanging Display System | 16.52 | 28 |
| 18 | OBH2 | Outdoor A4 Brochure Holder | Counter Top Brochure Holders | 12.90 | 145 |
| 19 | OBHA5 | A5 Outdoor Brochure Holder Waterproof | Wall Mounted Brochure Holders | 12.66 | 78 |
| 20 | 47601 | A3 Acrylic Menu Holder Slant Back | Acrylic Sign Holder | 10.46 | 90 |

### RDD-1127 — 2026-11-27 — BF Reminder

20/20 products · 20 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | WBMOB1590 | Freestanding Whiteboard 1500x900mm Magnetic | Magnetic Whiteboard | 182.67 | 21 |
| 2 | IDSWNB1590CO | Public Bulletin Board- 1500x900 Cork | Lockable Notice Board | 346.80 | 22 |
| 3 | TVS60100 | TV Floor Stand 65-100" | Mobile TV Stand | 326.63 | 40 |
| 4 | IDNB8 | Lockable Notice Board 8xA4 Indoor | Indoor Notice Boards | 179.68 | 50 |
| 5 | LEC02A | Lectern Portable | Lectern and Podiums | 134.24 | 23 |
| 6 | MAGAZ02 | 5 Pockets Multi-Layers Magazine Stand Large | Magazine Stand and Brochure Stand | 100.12 | 18 |
| 7 | CIG202 | Wall Mounted Ashtrays | Outdoor Cigarette Bin | 96.75 | 34 |
| 8 | GBB1260 | Glass Whiteboard 1200x600mm BLACK | Glass Whiteboard | 91.44 | 15 |
| 9 | CORK1290A | Corkboard & Pinboard 1200x900mm | Cork Board & Pinboard | 70.25 | 96 |
| 10 | AFRAMEW01AA | Wooden Aframe Black Board | Aframe Sign and Sandwich Board | 53.33 | 44 |
| 11 | 83104 | A4 Menu Poster Stand | Floor Poster Stand | 37.02 | 94 |
| 12 | CSBBA4P | A4 Portrait Sign Frame- Black Retractable Barrier | Rope & Retractable Barriers Sign Holders | 35.95 | 122 |
| 13 | CSRA4PPREM | A4 Portrait Sign Frame- For Brushed Finish Retractable Barrier | Retractable Barriers and Posts | 30.00 | 14 |
| 14 | SSDHPBLA | ErgoDC Heated Mouse Pad- Black | Sit Stand Desk | 28.90 | 403 |
| 15 | SNAPA1A | A1 Snap Lock Frames | Snap Frames | 28.84 | 191 |
| 16 | 48001A | A3 Acrylic Sign Holder | Acrylic Sign Holder | 17.42 | 187 |
| 17 | HANGSN1189 | Snap Poster Hanger- Sets Top and Bottom 1189mm | Hook Hanging Display System | 16.52 | 28 |
| 18 | OBH2 | Outdoor A4 Brochure Holder | Counter Top Brochure Holders | 12.90 | 145 |
| 19 | OBHA5 | A5 Outdoor Brochure Holder Waterproof | Wall Mounted Brochure Holders | 12.66 | 78 |
| 20 | ABS1 | Suggestion Box Counter or Wall Mount | Donation Box and Suggestion Box | 11.77 | 95 |

### RDD-1130 — 2026-11-30 — Cyber Monday / Last Chance

20/20 products · 20 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | IDNB15BLA | Notice Board Cabinets 15xA4 Indoor Black | Indoor Notice Boards | 268.00 | 76 |
| 2 | IDSWNB1890GRE | Fabric Bulletin Board- 1800x900 Grey | Lockable Notice Board | 503.00 | 14 |
| 3 | TVS5580 | Mobile TV Trolley | Mobile TV Stand | 242.00 | 18 |
| 4 | SNAPWB | Outdoor A1 Poster Stand | Aframe Sign and Sandwich Board | 162.76 | 25 |
| 5 | ZZA3 | A3 Portable Brochure Stand | Magazine Stand and Brochure Stand | 153.91 | 11 |
| 6 | LEC02A | Lectern Portable | Lectern and Podiums | 134.24 | 23 |
| 7 | CIG201A | Wall Mounted Ashtray | Outdoor Cigarette Bin | 93.87 | 28 |
| 8 | WB1290 | Magnetic Whiteboard 1200x900mm | Magnetic Whiteboard | 81.68 | 26 |
| 9 | COMB1290 | Whiteboard & Corkboard 1200x900mm | Cork Board & Pinboard | 65.20 | 38 |
| 10 | GBB96 | Glass Whiteboard 900x600mm BLACK | Glass Whiteboard | 64.34 | 34 |
| 11 | 83103 | A3 Menu Poster Stand | Floor Poster Stand | 45.07 | 82 |
| 12 | CSRA3P | A3 Portrait Sign Frame- Retractable Barrier | Rope & Retractable Barriers Sign Holders | 43.95 | 33 |
| 13 | 86112 | Large Suggestion Box or Ballot Box with A4 Header Smoke | Donation Box and Suggestion Box | 42.67 | 98 |
| 14 | CROWBR | Retractable Posts- Black Post Red Belt | Retractable Barriers and Posts | 32.90 | 81 |
| 15 | SSDFR | ErgoDC Under Desk Adjustable Footrest | Sit Stand Desk | 23.77 | 343 |
| 16 | SNAPA2BLACKA | Black Snap Lock Frame A2 | Snap Frames | 23.62 | 151 |
| 17 | HANGSN1189 | Snap Poster Hanger- Sets Top and Bottom 1189mm | Hook Hanging Display System | 16.52 | 28 |
| 18 | OBH2 | Outdoor A4 Brochure Holder | Counter Top Brochure Holders | 12.90 | 145 |
| 19 | OBHA5 | A5 Outdoor Brochure Holder Waterproof | Wall Mounted Brochure Holders | 12.66 | 78 |
| 20 | 60101DL | DL Menu Sign Holder Three Sided | Acrylic Sign Holder | 10.87 | 146 |

Products appearing in more than one RDD email: 23 of 61 distinct (pool is smaller than emails × 20; no product repeats inside a single email).

#### RDD SKUs excluded (list-qualified but failed a live rule)

| SKU | Product | Reason |
|-----|---------|--------|
| CABIN01BLA | Mobile Pedestal Cabinet 3 Drawer | live stock 4 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| CABIN01WHI | Mobile Pedestal 3 Drawer | live stock 1 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| PSF100WF169 | ErgoDC Floor Projector Screen 100" 16:9 | live stock 4 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| PSW100WF43 | ErgoDC Wall Pojector Screen 100" 4:3 | live stock 8 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| SSDDA06 | ErgoDC Desktop Pegboard Organizer | live stock 9 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| SSDDWBW | ErgoDC Desktop Whiteboard | live stock 3 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| 39510 | A4 Wall Brochure Holder | live stock 1 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25); price under $10 (8.87) |
| 39511 | A5 Wall Brochure Holder | live stock 3 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25); price under $10 (5.76) |
| 39512 | DL Wall Brochure Holder | price under $10 (3.83) |
| 45101 | DL Acrylic Sign Holder | price under $10 (3.83) |
| 45201A | DL Acrylic Menu Holder Slant Back | price under $10 (2.33) |
| 47301 | A4 Acrylic Menu Holder Slant Back Landscape | price under $10 (4.11) |
| 47401 | A4 Acrylic Menu Holder Slant Back | price under $10 (5.71) |
| 47501 | A5 Acrylic Menu Holder Slant Back | price under $10 (3.18) |
| 47701A | A4 Acrylic Sign Holder Landscape | price under $10 (6.09) |
| 47801A | A4 Acrylic Sign Holder | price under $10 (6.18) |
| 47901A | A5 Acrylic Sign Holder | price under $10 (2.79) |
| 48601 | A4 Plastic Sign Holder Landscape Counter Top | price under $10 (4.04) |
| 48701 | A5 Plastic Sign Holder Landscape Counter Top | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25); price under $10 (4.26) |
| 60101a6 | A6 Menu Sign Holder Three Sided | price under $10 (8.73) |
| 69001A | A6 Acrylic Sign Holder | price under $10 (3.25) |
| 70101 | Business Card Holder | price under $10 (1.32) |
| 70401 | Business Card Holder Two Pockets | price under $10 (1.56) |
| 70801A | Acrylic Business Card Holder Eight Tier | price under $10 (3.63) |
| 70841 | Acrylic Business Card Holder Four Tier | price under $10 (2.55) |
| 74901 | A5 Acrylic Brochure Holder One Tier | price under $10 (3.9) |
| 77001 | A4 Acrylic Brochure Holder One Tier | price under $10 (7.03) |
| 77501A | DL Acrylic Brochure Holder | price under $10 (2.44) |
| AFRAMER1 | Real Estate Aframe Sign Board 600x450mm | live stock 5 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| CROWNRA | Rope Barriers | not found in live catalog |
| CROWNRBLA | Rope Queue Barriers Black | not found in live catalog |
| CROWNRG | Gold Queue Stand | not found in live catalog |
| CROWNRPREM | Rope Bollard- Brushed Finish | not found in live catalog |
| CROWRB | Retractable Barriers- Stainless Steel Black | live stock 3 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| CROWYB | Safety Retractable Barriers- Black and Yellow | live stock 4 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| CSRA4P | A4 Portrait Sign Frame- Retractable Barrier | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| DSMA3 | A3 Stainless Steel Floor Poster Display Stand | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| DSMA4 | A4 Stainless Steel Floor Poster Display Stand | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| HANGSN420 | Snap Poster Hanger- Sets Top and Bottom 420mm | live stock 8 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25); price under $10 (9.07) |
| HANGSN594 | Snap Poster Hanger- Sets Top and Bottom 594mm | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| IDSNB1290CO | Glass Notice Board- 1200x900 Cork Finish | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| IDSNB1290FGRE | Fabric Notice Board- 1200x900 Grey | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| IDSNB1590FGRE | Fabric Bulletin Board- 1500x900 Grey | live stock 1 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| IDSWNB1890CO | Bulletin Board Lockable- 1800x900 Cork | live stock 3 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| RGBLACK | Gold Velvet Ropes for Rope Barriers and Bollards | variants with differing prices - single price unverified |
| RGRED | Gold Velvet Ropes for Rope Barriers and Bollards | variants with differing prices - single price unverified |
| RGWHITE | Gold Velvet Ropes for Rope Barriers and Bollards | variants with differing prices - single price unverified |
| RLBLUE | Velvet Ropes for Rope Barriers and Bollards | variants with differing prices - single price unverified |
| RLBRABLUE | Braided Ropes for Rope Barriers and Bollards | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| RLBRARED | Braided Ropes for Rope Barriers and Bollards | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| RLBRAWHI | Braided Ropes for Rope Barriers and Bollards | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| RLRED | Velvet Ropes for Rope Barriers and Bollards | variants with differing prices - single price unverified |

## SS

SKU-list qualified: 67 → live + HTTP verified pool: **55**. Rejected: 12.

### SS-1121-EA — 2026-11-21 — Early Access - Past Customers

20/20 products · 12 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | EXPBAR04BLA | Expandable Barrier 7.5 Metre- Black | Expandable Barriers | 546.00 | 12 |
| 2 | EXPBAR04GRE | Expandable Barrier 7.5 Metre | Expandable Barriers | 370.00 | 45 |
| 3 | RTRRUB150 | Wheelchair Ramp 150mm High | Access Ramp | 286.20 | 18 |
| 4 | RTRRUB125 | Door Threshold Ramp 125mm High | Access Ramp | 192.10 | 65 |
| 5 | BFGYEL140 | Inground Parking Bollard 1200mm | Safety Bollards | 161.50 | 27 |
| 6 | BFDSQU | Fold Down Parking Bollard | Safety Bollards | 156.56 | 34 |
| 7 | TROPL150S | Platform Trolley 150kg High Handle & Ultra Silent Wheels | Platform Trolley | 121.89 | 14 |
| 8 | SPETC90EN | Traffic Calming Rubber Speed Hump- End Section Pair | Speed Humps | 89.10 | 29 |
| 9 | RUBSPEHP2535 | Rubber Speed Hump- 250mm Module | Speed Humps | 13.06 | 229 |
| 10 | RDB1001515 | Rubber Dock Bumper D Type 1000mm | Dock Bumper | 65.12 | 21 |
| 11 | RDB100165 | Wall Bumper Rubber 1000mm | Dock Bumper | 33.42 | 10 |
| 12 | MIR600IND | Indoor Safety Mirror- 600mm | Convex Mirror | 60.19 | 26 |
| 13 | MIR450AC | Safety Convex Mirror Outdoor/Indoor 450mm | Convex Mirror | 52.49 | 45 |
| 14 | BSMYEL90ECO | Safety Sector Surface Mount Fixed Bollard 89mm | Surface Mounted Safety Bollard | 47.02 | 85 |
| 15 | WHEST165010 | Rubber Wheel Stop 1650mm | Wheel Stops | 45.00 | 69 |
| 16 | CABL03 | Cable Protector 5 channel | Cable Protector | 42.55 | 78 |
| 17 | CABL04 | Cable Protector 4 channel | Cable Protector | 38.91 | 52 |
| 18 | PLB65H | Portable Key Safe Extra Large | Key Lock Box | 36.74 | 125 |
| 19 | PLB44H | Portable Key Safe Box Large | Key Lock Box | 21.69 | 162 |
| 20 | RWC180 | Industrial Rubber Wheel Chock 250x250x180mm | Rubber Wheel Chock | 22.16 | 23 |

### SS-1121-PREVIEW — 2026-11-21 — BF Preview - Other Subscribers

20/20 products · 12 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | BSMYEL140 | Surface Mounted Parking Bollard 140mm x 1200mm | Safety Bollards | 153.38 | 178 |
| 2 | EXPBAR03BY | Expanding Barrier 5 Metre | Expandable Barriers | 330.75 | 37 |
| 3 | EXPBAR01RW | Expandable Safety Barrier 3 Metre | Expandable Barriers | 137.80 | 18 |
| 4 | WCRT21319TEL | Telescopic Wheelchair Ramp- 7ft | Access Ramp | 171.87 | 24 |
| 5 | RKR5820 | Rubber Threshold Ramp 500x800x200mm | Access Ramp | 162.45 | 11 |
| 6 | TROPL150S | Platform Trolley 150kg High Handle & Ultra Silent Wheels | Platform Trolley | 121.89 | 14 |
| 7 | BRCYEL90 | Removable Security Bollard 950mm | Safety Bollards | 108.76 | 47 |
| 8 | RDB1001515 | Rubber Dock Bumper D Type 1000mm | Dock Bumper | 65.12 | 21 |
| 9 | RDB100165 | Wall Bumper Rubber 1000mm | Dock Bumper | 33.42 | 10 |
| 10 | BSMYEL90ECO | Safety Sector Surface Mount Fixed Bollard 89mm | Surface Mounted Safety Bollard | 47.02 | 85 |
| 11 | WHEST165010 | Rubber Wheel Stop 1650mm | Wheel Stops | 45.00 | 69 |
| 12 | CABL02 | Cable Protector 2 channel | Cable Protector | 36.29 | 192 |
| 13 | CABL033A | Cable Protector 3 channel | Cable Protector | 33.46 | 42 |
| 14 | RWC180 | Industrial Rubber Wheel Chock 250x250x180mm | Rubber Wheel Chock | 22.16 | 23 |
| 15 | PLB72BLA | Key Locker Box Extra Large Portable | Key Lock Box | 14.54 | 54 |
| 16 | PLP60 | Brass High-Security Passcode Padlock – 105x60x14mm | Key Lock Box | 12.75 | 56 |
| 17 | MIRWH70 | Convex Mirror Wall Attachment Large | Convex Mirror | 12.55 | 26 |
| 18 | MIRWH50 | Convex Mirror Wall Attachment Small | Convex Mirror | 10.97 | 53 |
| 19 | RUBSPEHP25ENBLA | Rubber Speed Hump End Cap- Black | Speed Humps | 12.00 | 115 |
| 20 | RUBSPEHP25ENYEL | Rubber Speed Hump End Cap- Yellow | Speed Humps | 12.00 | 71 |

### SS-1124 — 2026-11-24 — Main BF

20/20 products · 12 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | RKR5818 | Robust Rubber Access Ramp 500x800x180mm | Access Ramp | 141.08 | 11 |
| 2 | EXPBAR04BLA | Expandable Barrier 7.5 Metre- Black | Expandable Barriers | 546.00 | 12 |
| 3 | EXPBAR04GRE | Expandable Barrier 7.5 Metre | Expandable Barriers | 370.00 | 45 |
| 4 | RKRBLA12SI | Rubber Driveway Kerb Ramp 1.2m Side Section | Access Ramp | 132.18 | 17 |
| 5 | TROPL150S | Platform Trolley 150kg High Handle & Ultra Silent Wheels | Platform Trolley | 121.89 | 14 |
| 6 | BRCGAL90 | Removable Security Bollard 950mm Galvanized | Safety Bollards | 88.20 | 14 |
| 7 | BFGYEL90 | Inground Safety Bollard 900mm | Safety Bollards | 64.01 | 23 |
| 8 | RDB1001515 | Rubber Dock Bumper D Type 1000mm | Dock Bumper | 65.12 | 21 |
| 9 | RDB100165 | Wall Bumper Rubber 1000mm | Dock Bumper | 33.42 | 10 |
| 10 | MIR600IND | Indoor Safety Mirror- 600mm | Convex Mirror | 60.19 | 26 |
| 11 | MIR450AC | Safety Convex Mirror Outdoor/Indoor 450mm | Convex Mirror | 52.49 | 45 |
| 12 | BSMYEL90ECO | Safety Sector Surface Mount Fixed Bollard 89mm | Surface Mounted Safety Bollard | 47.02 | 85 |
| 13 | WHEST165010 | Rubber Wheel Stop 1650mm | Wheel Stops | 45.00 | 69 |
| 14 | PLB65H | Portable Key Safe Extra Large | Key Lock Box | 36.74 | 125 |
| 15 | PLB44H | Portable Key Safe Box Large | Key Lock Box | 21.69 | 162 |
| 16 | RWC180 | Industrial Rubber Wheel Chock 250x250x180mm | Rubber Wheel Chock | 22.16 | 23 |
| 17 | CABL01L | Cable Ramp Protector | Cable Protector | 21.38 | 201 |
| 18 | CABL01 | Cable Protector Drop-Over | Cable Protector | 18.46 | 31 |
| 19 | SPEHP25ENBLA | Speed Hump Polyethylene End Cap Black | Speed Humps | 12.00 | 71 |
| 20 | SPEHP25ENYEL | Speed Hump Polyethylene End Cap Yellow | Speed Humps | 12.00 | 58 |

### SS-1127 — 2026-11-27 — BF Reminder

20/20 products · 12 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | CABL03 | Cable Protector 5 channel | Cable Protector | 42.55 | 78 |
| 2 | EXPBAR03BY | Expanding Barrier 5 Metre | Expandable Barriers | 330.75 | 37 |
| 3 | EXPBAR01RW | Expandable Safety Barrier 3 Metre | Expandable Barriers | 137.80 | 18 |
| 4 | BFGYEL140 | Inground Parking Bollard 1200mm | Safety Bollards | 161.50 | 27 |
| 5 | BSMYEL63 | Surface Mounted Safety Bollard 63mm x 900mm | Safety Bollards | 37.28 | 91 |
| 6 | RTRRUB100 | Door Entrance Ramp 100mm High | Access Ramp | 125.20 | 170 |
| 7 | RKRBLA12M | Rubber Driveway Kerb Ramp 1.2m Mid Section | Access Ramp | 104.18 | 58 |
| 8 | TROPL150S | Platform Trolley 150kg High Handle & Ultra Silent Wheels | Platform Trolley | 121.89 | 14 |
| 9 | SPETC90EN | Traffic Calming Rubber Speed Hump- End Section Pair | Speed Humps | 89.10 | 29 |
| 10 | RUBSPEHP2535 | Rubber Speed Hump- 250mm Module | Speed Humps | 13.06 | 229 |
| 11 | RDB1001515 | Rubber Dock Bumper D Type 1000mm | Dock Bumper | 65.12 | 21 |
| 12 | RDB100165 | Wall Bumper Rubber 1000mm | Dock Bumper | 33.42 | 10 |
| 13 | BSMYEL90ECO | Safety Sector Surface Mount Fixed Bollard 89mm | Surface Mounted Safety Bollard | 47.02 | 85 |
| 14 | WHEST165010 | Rubber Wheel Stop 1650mm | Wheel Stops | 45.00 | 69 |
| 15 | CABL04 | Cable Protector 4 channel | Cable Protector | 38.91 | 52 |
| 16 | RWC180 | Industrial Rubber Wheel Chock 250x250x180mm | Rubber Wheel Chock | 22.16 | 23 |
| 17 | PLB72BLA | Key Locker Box Extra Large Portable | Key Lock Box | 14.54 | 54 |
| 18 | PLP60 | Brass High-Security Passcode Padlock – 105x60x14mm | Key Lock Box | 12.75 | 56 |
| 19 | MIRWH70 | Convex Mirror Wall Attachment Large | Convex Mirror | 12.55 | 26 |
| 20 | MIRWH50 | Convex Mirror Wall Attachment Small | Convex Mirror | 10.97 | 53 |

### SS-1130 — 2026-11-30 — Last Chance

20/20 products · 12 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | RWC180 | Industrial Rubber Wheel Chock 250x250x180mm | Rubber Wheel Chock | 22.16 | 23 |
| 2 | EXPBAR04BLA | Expandable Barrier 7.5 Metre- Black | Expandable Barriers | 546.00 | 12 |
| 3 | EXPBAR04GRE | Expandable Barrier 7.5 Metre | Expandable Barriers | 370.00 | 45 |
| 4 | BFDSQU | Fold Down Parking Bollard | Safety Bollards | 156.56 | 34 |
| 5 | BSMYEL140 | Surface Mounted Parking Bollard 140mm x 1200mm | Safety Bollards | 153.38 | 178 |
| 6 | TROPL150S | Platform Trolley 150kg High Handle & Ultra Silent Wheels | Platform Trolley | 121.89 | 14 |
| 7 | RTRRUB88 | Rubber Wheelchair Ramp 88mm High | Access Ramp | 102.60 | 35 |
| 8 | RTRN70700 | Rubber Loading and Access Platform Ramp 1000x700x70mm | Access Ramp | 100.34 | 14 |
| 9 | RDB1001515 | Rubber Dock Bumper D Type 1000mm | Dock Bumper | 65.12 | 21 |
| 10 | RDB100165 | Wall Bumper Rubber 1000mm | Dock Bumper | 33.42 | 10 |
| 11 | MIR600IND | Indoor Safety Mirror- 600mm | Convex Mirror | 60.19 | 26 |
| 12 | MIR450AC | Safety Convex Mirror Outdoor/Indoor 450mm | Convex Mirror | 52.49 | 45 |
| 13 | BSMYEL90ECO | Safety Sector Surface Mount Fixed Bollard 89mm | Surface Mounted Safety Bollard | 47.02 | 85 |
| 14 | WHEST165010 | Rubber Wheel Stop 1650mm | Wheel Stops | 45.00 | 69 |
| 15 | PLB65H | Portable Key Safe Extra Large | Key Lock Box | 36.74 | 125 |
| 16 | PLB44H | Portable Key Safe Box Large | Key Lock Box | 21.69 | 162 |
| 17 | CABL02 | Cable Protector 2 channel | Cable Protector | 36.29 | 192 |
| 18 | CABL033A | Cable Protector 3 channel | Cable Protector | 33.46 | 42 |
| 19 | RUBSPEHP25ENBLA | Rubber Speed Hump End Cap- Black | Speed Humps | 12.00 | 115 |
| 20 | RUBSPEHP25ENYEL | Rubber Speed Hump End Cap- Yellow | Speed Humps | 12.00 | 71 |

Products appearing in more than one SS email: 29 of 47 distinct (pool is smaller than emails × 20; no product repeats inside a single email).

#### SS SKUs excluded (list-qualified but failed a live rule)

| SKU | Product | Reason |
|-----|---------|--------|
| BFDECO | Parking Space Protector | live stock 3 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| BRSMYEL90 | Removable Safety Bollard 1000mm | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| CABL06 | Cable Protector 6 channel | live stock 3 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| MIR450IND | Indoor Convex Mirror- 450mm | live stock 1 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| PLB40GRE | Key Safe Lock Box Wall Mounted | live stock 4 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| PLB44 | Key Lock Box Wall Mounted | live stock 1 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| PLB65 | Key Lock Box Wall Mounted Extra Large | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| RKR5812 | Rubber Access Ramp 500x800x120mm | live stock 5 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| RTRRUB38 | Rubber Threshold Ramp 38mm High | live stock 8 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| RTRRUB50 | Rubber Wheelchair Ramp 50mm High | live stock 6 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| TRARAM215105 | Removalist Loading Ramp 2.15m x 1.05m Foldable- Heavy Duty | live stock 0 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| TRARAM25045 | 3000KG Loading Ramps Heavy Duty 2.5M- Pair | live stock 8 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |

## SC

SKU-list qualified: 43 → live + HTTP verified pool: **35**. Rejected: 8.

### SC-1121-EA — 2026-11-21 — Early Access - Past Customers

20/20 products · 7 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | CMAL01MSIL | SectorCare Lightweight Aluminium Commode Chair with Removable Armrests | Bath Aids | 61.20 | 42 |
| 2 | WAIR01BLA | SectorCare Height-Adjustable Indoor Walker with Two Trays | Walker Frame | 175.10 | 23 |
| 3 | FWALSSIL | SectorCare Foldable Aluminium Walker | Walker Frame | 70.40 | 46 |
| 4 | FWALSEATMSIL | SectorCare Foldable Aluminium Walker with Detachable Seat | Walker Frame | 59.81 | 66 |
| 5 | RLT02CHA | SectorCare GlideRoll Premium Rollator Walker - Champagne | Rollators | 243.90 | 48 |
| 6 | RLT04BLA | SectorCare TrailGlide Suspension Rollator Walker - Black | Rollators | 243.00 | 18 |
| 7 | RLT03GRE | SectorCare ComfortRoll Rollator Walker with Backrest - Grey | Rollators | 141.83 | 29 |
| 8 | BQCALBRO | SectorCare Adjustable Quad Cane | Walking Aid | 29.89 | 61 |
| 9 | CTALMSILM | SectorCare Aluminium Underarm Crutches | Walking Aid | 29.34 | 65 |
| 10 | FCTAL01 | SectorCare Adjustable Forearm Crutch | Walking Aid | 23.47 | 85 |
| 11 | SBAL02HDSSIL | SectorCare Heavy Duty Transfer Bath Bench with Backrest | Bath Aids | 67.50 | 95 |
| 12 | SCAL36001SSIL | SectorCare 360° Swivel Shower Chair with Backrest and Handles | Bath Aids | 67.50 | 89 |
| 13 | SCAL03SSIL | SectorCare Foldable Shower Chair with Backrest and Handles | Bath Aids | 55.80 | 83 |
| 14 | THRAL02SSIL | SectorCare Height-Adjustable Raised Toilet Seat with Flip-Up Armrests | Toilet Aids | 101.27 | 60 |
| 15 | THRAL01SSIL | SectorCare Raised Toilet Seat with Flip-Up Armrests | Toilet Aids | 51.83 | 34 |
| 16 | TSCAL01 | SectorCare Toilet Aid with Support Legs and Armrests | Toilet Aids | 47.97 | 42 |
| 17 | BTST01 | SectorCare Portable Bedside Table | Bed Aids | 72.00 | 25 |
| 18 | SSFAL01WHI | SectorCare Standing Assist Frame | Bed Aids | 38.69 | 14 |
| 19 | FBRST01WHI | SectorCare Folding Bed Rail with Safety Handle | Bed Aids | 34.20 | 16 |
| 20 | WCSPCR2 | SectorCare Propel Wheelchair - Reclining | Manual Wheelchair | 546.00 | 20 |

### SC-1121-PREVIEW — 2026-11-21 — Gift Guide Preview - Other Subscribers

20/20 products · 7 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | RLT02CHA | SectorCare GlideRoll Premium Rollator Walker - Champagne | Rollators | 243.90 | 48 |
| 2 | WAIR01BLA | SectorCare Height-Adjustable Indoor Walker with Two Trays | Walker Frame | 175.10 | 23 |
| 3 | FWALWBMSIL | SectorCare Foldable Aluminium Walker with Wheels and Hand Brakes | Walker Frame | 56.70 | 81 |
| 4 | FWALWMSIL | SectorCare Foldable Aluminium Walker with Wheels | Walker Frame | 46.06 | 51 |
| 5 | RLT04BLA | SectorCare TrailGlide Suspension Rollator Walker - Black | Rollators | 243.00 | 18 |
| 6 | RLT03GRE | SectorCare ComfortRoll Rollator Walker with Backrest - Grey | Rollators | 141.83 | 29 |
| 7 | CALTR01BRO | SectorCare Large Rubber Tip Adjustable Walking Cane  – Bronze | Walking Aid | 21.60 | 94 |
| 8 | CALTR02BLA | SectorCare Adjustable Walking Cane with TPR Grip – Black | Walking Aid | 20.14 | 94 |
| 9 | CALTR03BRO | SectorCare Adjustable Walking Cane with TPR Grip – Bronze | Walking Aid | 20.14 | 92 |
| 10 | CSW01MSIL | SectorCare 3-in-1 Folding Shower Chair, Commode and Walker – Blue | Bath Aids | 49.68 | 77 |
| 11 | BB02WHI | SectorCare Adjustable Bath Board with Soft Grip Handle | Bath Aids | 45.49 | 32 |
| 12 | SCAL02MSIL | SectorCare Wall Mounted Folding Shower Seat | Bath Aids | 39.47 | 31 |
| 13 | BB01WHI | SectorCare Adjustable Bath Board with Dual Support Rails | Bath Aids | 30.49 | 42 |
| 14 | THRAL02SSIL | SectorCare Height-Adjustable Raised Toilet Seat with Flip-Up Armrests | Toilet Aids | 101.27 | 60 |
| 15 | TSFST01WHI | SectorCare Height Adjustable Toilet Safety Frame with Suction Feet | Toilet Aids | 41.38 | 22 |
| 16 | TSFAL01MSIL | SectorCare Height Adjustable Toilet Safety Frame with Large Suction Feet | Toilet Aids | 37.97 | 66 |
| 17 | BTST01 | SectorCare Portable Bedside Table | Bed Aids | 72.00 | 25 |
| 18 | SSFAL01WHI | SectorCare Standing Assist Frame | Bed Aids | 38.69 | 14 |
| 19 | FBRST01WHI | SectorCare Folding Bed Rail with Safety Handle | Bed Aids | 34.20 | 16 |
| 20 | WCSPCR2 | SectorCare Propel Wheelchair - Reclining | Manual Wheelchair | 546.00 | 20 |

### SC-1124 — 2026-11-24 — BF Gift Guide

20/20 products · 7 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | SCAL36001SSIL | SectorCare 360° Swivel Shower Chair with Backrest and Handles | Bath Aids | 67.50 | 89 |
| 2 | FWALSSIL | SectorCare Foldable Aluminium Walker | Walker Frame | 70.40 | 46 |
| 3 | FWALSEATMSIL | SectorCare Foldable Aluminium Walker with Detachable Seat | Walker Frame | 59.81 | 66 |
| 4 | FWALWBMSIL | SectorCare Foldable Aluminium Walker with Wheels and Hand Brakes | Walker Frame | 56.70 | 81 |
| 5 | RLT02CHA | SectorCare GlideRoll Premium Rollator Walker - Champagne | Rollators | 243.90 | 48 |
| 6 | RLT04BLA | SectorCare TrailGlide Suspension Rollator Walker - Black | Rollators | 243.00 | 18 |
| 7 | RLT03GRE | SectorCare ComfortRoll Rollator Walker with Backrest - Grey | Rollators | 141.83 | 29 |
| 8 | BQCALBRO | SectorCare Adjustable Quad Cane | Walking Aid | 29.89 | 61 |
| 9 | CAL01BLA | SectorCare Adjustable Walking Cane – Black | Walking Aid | 13.30 | 92 |
| 10 | CAL02BRO | SectorCare Adjustable Walking Cane – Bronze | Walking Aid | 13.30 | 94 |
| 11 | SBAL02HDSSIL | SectorCare Heavy Duty Transfer Bath Bench with Backrest | Bath Aids | 67.50 | 95 |
| 12 | SSAL02MSIL | SectorCare U-Shaped Shower Seat | Bath Aids | 28.43 | 34 |
| 13 | SSAL01MSIL | SectorCare Height Adjustable Aluminium Shower Stool | Bath Aids | 22.56 | 61 |
| 14 | THRAL01SSIL | SectorCare Raised Toilet Seat with Flip-Up Armrests | Toilet Aids | 51.83 | 34 |
| 15 | TSCAL01 | SectorCare Toilet Aid with Support Legs and Armrests | Toilet Aids | 47.97 | 42 |
| 16 | TSFST01WHI | SectorCare Height Adjustable Toilet Safety Frame with Suction Feet | Toilet Aids | 41.38 | 22 |
| 17 | BTST01 | SectorCare Portable Bedside Table | Bed Aids | 72.00 | 25 |
| 18 | SSFAL01WHI | SectorCare Standing Assist Frame | Bed Aids | 38.69 | 14 |
| 19 | FBRST01WHI | SectorCare Folding Bed Rail with Safety Handle | Bed Aids | 34.20 | 16 |
| 20 | WCSPCR2 | SectorCare Propel Wheelchair - Reclining | Manual Wheelchair | 546.00 | 20 |

### SC-1130 — 2026-11-30 — Gentle Last Chance

20/20 products · 7 categories · QA: PASS · lead product matches banner theme: yes

| # | SKU | Product | Category | AUD | Live stock |
|---|-----|---------|----------|-----|-----------|
| 1 | TSFAL01MSIL | SectorCare Height Adjustable Toilet Safety Frame with Large Suction Feet | Toilet Aids | 37.97 | 66 |
| 2 | WAIR01BLA | SectorCare Height-Adjustable Indoor Walker with Two Trays | Walker Frame | 175.10 | 23 |
| 3 | FWALSSIL | SectorCare Foldable Aluminium Walker | Walker Frame | 70.40 | 46 |
| 4 | FWALWMSIL | SectorCare Foldable Aluminium Walker with Wheels | Walker Frame | 46.06 | 51 |
| 5 | RLT02CHA | SectorCare GlideRoll Premium Rollator Walker - Champagne | Rollators | 243.90 | 48 |
| 6 | RLT04BLA | SectorCare TrailGlide Suspension Rollator Walker - Black | Rollators | 243.00 | 18 |
| 7 | RLT03GRE | SectorCare ComfortRoll Rollator Walker with Backrest - Grey | Rollators | 141.83 | 29 |
| 8 | CTALMSILM | SectorCare Aluminium Underarm Crutches | Walking Aid | 29.34 | 65 |
| 9 | FCTAL01 | SectorCare Adjustable Forearm Crutch | Walking Aid | 23.47 | 85 |
| 10 | CALTR01BRO | SectorCare Large Rubber Tip Adjustable Walking Cane  – Bronze | Walking Aid | 21.60 | 94 |
| 11 | CMAL01MSIL | SectorCare Lightweight Aluminium Commode Chair with Removable Armrests | Bath Aids | 61.20 | 42 |
| 12 | SCAL03SSIL | SectorCare Foldable Shower Chair with Backrest and Handles | Bath Aids | 55.80 | 83 |
| 13 | CSW01MSIL | SectorCare 3-in-1 Folding Shower Chair, Commode and Walker – Blue | Bath Aids | 49.68 | 77 |
| 14 | THRAL02SSIL | SectorCare Height-Adjustable Raised Toilet Seat with Flip-Up Armrests | Toilet Aids | 101.27 | 60 |
| 15 | THRAL01SSIL | SectorCare Raised Toilet Seat with Flip-Up Armrests | Toilet Aids | 51.83 | 34 |
| 16 | TSCAL01 | SectorCare Toilet Aid with Support Legs and Armrests | Toilet Aids | 47.97 | 42 |
| 17 | BTST01 | SectorCare Portable Bedside Table | Bed Aids | 72.00 | 25 |
| 18 | SSFAL01WHI | SectorCare Standing Assist Frame | Bed Aids | 38.69 | 14 |
| 19 | FBRST01WHI | SectorCare Folding Bed Rail with Safety Handle | Bed Aids | 34.20 | 16 |
| 20 | WCSPCR2 | SectorCare Propel Wheelchair - Reclining | Manual Wheelchair | 546.00 | 20 |

Products appearing in more than one SC email: 26 of 35 distinct (pool is smaller than emails × 20; no product repeats inside a single email).

#### SC SKUs excluded (list-qualified but failed a live rule)

| SKU | Product | Reason |
|-----|---------|--------|
| EMSLB2 | Infinity Motion Electric Mobility Scooter | excluded by instruction: scooter / electric wheelchair |
| EWCP1 | Infinity Air 1 Electric Wheelchair | live stock 3 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25); excluded by instruction: scooter / electric wheelchair |
| EWCS1R | Infinity Comfort Electric Wheelchair – Blue | live stock 7 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25); excluded by instruction: scooter / electric wheelchair |
| RLT02HDBLA | SectorCare GlideRoll Heavy Duty Rollator Walker - Black | live stock 9 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| WCP1 | SectorCare Airflex  1 Portable Wheelchair | live stock 3 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| WCP1H | SectorCare Airflex 2 Portable Wheelchair- Headrest | live stock 5 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| WCSP3 | SectorCare Aero Portable Wheelchair | live stock 7 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |
| WCSPC2 | SectorCare Propel Wheelchair- Self Propelled | live stock 7 (below feature threshold 10: SKU-list Notes rule, 9 or fewer = do not feature; number-series under 25) |

