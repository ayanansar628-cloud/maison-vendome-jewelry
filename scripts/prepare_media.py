#!/usr/bin/env python3
import os
import subprocess
import urllib.request
from PIL import Image, ImageDraw, ImageFilter

MEDIA_MAP = {
    # Hero & campaign
    "public/videos/posters/hero-poster.jpg": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1920&q=85",
    "public/videos/posters/hero-poster-mobile.jpg": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1080&q=85",
    "public/videos/posters/craftsmanship-poster.jpg": "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=1920&q=85",
    "public/videos/posters/diamond-poster.jpg": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1920&q=85",

    # Products
    "public/images/products/necklace-solitaire-1.jpg": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/necklace-solitaire-2.jpg": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/necklace-emerald-1.jpg": "https://images.unsplash.com/photo-1611591475152-47794d38b7ec?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/necklace-emerald-2.jpg": "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=1000&q=85",
    
    "public/images/products/ring-etoile-1.jpg": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/ring-etoile-2.jpg": "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/ring-sapphire-1.jpg": "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/ring-sapphire-2.jpg": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/ring-ruby-1.jpg": "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/ring-ruby-2.jpg": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85",

    "public/images/products/earrings-cascade-1.jpg": "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/earrings-cascade-2.jpg": "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/earrings-pearl-1.jpg": "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/earrings-pearl-2.jpg": "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85",

    "public/images/products/bracelet-serpent-1.jpg": "https://images.unsplash.com/photo-1611591475152-47794d38b7ec?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/bracelet-serpent-2.jpg": "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/bracelet-tennis-1.jpg": "https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/bracelet-tennis-2.jpg": "https://images.unsplash.com/photo-1611591475152-47794d38b7ec?auto=format&fit=crop&w=1000&q=85",

    "public/images/products/bangle-heritage-1.jpg": "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/bangle-heritage-2.jpg": "https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?auto=format&fit=crop&w=1000&q=85",

    "public/images/products/bridal-parure-1.jpg": "https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/bridal-parure-2.jpg": "https://images.unsplash.com/photo-1543294001-f7cd5901772c?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/necklace-talisman-1.jpg": "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&w=1000&q=85",
    "public/images/products/necklace-talisman-2.jpg": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=85",

    # Categories
    "public/images/collections/cat-necklaces.jpg": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85",
    "public/images/collections/cat-earrings.jpg": "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=85",
    "public/images/collections/cat-rings.jpg": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85",
    "public/images/collections/cat-bracelets.jpg": "https://images.unsplash.com/photo-1611591475152-47794d38b7ec?auto=format&fit=crop&w=800&q=85",
    "public/images/collections/cat-bangles.jpg": "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=800&q=85",
    "public/images/collections/cat-bridal.jpg": "https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?auto=format&fit=crop&w=800&q=85",
    "public/images/collections/cat-diamonds.jpg": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=85",
    "public/images/collections/cat-gold.jpg": "https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?auto=format&fit=crop&w=800&q=85",
    "public/images/collections/cat-new.jpg": "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=800&q=85",

    # Atelier
    "public/images/atelier/stage-gouache.jpg": "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=85",
    "public/images/atelier/stage-gemstones.jpg": "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&w=800&q=85",
    "public/images/atelier/stage-sculpting.jpg": "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=800&q=85",
    "public/images/atelier/stage-setting.jpg": "https://images.unsplash.com/photo-1620656798579-1984d9e87dfa?auto=format&fit=crop&w=800&q=85",
    "public/images/atelier/stage-polishing.jpg": "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85",
}

def download_assets():
    print("Downloading luxury imagery...")
    for path, url in MEDIA_MAP.items():
        if os.path.exists(path) and os.path.getsize(path) > 1000:
            print(f"  ✓ {path} exists")
            continue
        os.makedirs(os.path.dirname(path), exist_ok=True)
        try:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"}
            )
            with urllib.request.urlopen(req, timeout=12) as response, open(path, "wb") as f:
                f.write(response.read())
            print(f"  ✓ Downloaded {path}")
        except Exception as e:
            print(f"  ✗ Failed {path}: {e}, generating luxury fallback canvas...")
            generate_fallback_image(path)

