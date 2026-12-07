"""Idempotent seed: catalog products (upsert by id), admin + demo users, one demo order.

Run: cd /app/backend && python seed.py
"""

import asyncio
from datetime import datetime, timedelta, timezone

from lib.auth import hash_password
from lib.db import db, ensure_indexes


def img(pid: str) -> str:
    return f"https://images.unsplash.com/photo-{pid}?auto=format&fit=crop&w=800&q=75"


# (id, name, section, category, brand, price, mrp, [photo ids], stock, rating, reviews, tags, description)
P = [
    # ---------- Stationery ----------
    ("p-doms-24-pencils", "DOMS Deluxe 24-Shade Colour Pencils", "stationery", "pens-pencils", "DOMS", 149, 199, ["1629652487043-fb2825838f8c", "1609881532802-493ca789f868"], 80, 4.6, 1240, ["bestseller"], "Bright, break-resistant colour pencils with smooth lay-down — perfect for school projects and colouring books."),
    ("p-rainbow-pencils", "Rainbow Wooden Colour Pencil Pack (12)", "stationery", "pens-pencils", "Camlin", 85, 110, ["1607081758973-b85919737e26", "1513542789411-b6a5d4f31634"], 120, 4.4, 860, [], "Classic hexagonal wooden pencils in 12 vivid shades with pre-sharpened tips."),
    ("p-artist-pencil-tin", "Artist Sketching Pencil Set in Tin (36)", "stationery", "pens-pencils", "Faber-Castell", 399, 499, ["1501349800519-48093d60bde0"], 35, 4.7, 540, ["new"], "Premium sketching and colouring set for budding artists, packed in a reusable metal tin."),
    ("p-gel-pens-10", "Fighting Gel Pens — Pack of 10", "stationery", "pens-pencils", "Reynolds", 120, 150, ["1513542789411-b6a5d4f31634"], 150, 4.3, 980, ["bestseller"], "Smooth-flow gel pens with comfort grip. Ideal for exams and daily notes."),
    ("p-classmate-notebook", "Classmate Long Notebook — 172 Pages", "stationery", "notebooks", "Classmate", 60, 70, ["1591195852468-03a01d1375d6", "1483546416237-76fd26bbcdd1"], 300, 4.5, 2210, ["bestseller"], "Single-ruled long notebook with bright white, smooth paper."),
    ("p-a4-spiral-3", "A4 Spiral Hardbound Project Notebook (Pack of 3)", "stationery", "notebooks", "Classmate", 270, 340, ["1631173716529-fd1696a807b0"], 60, 4.4, 410, [], "Hardbound spiral notebooks for projects, lab records and journalling."),
    ("p-kraft-diary", "Kraft Cover Spiral Diary", "stationery", "notebooks", "Navneet", 140, 180, ["1651761409007-0395097c269d"], 90, 4.2, 230, ["new"], "Eco-friendly kraft cover diary with dotted pages — great for bullet journals."),
    ("p-leather-journal", "Premium Hardbound Journal with Elastic", "stationery", "notebooks", "Paperkraft", 299, 399, ["1501618669935-18b6ecb13d6d"], 40, 4.6, 315, [], "Hardbound journal with ribbon marker and elastic closure."),
    ("p-geometry-box", "Classmate Geometry & Maths Tool Box", "stationery", "school-supplies", "Classmate", 185, 230, ["1615988938302-bd2a5a7023bc"], 70, 4.5, 690, ["bestseller"], "Compass, divider, protractor, set squares, scale, eraser and sharpener in one sturdy box."),
    ("p-desk-essentials", "Desk Essentials Kit — Stapler, Scissors & More", "stationery", "school-supplies", "Kangaro", 349, 450, ["1654931800100-2ecf6eee7c64"], 25, 4.3, 180, [], "Stapler, scissors, calculator and sticky notes — everything a study desk needs."),
    ("p-school-backpack", "Comfy School Backpack 22L", "stationery", "school-supplies", "Skybags", 799, 1199, ["1765516833058-c322c800fee1"], 18, 4.4, 520, ["combo"], "Water-resistant 22L backpack with padded straps and bottle pocket."),
    ("p-pastel-crayons", "Soft Pastel Crayons — 48 Shades", "stationery", "art-craft", "Camlin", 249, 320, ["1635713926737-a55bbbef104e"], 45, 4.6, 380, ["new"], "Rich, blendable soft pastels for drawing, shading and craft."),
    ("p-paint-brush-set", "Artist Paint Brush Set (3 Pcs)", "stationery", "art-craft", "Camel", 199, 260, ["1513364776144-60967b0f800f"], 55, 4.2, 140, [], "Round and flat synthetic brushes for watercolour and acrylic painting."),
    ("p-watercolour-kit", "Kids Watercolour & Poster Paint Kit", "stationery", "art-craft", "Camel", 329, 399, ["1632494057327-c492dccde461"], 30, 4.5, 260, ["combo"], "Watercolour cakes, poster colours, palette and brushes — a complete starter kit."),
    ("p-craft-box", "Creative Craft Box — Paper Shapes & Colours", "stationery", "art-craft", "Funskool", 449, 599, ["1616706161242-f1d591350d1c"], 20, 4.4, 175, [], "Hours of DIY fun with paper cut-outs, pencils, glue and stickers."),
    # ---------- Toys ----------
    ("p-teddy-classic", "Cuddly Brown Teddy Bear (40 cm)", "toys", "soft-toys", "Archies", 599, 799, ["1648311203209-da34f7d0d800", "1641085809270-71f722611ce1"], 30, 4.7, 890, ["bestseller"], "Super-soft, huggable teddy bear made with child-safe fabric."),
    ("p-teddy-bow", "Teddy with Red Bow — Gift Edition", "toys", "soft-toys", "Archies", 449, 599, ["1556012018-50c5c0da73bf"], 40, 4.5, 410, [], "Adorable gift teddy with a satin bow — perfect for birthdays."),
    ("p-teddy-mini", "Mini Plush Bear with Green Ribbon", "toys", "soft-toys", "Mirada", 249, 349, ["1652501595862-1d06fe543544"], 65, 4.3, 220, ["new"], "Pocket-sized plush buddy for little hands."),
    ("p-rubiks-3x3", "Speed Cube 3x3 Puzzle", "toys", "games-puzzles", "Funskool", 199, 299, ["1703868670281-f326d3423e1a", "1597914377769-db5167cb0221"], 100, 4.6, 1320, ["bestseller"], "Smooth-turning 3x3 speed cube that builds focus and problem-solving."),
    ("p-jigsaw-500", "Landscape Jigsaw Puzzle — 500 Pieces", "toys", "games-puzzles", "Frank", 399, 499, ["1588591795084-1770cb3be374"], 35, 4.4, 270, [], "A beautiful 500-piece puzzle for family game nights."),
    ("p-kids-puzzle", "Kids Floor Puzzle — 48 Big Pieces", "toys", "games-puzzles", "Frank", 299, 399, ["1574492909706-09f2b2f0d909"], 50, 4.5, 330, [], "Large chunky pieces that are easy for little ones to grip."),
    ("p-blocks-rainbow", "Rainbow Building Bricks (120 Pcs)", "toys", "building-blocks", "Lego", 899, 1199, ["1587654780291-39c9404d746b", "1631106254201-ffbee2305c5b"], 22, 4.8, 760, ["bestseller"], "Classic interlocking bricks to build anything you imagine."),
    ("p-blocks-stack", "Stacking Brick Tower Set", "toys", "building-blocks", "Lego", 549, 699, ["1644175897056-50f4d3a9a827"], 30, 4.5, 280, [], "Colourful stacking bricks that teach colours and balance."),
    ("p-blocks-jumbo", "Jumbo Toddler Blocks (60 Pcs)", "toys", "building-blocks", "Funskool", 699, 999, ["1633469924738-52101af51d87"], 15, 4.6, 190, ["new"], "Big, safe blocks for toddlers aged 18 months and up."),
    ("p-nesting-tower", "Animal Nesting & Stacking Block Tower", "toys", "building-blocks", "Funskool", 349, 499, ["1484820540004-14229fe36ca4"], 40, 4.4, 360, [], "Nesting cubes with animals and numbers for early learning."),
    ("p-monster-cars", "Speedster Die-Cast Monster Cars (Set of 2)", "toys", "vehicles", "Hot Wheels", 299, 399, ["1532330393533-443990a51d10"], 60, 4.5, 640, ["bestseller"], "Sturdy die-cast monster trucks with big rubber tyres."),
    ("p-construction-truck", "Heavy Duty Construction Truck", "toys", "vehicles", "Centy", 420, 550, ["1599376672737-bd66af54c8f5"], 25, 4.3, 210, [], "Pull-back construction truck with movable digger arm."),
    ("p-train-set", "Wooden Toy Train & Learning Blocks", "toys", "vehicles", "Funskool", 749, 999, ["1545558014-8692077e9b5c"], 12, 4.7, 150, ["new", "combo"], "Wooden train with colourful carriages and letter blocks."),
    # ---------- Snacks ----------
    ("p-lays-classic", "Lay's Classic Salted Potato Chips (115g)", "snacks", "chips", "Lay's", 50, 55, ["1599493356626-9fdbdabfd9bd"], 200, 4.6, 3100, ["bestseller"], "Thin, crispy golden potato chips with just the right amount of salt."),
    ("p-lays-magic-masala", "Lay's India's Magic Masala (90g)", "snacks", "chips", "Lay's", 40, 40, ["1613919113640-25732ec5e61f"], 220, 4.7, 4200, ["bestseller"], "India's favourite spicy masala potato chips."),
    ("p-kurkure-masala", "Kurkure Masala Munch (90g)", "snacks", "chips", "Kurkure", 20, 20, ["1699666397768-0126340e880a"], 300, 4.5, 2800, [], "Crunchy corn puffs with tangy masala flavour."),
    ("p-bingo-nachos", "Bingo Nachos Cheese Chips (150g)", "snacks", "chips", "Bingo", 60, 70, ["1582169296194-e4d644c48063"], 90, 4.3, 640, ["new"], "Crunchy triangle nachos with a cheesy coating."),
    ("p-haldiram-chips", "Haldiram's Salted Wafers (200g)", "snacks", "chips", "Haldiram's", 80, 95, ["1647764430080-6000fbe7efee"], 110, 4.4, 720, [], "Light and crispy salted potato wafers — family pack."),
    ("p-act2-popcorn", "Act II Butter Popcorn (Ready to Eat)", "snacks", "chips", "Act II", 45, 50, ["1691480213129-106b2c7d1ee8", "1578849278619-e73505e9610f"], 140, 4.2, 510, [], "Buttery, fluffy popcorn — perfect for movie night."),
    ("p-dairy-milk-silk", "Cadbury Dairy Milk Silk (150g)", "snacks", "chocolates", "Cadbury", 175, 190, ["1623660053975-cf75a8be0908"], 70, 4.8, 2600, ["bestseller"], "Smooth, creamy and indulgent milk chocolate."),
    ("p-dark-chocolate", "Amul Dark Chocolate 55% (150g)", "snacks", "chocolates", "Amul", 150, 170, ["1610450949065-1f2841536c88"], 60, 4.5, 880, [], "Rich dark chocolate with 55% cocoa."),
    ("p-choco-hamper", "Assorted Chocolate Gift Box", "snacks", "chocolates", "Nestlé", 499, 649, ["1621939514649-280e2ee25f60"], 25, 4.7, 430, ["combo"], "A box of assorted favourite chocolate bars — the perfect gift."),
    ("p-silk-bites", "Cadbury Silk Bites & Crispies Duo", "snacks", "chocolates", "Cadbury", 120, 140, ["1599490659101-963323d1da50"], 80, 4.4, 390, ["new"], "Bite-sized silk chocolates with crunchy crispies."),
    ("p-kitkat-mix", "KitKat & Friends Party Pack", "snacks", "chocolates", "Nestlé", 299, 349, ["1772984963856-ae3d2b33caa5"], 35, 4.6, 300, [], "Party pack of crunchy wafer and caramel chocolates."),
    ("p-bourbon", "Britannia Bourbon Chocolate Cream Biscuits", "snacks", "biscuits", "Britannia", 30, 35, ["1619201238590-4d45d078fec5"], 250, 4.6, 1900, ["bestseller"], "Classic chocolate biscuits with rich chocolate cream."),
    ("p-choco-chip-cookies", "Unibic Choco Chip Cookies (Pack of 2)", "snacks", "biscuits", "Unibic", 80, 90, ["1604565011092-c0fa4416f80f", "1558961363-fa8fdf82db35"], 120, 4.5, 760, [], "Buttery cookies loaded with chocolate chips."),
    ("p-good-day", "Britannia Good Day Butter Cookies", "snacks", "biscuits", "Britannia", 40, 45, ["1576717585968-8ea8166b89b8"], 200, 4.4, 1400, [], "Crunchy butter cookies — a tea-time favourite."),
    ("p-oatmeal-cookies", "Sunfeast Oat & Raisin Cookies", "snacks", "biscuits", "Sunfeast", 70, 85, ["1590400926865-1c70a2586bb5"], 90, 4.3, 340, ["new"], "Wholesome oat cookies with juicy raisins."),
    ("p-gummy-bears", "Haribo Gold Bears Gummies (160g)", "snacks", "candies", "Haribo", 149, 175, ["1635342219731-4ae2bf39e1e9"], 75, 4.7, 960, ["bestseller"], "Chewy, fruity gummy bears loved by kids and adults alike."),
    ("p-candy-jar", "Assorted Fruit Candy Jar", "snacks", "candies", "Parle", 99, 120, ["1517683551739-7f3f08efba84"], 60, 4.3, 280, [], "A jar of colourful fruit-flavoured candies."),
    ("p-jelly-beans", "Rainbow Jelly Beans", "snacks", "candies", "Alpenliebe", 60, 75, ["1582058091505-f87a2e55a40f"], 110, 4.2, 210, [], "Bright, chewy jelly beans in assorted fruit flavours."),
    ("p-frooti-pack", "Fresh Fruit Juice Bottles (Pack of 3)", "snacks", "beverages", "Paper Boat", 150, 180, ["1650547001322-145ff2c0bed7"], 50, 4.4, 330, ["combo"], "Mango, guava and orange juices — chilled refreshment."),
    ("p-orange-juice", "Real Orange Juice (1L)", "snacks", "beverages", "Real", 120, 135, ["1640213505284-21352ee0d76b"], 70, 4.3, 520, [], "100% orange juice, no added preservatives."),
    ("p-tetra-juice", "Tetra Pack Apple Juice (200ml × 6)", "snacks", "beverages", "Tropicana", 150, 170, ["1721819100024-9efed0bfd038"], 80, 4.2, 260, ["new"], "Lunchbox-friendly apple juice tetra packs."),
]

