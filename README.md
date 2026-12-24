# 🎄 Under the Christmas Moon — Romantic Gift Site

A component-based **React + Vite + Tailwind CSS + Three.js** Christmas love site where **every file lives cleanly inside `project/`** so you can customize names, phrases, colors, videos, and pages anytime.

## Run Locally

```bash
cd project
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

## What's Inside

- **Front Page (`/`)**
  - Looping Santa sleigh + full moon video background (`public/media/santa-bg.mp4`)
  - Transparent animated **3D Christmas Tree of Sentences** floating right in front with glowing pen animation, fairy lights, star, and falling snow
  - **4 clickable 3D gift boxes** with animated lids, bows, and floating name labels:
    - **Deeksha** (`/deeksha`) → Live **ASCII Eyes** player (`eyes.mp4` / `eee.mp4` in Color ASCII, Mono ASCII, or Original video!)
    - **Jaggu** (`/jaggu` & `/jaagu`) → **Sorry Teddy** animation (multilingual "FOR YOU" letter unraveling into a cute teddy holding a beating heart!)
    - **Nishant** (`/nishant`) → **Love Words Flower** (3D blooming rose written with "I love you" in 117 languages)
    - **Sumit** (`/sumit`) → **Her Garden** (3D flower valley with Interactive Walk & Night Reel fireflies writing "for you")

## Easy Customization (`src/config/siteConfig.js`)

Edit `src/config/siteConfig.js` to change:
- Site title, romantic subtitle, and date badge
- The phrases written onto the Christmas tree branches (`tree.words`)
- Tree colors, height, radius, lights, and snow count
- Gift box names, paper colors, ribbon colors, and routes
- Video clips shown on Deeksha's ASCII Eyes page (`eyesVideos`)