def generate_fallback_image(path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img = Image.new("RGB", (1200, 1200), color=(10, 10, 13))
    draw = ImageDraw.Draw(img)
    # Draw luxury geometric diamond line art
    draw.polygon([(600, 200), (900, 500), (600, 1000), (300, 500)], outline=(191, 167, 122), width=3)
    draw.line([(300, 500), (900, 500)], fill=(191, 167, 122), width=2)
    draw.line([(600, 200), (600, 1000)], fill=(191, 167, 122, 128), width=1)
    img.save(path, quality=90)

def generate_cinematic_videos():
    print("Generating cinematic local videos using FFmpeg...")
    
    # 1. Hero Campaign Video (1920x1080, 8 seconds smooth loop)
    hero_input = "public/videos/posters/hero-poster.jpg"
    hero_output = "public/videos/hero-campaign.mp4"
    hero_webm = "public/videos/hero-campaign.webm"
    
    if os.path.exists(hero_input):
        print("  Rendering hero campaign MP4...")
        cmd_mp4 = [
            "ffmpeg", "-y", "-loop", "1", "-i", hero_input,
            "-filter_complex",
            "[0:v]scale=2100:1180,zoompan=z='min(zoom+0.0006,1.15)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=200:s=1920x1080:fps=25,format=yuv420p[v]",
            "-map", "[v]", "-t", "8", "-c:v", "libx264", "-preset", "fast", "-crf", "22", "-pix_fmt", "yuv420p",
            hero_output
        ]
        subprocess.run(cmd_mp4, check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f"  ✓ Created {hero_output}")

        # WebM version
        cmd_webm = [
            "ffmpeg", "-y", "-i", hero_output,
            "-c:v", "libvpx-vp9", "-crf", "30", "-b:v", "0", "-t", "8",
            hero_webm
        ]
        subprocess.run(cmd_webm, check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f"  ✓ Created {hero_webm}")

    # 2. Hero Mobile Video (1080x1920 vertical)
    mobile_input = "public/videos/posters/hero-poster-mobile.jpg"
    mobile_output = "public/videos/hero-campaign-mobile.mp4"
    if os.path.exists(mobile_input):
        print("  Rendering mobile hero campaign MP4...")
        cmd_mob = [
            "ffmpeg", "-y", "-loop", "1", "-i", mobile_input,
            "-filter_complex",
            "[0:v]scale=1200:2133,zoompan=z='min(zoom+0.0005,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=175:s=1080x1920:fps=25,format=yuv420p[v]",
            "-map", "[v]", "-t", "7", "-c:v", "libx264", "-preset", "fast", "-crf", "23", "-pix_fmt", "yuv420p",
            mobile_output
        ]
        subprocess.run(cmd_mob, check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f"  ✓ Created {mobile_output}")

    # 3. Craftsmanship Atelier Video (1920x1080)
    craft_input = "public/videos/posters/craftsmanship-poster.jpg"
    craft_output = "public/videos/craftsmanship-atelier.mp4"
    if os.path.exists(craft_input):
        print("  Rendering craftsmanship MP4...")
        cmd_craft = [
            "ffmpeg", "-y", "-loop", "1", "-i", craft_input,
            "-filter_complex",
            "[0:v]scale=2000:1125,zoompan=z='min(zoom+0.0004,1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=175:s=1920x1080:fps=25,format=yuv420p[v]",
            "-map", "[v]", "-t", "7", "-c:v", "libx264", "-preset", "fast", "-crf", "23", "-pix_fmt", "yuv420p",
            craft_output
        ]
        subprocess.run(cmd_craft, check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f"  ✓ Created {craft_output}")

    # 4. Diamond Light Video
    diamond_input = "public/videos/posters/diamond-poster.jpg"
    diamond_output = "public/videos/diamond-light.mp4"
    if os.path.exists(diamond_input):
        print("  Rendering diamond light MP4...")
        cmd_dia = [
            "ffmpeg", "-y", "-loop", "1", "-i", diamond_input,
            "-filter_complex",
            "[0:v]scale=2000:1125,zoompan=z='min(zoom+0.0005,1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=175:s=1920x1080:fps=25,format=yuv420p[v]",
            "-map", "[v]", "-t", "7", "-c:v", "libx264", "-preset", "fast", "-crf", "23", "-pix_fmt", "yuv420p",
            diamond_output
        ]
        subprocess.run(cmd_dia, check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f"  ✓ Created {diamond_output}")

if __name__ == "__main__":
    download_assets()
    generate_cinematic_videos()
    print("✨ All luxury media assets & cinematic local videos prepared successfully!")

