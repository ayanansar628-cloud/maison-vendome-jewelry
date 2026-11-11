# MAISON VENDÔME — CENTRALIZED VIDEO CONFIGURATION GUIDE

This document explains how to easily replace the video assets across the entire website.
All video slot configurations are centralized in:
`src/config/videos.ts`

---

## 1. Directory Structure

Store your video files in `public/assets/videos/`:

```
public/
  assets/
    videos/
      hero-jewellery.mp4         <- Video Slot 1: Full-screen campaign video (1920x1080)
      diamond-macro.mp4          <- Video Slot 2: Macro jewellery diamond inspection (1920x1080)
      lifestyle-model.mp4        <- Video Slot 3: Jewellery worn by model in motion (1920x1080)
      collection-showcase.mp4    <- Video Slot 4: Atelier craftsmanship and setting (1920x1080)
      posters/
        hero-jewellery-poster.jpg
        diamond-macro-poster.jpg
        lifestyle-model-poster.jpg
        collection-showcase-poster.jpg
```

---

## 2. Replacing Any Video

To replace any video with your own campaign footage:
1. Export your video in **H.264 MP4** (or WebM VP9) at **1920x1080** (24fps or 30fps).
2. Name the file exactly as indicated above (e.g. `diamond-macro.mp4`).
3. Drop it into `public/assets/videos/`.
4. Export a still frame image as JPEG (e.g. `diamond-macro-poster.jpg`) and drop it into `public/assets/videos/posters/`.
5. The website updates automatically without needing to edit code!

---

## 3. Video Specifications

- **Aspect Ratio**: 16:9 widescreen (1920x1080) for desktop; optional 9:16 vertical for mobile hero.
- **Audio**: Muted / Ambient.
- **Playback**: Handled automatically by `<LuxuryVideo>` with autoplay, loop, playsinline, and intersection observers for peak performance.
