#!/usr/bin/env python3
import os
import urllib.request
from PIL import Image, ImageEnhance, ImageOps

PRODUCT_PHOTO_MAP = {
    # 1. The Vendôme Royal Rivière Necklace
    "necklace-001": {
        "source": "photo-1599643478518-a784e5dc4c8f",
        "lifestyle_source": "photo-1544816155-12df9643f363",
    },
    # 2. The Empress Emerald & Diamond Cascade
    "necklace-002": {
        "source": "photo-1599643477877-530eb83abc8e",
        "lifestyle_source": "photo-1534528741775-53994a69daeb",
    },
    # 3. The Celestial Crescent Diamond Talisman
    "necklace-003": {
        "source": "photo-1506630448388-4e683c67ddb0",
        "lifestyle_source": "photo-1517841905240-472988babdf9",
    },
    # 4. L'Étoile Solitaire 5.20ct Diamond Ring
    "ring-001": {
        "source": "photo-1605100804763-247f67b3557e",
        "lifestyle_source": "photo-1598560917505-59a3ad559071",
    },
    # 5. The Ceylon Royal Sapphire Halo Ring
    "ring-002": {
        "source": "photo-1602751584552-8ba73aad10e1",
        "lifestyle_source": "photo-1606760227091-3dd870d97f1d",
    },
    # 6. The Burmese Pigeon Blood Ruby Ring
    "ring-003": {
        "source": "photo-1603561591411-07134e71a2a9",
        "lifestyle_source": "photo-1615655406736-b37c4fabf923",
    },
    # 7. Imperial Chandelier Diamond Drop Earrings
    "earrings-001": {
        "source": "photo-1630019852942-f89202989a59",
        "lifestyle_source": "photo-1539571696357-5a69c17a67c6",
    },
    # 8. South Sea Golden Pearl & Diamond Drops
    "earrings-002": {
        "source": "photo-1635767798638-3e25273a8236",
        "lifestyle_source": "photo-1535632066927-ab7c9ab60908",
    },
    # 9. The Vendôme Serpent d'Or Diamond Bangle
    "bracelet-001": {
        "source": "photo-1573408301185-9146fe634ad0",
        "lifestyle_source": "photo-1524504388940-b1c1722653e1",
    },
    # 10. Haute Rivière 15ct Diamond Tennis Bracelet
    "bracelet-002": {
        "source": "photo-1600003014755-ba31aa59c4b6",
        "lifestyle_source": "photo-1508296695146-257a814070b4",
    },
    # 11. The 1928 Art Déco Geometric Bangle
    "bangle-001": {
        "source": "photo-1570891836654-d4961a7b6929",
        "lifestyle_source": "photo-1583939003579-730e3918a45a",
    },
    # 12. The Royal Bridal Tiara & Rivière Parure
    "bridal-001": {
        "source": "photo-1588444837495-c6cfeb53f32d",
        "lifestyle_source": "photo-1519741497674-611481863552",
    },
}

OUT_DIR = "public/images/products"
TEMP_DIR = "public/images/products/temp"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TEMP_DIR, exist_ok=True)

def download_image(photo_id, target_path):
    url = f"https://images.unsplash.com/{photo_id}?auto=format&fit=crop&w=1600&q=90"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=12) as response, open(target_path, "wb") as f:
        f.write(response.read())

print("Downloading and processing unique product imagery...")

for pid, cfg in PRODUCT_PHOTO_MAP.items():
    print(f"Processing {pid}...")
    src_file = os.path.join(TEMP_DIR, f"{pid}_src.jpg")
    life_file = os.path.join(TEMP_DIR, f"{pid}_life.jpg")
    
    download_image(cfg["source"], src_file)
    download_image(cfg["lifestyle_source"], life_file)
    
    im_main = Image.open(src_file).convert("RGB")
    im_life = Image.open(life_file).convert("RGB")
    
    w, h = im_main.size
    
    # 1. Front View: Centered, square high-clarity crop
    min_dim = min(w, h)
    left = (w - min_dim) // 2
    top = (h - min_dim) // 2
    im_front = im_main.crop((left, top, left + min_dim, top + min_dim)).resize((1000, 1000), Image.Resampling.LANCZOS)
    im_front = ImageEnhance.Sharpness(im_front).enhance(1.2)
    front_path = os.path.join(OUT_DIR, f"{pid}-front.jpg")
    im_front.save(front_path, "JPEG", quality=92)
    
    # 2. Side View: Slightly offset profile crop with subtle perspective depth
    crop_w = int(min_dim * 0.88)
    crop_h = int(min_dim * 0.88)
    left_side = max(0, min(w - crop_w, int(left * 0.75)))
    top_side = max(0, min(h - crop_h, int(top * 0.85)))
    im_side = im_main.crop((left_side, top_side, left_side + crop_w, top_side + crop_h)).resize((1000, 1000), Image.Resampling.LANCZOS)
    im_side = ImageEnhance.Contrast(im_side).enhance(1.05)
    side_path = os.path.join(OUT_DIR, f"{pid}-side.jpg")
    im_side.save(side_path, "JPEG", quality=92)
    
    # 3. Macro Detail View: Tight 50% zoom into center pavilion / stone setting
    detail_w = int(min_dim * 0.52)
    detail_h = int(min_dim * 0.52)
    center_x = w // 2
    center_y = h // 2
    d_left = center_x - detail_w // 2
    d_top = center_y - detail_h // 2
    im_detail = im_main.crop((d_left, d_top, d_left + detail_w, d_top + detail_h)).resize((1000, 1000), Image.Resampling.LANCZOS)
    im_detail = ImageEnhance.Sharpness(im_detail).enhance(1.3)
    detail_path = os.path.join(OUT_DIR, f"{pid}-detail.jpg")
    im_detail.save(detail_path, "JPEG", quality=92)
    
    # 4. Lifestyle View: Haute couture portrait crop showing wear context
    lw, lh = im_life.size
    l_min = min(lw, lh)
    l_left = (lw - l_min) // 2
    l_top = (lh - l_min) // 2
    im_lifestyle = im_life.crop((l_left, l_top, l_left + l_min, l_top + l_min)).resize((1000, 1000), Image.Resampling.LANCZOS)
    lifestyle_path = os.path.join(OUT_DIR, f"{pid}-lifestyle.jpg")
    im_lifestyle.save(lifestyle_path, "JPEG", quality=92)
    
    print(f"  ✓ Saved {pid}-front, {pid}-side, {pid}-detail, {pid}-lifestyle")

# Cleanup temp
import shutil
shutil.rmtree(TEMP_DIR, ignore_errors=True)
print("All unique images processed successfully!")

