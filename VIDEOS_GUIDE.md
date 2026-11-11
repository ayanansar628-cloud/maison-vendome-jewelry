# MAISON VENDÔME — VIDEO ASSET REPLACEMENT GUIDE

This guide explains how to seamlessly replace the luxury video assets on the website with your own jewellery campaign footage.

---

## 1. Directory Structure

All video files reside in `public/videos/`:

```
public/
  videos/
    hero-campaign.mp4           <- Primary desktop hero campaign video (1920x1080)
    hero-campaign.webm          <- Desktop WebM format (recommended for ultra-fast browser loading)
    hero-campaign-mobile.mp4    <- Vertical mobile video (1080x1920 or 9:16)
    craftsmanship-atelier.mp4   <- Brand story / Atelier jewellery crafting video (1920x1080)
    diamond-light.mp4           <- Product modal / brilliance video loop (1080x1080 or 1920x1080)
    posters/
      hero-poster.jpg           <- High-res first frame poster displayed while video loads
      hero-poster-mobile.jpg    <- Mobile poster image
      craftsmanship-poster.jpg  <- Brand story poster image
      diamond-poster.jpg        <- Diamond brilliance poster image
```

---

## 2. Replacing the Hero Campaign Video

1. **Desktop Video**: Export your final video at **1920x1080** (H.264 / AAC or WebM VP9). Save it as:
   ```
   public/videos/hero-campaign.mp4
   ```
   *(Optional WebM version for faster loading: `public/videos/hero-campaign.webm`)*

2. **Mobile Video**: Export a vertical cut at **1080x1920** (9:16 aspect ratio). Save it as:
   ```
   public/videos/hero-campaign-mobile.mp4
   ```

3. **Poster Frame**: Save a high-resolution still frame of the video's opening:
   ```
   public/videos/posters/hero-poster.jpg
   ```

---

## 3. Video Technical Specifications

For world-class luxury web performance and instant playback:

| Property | Desktop Recommendation | Mobile Recommendation |
| :--- | :--- | :--- |
| **Resolution** | 1920 x 1080 (1080p) | 1080 x 1920 (9:16) |
| **Duration** | 6 to 15 seconds (seamless loop) | 6 to 12 seconds (seamless loop) |
| **Codec** | H.264 (MP4) + VP9 (WebM) | H.264 (MP4) |
| **Target Bitrate** | 3.5 Mbps - 5 Mbps | 2 Mbps - 3 Mbps |
| **Frame Rate** | 24 fps or 30 fps | 24 fps or 30 fps |
| **Audio** | Muted (No audio track needed) | Muted |

---

## 4. How the `LuxuryVideo` Component Works

The website uses a dedicated `<LuxuryVideo>` component (`src/components/ui/LuxuryVideo.tsx`) with built-in:
- **Autoplay, Muted, Loop, Playsinline**
- **Responsive switching**: Displays `hero-campaign-mobile.mp4` on mobile screens (< 768px) and `hero-campaign.mp4` on desktop.
- **Graceful Poster fallback**: Shows the high-resolution poster immediately to prevent any blank or black frame flash.
- **Playback Controls**: Built-in floating play/pause and mute/unmute luxury buttons for full client control.
- **Performance**: Pauses automatically when out of viewport to preserve GPU and battery life.

---

## 5. Adding Product-Specific Videos

In `src/data/products.ts`, any jewellery piece can have its own motion video:
```typescript
{
  id: "necklace-solitaire-diamant",
  name: "The Vendôme Royal Diamond Rivière",
  videoUrl: "/videos/diamond-light.mp4",
  videoPoster: "/videos/posters/diamond-poster.jpg",
  // ...
}
```
Simply drop your video file into `public/videos/` and set the path in `products.ts`.