HIGHLIGHTS = {
    "stationery": ["Child-safe, non-toxic materials", "Ideal for school & home", "Quality checked before dispatch"],
    "toys": ["BIS certified & child safe", "Recommended for ages 3+", "Gift-wrap friendly packaging"],
    "snacks": ["Freshly stocked, long shelf life", "Sealed hygienic packaging", "Vegetarian"],
}


async def main() -> None:
    await ensure_indexes()
    base = datetime.now(timezone.utc)
    for idx, (pid, name, section, cat, brand, price, mrp, photos, stock, rating, reviews, tags, desc) in enumerate(P):
        doc = {
            "id": pid, "name": name, "section": section, "category": cat, "brand": brand,
            "price": float(price), "mrp": float(mrp), "image": img(photos[0]), "images": [img(x) for x in photos],
            "stock": stock, "rating": rating, "reviews_count": reviews, "tags": tags, "description": desc,
            "highlights": HIGHLIGHTS[section], "created_at": base - timedelta(days=idx),
        }
        await db.products.update_one({"id": pid}, {"$setOnInsert": doc}, upsert=True)

    users = [
        ("user_admin00001", "admin@shaashini.com", "Shaashini Admin", "Admin@123", "admin"),
        ("user_demo000001", "demo@shaashini.com", "Priya Sharma", "Demo@123", "customer"),
    ]
    for uid, email, name, pw, role in users:
        await db.users.update_one(
            {"email": email},
            {"$set": {"password_hash": hash_password(pw), "role": role},
             "$setOnInsert": {"user_id": uid, "email": email, "name": name, "phone": "9876543210",
                              "picture": None, "created_at": base}},
            upsert=True,
        )

    if not await db.orders.find_one({"order_number": "SHA-100001"}):
        lays = await db.products.find_one({"id": "p-lays-classic"}, {"_id": 0})
        pencils = await db.products.find_one({"id": "p-doms-24-pencils"}, {"_id": 0})
        items = [
            {"product_id": lays["id"], "name": lays["name"], "image": lays["image"], "price": lays["price"], "mrp": lays["mrp"], "quantity": 2},
            {"product_id": pencils["id"], "name": pencils["name"], "image": pencils["image"], "price": pencils["price"], "mrp": pencils["mrp"], "quantity": 1},
        ]
        subtotal = 2 * lays["price"] + pencils["price"]
        t0 = base - timedelta(days=2)
        await db.orders.insert_one({
            "id": "order-demo-0001", "order_number": "SHA-100001", "user_id": "user_demo000001",
            "customer_email": "demo@shaashini.com", "items": items,
            "address": {"full_name": "Priya Sharma", "phone": "9876543210", "line1": "12, MG Road",
                        "line2": "Near City Mall", "city": "Bengaluru", "state": "Karnataka", "pincode": "560001"},
            "payment_method": "cod", "subtotal": subtotal, "delivery_fee": 40.0, "discount": 0.0,
            "total": subtotal + 40.0, "coupon": None, "status": "shipped",
            "status_history": [
                {"status": "placed", "at": t0},
                {"status": "packed", "at": t0 + timedelta(hours=5)},
                {"status": "shipped", "at": t0 + timedelta(days=1)},
            ],
            "created_at": t0,
        })
    print(f"Seeded {len(P)} products, {len(users)} users, demo order SHA-100001")


if __name__ == "__main__":
    asyncio.run(main())
