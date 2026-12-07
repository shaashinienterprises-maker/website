export interface CatalogProduct {
  id: string;
  name: string;
  image: string;
  price: number;
  mrp: number;
  stock: number;
}

const image = (photoId: string) =>
  `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=800&q=75`;

const seedRows = [
  ["p-doms-24-pencils", "DOMS Deluxe 24-Shade Colour Pencils", "1629652487043-fb2825838f8c", 149, 199, 80],
  ["p-rainbow-pencils", "Rainbow Wooden Colour Pencil Pack (12)", "1607081758973-b85919737e26", 85, 110, 120],
  ["p-artist-pencil-tin", "Artist Sketching Pencil Set in Tin (36)", "1501349800519-48093d60bde0", 399, 499, 35],
  ["p-gel-pens-10", "Fighting Gel Pens \u2014 Pack of 10", "1513542789411-b6a5d4f31634", 120, 150, 150],
  ["p-classmate-notebook", "Classmate Long Notebook \u2014 172 Pages", "1591195852468-03a01d1375d6", 60, 70, 300],
  ["p-a4-spiral-3", "A4 Spiral Hardbound Project Notebook (Pack of 3)", "1631173716529-fd1696a807b0", 270, 340, 60],
  ["p-kraft-diary", "Kraft Cover Spiral Diary", "1651761409007-0395097c269d", 140, 180, 90],
  ["p-leather-journal", "Premium Hardbound Journal with Elastic", "1501618669935-18b6ecb13d6d", 299, 399, 40],
  ["p-geometry-box", "Classmate Geometry & Maths Tool Box", "1615988938302-bd2a5a7023bc", 185, 230, 70],
  ["p-desk-essentials", "Desk Essentials Kit \u2014 Stapler, Scissors & More", "1654931800100-2ecf6eee7c64", 349, 450, 25],
  ["p-school-backpack", "Comfy School Backpack 22L", "1765516833058-c322c800fee1", 799, 1199, 18],
  ["p-pastel-crayons", "Soft Pastel Crayons \u2014 48 Shades", "1635713926737-a55bbbef104e", 249, 320, 45],
  ["p-paint-brush-set", "Artist Paint Brush Set (3 Pcs)", "1513364776144-60967b0f800f", 199, 260, 55],
  ["p-watercolour-kit", "Kids Watercolour & Poster Paint Kit", "1632494057327-c492dccde461", 329, 399, 30],
  ["p-craft-box", "Creative Craft Box \u2014 Paper Shapes & Colours", "1616706161242-f1d591350d1c", 449, 599, 20],
  ["p-teddy-classic", "Cuddly Brown Teddy Bear (40 cm)", "1648311203209-da34f7d0d800", 599, 799, 30],
  ["p-teddy-bow", "Teddy with Red Bow \u2014 Gift Edition", "1556012018-50c5c0da73bf", 449, 599, 40],
  ["p-teddy-mini", "Mini Plush Bear with Green Ribbon", "1652501595862-1d06fe543544", 249, 349, 65],
  ["p-rubiks-3x3", "Speed Cube 3x3 Puzzle", "1703868670281-f326d3423e1a", 199, 299, 100],
  ["p-jigsaw-500", "Landscape Jigsaw Puzzle \u2014 500 Pieces", "1588591795084-1770cb3be374", 399, 499, 35],
  ["p-kids-puzzle", "Kids Floor Puzzle \u2014 48 Big Pieces", "1574492909706-09f2b2f0d909", 299, 399, 50],
  ["p-blocks-rainbow", "Rainbow Building Bricks (120 Pcs)", "1587654780291-39c9404d746b", 899, 1199, 22],
  ["p-blocks-stack", "Stacking Brick Tower Set", "1644175897056-50f4d3a9a827", 549, 699, 30],
  ["p-blocks-jumbo", "Jumbo Toddler Blocks (60 Pcs)", "1633469924738-52101af51d87", 699, 999, 15],
  ["p-nesting-tower", "Animal Nesting & Stacking Block Tower", "1484820540004-14229fe36ca4", 349, 499, 40],
  ["p-monster-cars", "Speedster Die-Cast Monster Cars (Set of 2)", "1532330393533-443990a51d10", 299, 399, 60],
  ["p-construction-truck", "Heavy Duty Construction Truck", "1599376672737-bd66af54c8f5", 420, 550, 25],
  ["p-train-set", "Wooden Toy Train & Learning Blocks", "1545558014-8692077e9b5c", 749, 999, 12],
  ["p-lays-classic", "Lay's Classic Salted Potato Chips (115g)", "1599493356626-9fdbdabfd9bd", 50, 55, 200],
  ["p-lays-magic-masala", "Lay's India's Magic Masala (90g)", "1613919113640-25732ec5e61f", 40, 40, 220],
  ["p-kurkure-masala", "Kurkure Masala Munch (90g)", "1699666397768-0126340e880a", 20, 20, 300],
  ["p-bingo-nachos", "Bingo Nachos Cheese Chips (150g)", "1582169296194-e4d644c48063", 60, 70, 90],
  ["p-haldiram-chips", "Haldiram's Salted Wafers (200g)", "1647764430080-6000fbe7efee", 80, 95, 110],
  ["p-act2-popcorn", "Act II Butter Popcorn (Ready to Eat)", "1691480213129-106b2c7d1ee8", 45, 50, 140],
  ["p-dairy-milk-silk", "Cadbury Dairy Milk Silk (150g)", "1623660053975-cf75a8be0908", 175, 190, 70],
  ["p-dark-chocolate", "Amul Dark Chocolate 55% (150g)", "1610450949065-1f2841536c88", 150, 170, 60],
  ["p-choco-hamper", "Assorted Chocolate Gift Box", "1621939514649-280e2ee25f60", 499, 649, 25],
  ["p-silk-bites", "Cadbury Silk Bites & Crispies Duo", "1599490659101-963323d1da50", 120, 140, 80],
  ["p-kitkat-mix", "KitKat & Friends Party Pack", "1772984963856-ae3d2b33caa5", 299, 349, 35],
  ["p-bourbon", "Britannia Bourbon Chocolate Cream Biscuits", "1619201238590-4d45d078fec5", 30, 35, 250],
  ["p-choco-chip-cookies", "Unibic Choco Chip Cookies (Pack of 2)", "1604565011092-c0fa4416f80f", 80, 90, 120],
  ["p-good-day", "Britannia Good Day Butter Cookies", "1576717585968-8ea8166b89b8", 40, 45, 200],
  ["p-oatmeal-cookies", "Sunfeast Oat & Raisin Cookies", "1590400926865-1c70a2586bb5", 70, 85, 90],
  ["p-gummy-bears", "Haribo Gold Bears Gummies (160g)", "1635342219731-4ae2bf39e1e9", 149, 175, 75],
  ["p-candy-jar", "Assorted Fruit Candy Jar", "1517683551739-7f3f08efba84", 99, 120, 60],
  ["p-jelly-beans", "Rainbow Jelly Beans", "1582058091505-f87a2e55a40f", 60, 75, 110],
  ["p-frooti-pack", "Fresh Fruit Juice Bottles (Pack of 3)", "1650547001322-145ff2c0bed7", 150, 180, 50],
  ["p-orange-juice", "Real Orange Juice (1L)", "1640213505284-21352ee0d76b", 120, 135, 70],
  ["p-tetra-juice", "Tetra Pack Apple Juice (200ml \u00d7 6)", "1721819100024-9efed0bfd038", 150, 170, 80],
] as const;

export const CATALOG = new Map<string, CatalogProduct>(
  seedRows.map(([id, name, photoId, price, mrp, stock]) => [
    id,
    { id, name, image: image(photoId), price, mrp, stock },
  ]),
);
