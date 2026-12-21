/**
 * Centralised media URLs — ONE place to point the whole public site at your
 * real event photos & videos.
 *
 * Two modes:
 *   - USE_LOCAL_MEDIA = false → free CDN placeholders (topically-relevant
 *     LoremFlickr photos + Pexels videos). Works out of the box.
 *   - USE_LOCAL_MEDIA = true  → every image/video is read from `/public/images`
 *     using the exact filenames documented in `public/images/README.md`.
 *
 * To go live with real media: drop your files into `public/images/...`, then
 * set USE_LOCAL_MEDIA = true below and refresh. Nothing else to change.
 */

const USE_LOCAL_MEDIA = false;

/* ---------- helpers ---------- */
/** A file under /public/images (e.g. local("hero/hero.mp4") → /images/hero/hero.mp4). */
const local = (path: string) => `/images/${path}`;
/** Real photos from the 2026 Kolkata final round (Day 1 + Day 2 Drive folders),
 *  rotated upright and web-sized, in /public/images/event-2026. Each file is
 *  used in exactly ONE place on the site — keep it that way when swapping.
 *  The original Drive filename for each is listed in event-2026/_sources.json. */
const ev = (name: string) => `/images/event-2026/${name}.jpg`;

/* ---------- hero ---------- */
export const HERO_VIDEO = USE_LOCAL_MEDIA
  ? {
      src: local("hero/hero.mp4"),
      poster: local("hero/hero-poster.jpg"),
    }
  : {
      src: "https://videos.pexels.com/video-files/3196284/3196284-uhd_2560_1440_25fps.mp4",
      poster:
        "https://images.pexels.com/photos/1916821/pexels-photo-1916821.jpeg?auto=compress&cs=tinysrgb&w=1920",
    };

/* ════════════════════════════════════════════════════════════════════════
   HERO MEDIA CAROUSEL  (home page hero, right side)
   A mixed slider of whatever you have for the inaugural launch — audition
   photos, an mp4 reel, a YouTube/Facebook clip, even a live-stream embed.
   Drop your real media here; the <HeroMedia> slider renders each `kind`.

   Slide kinds:
     { kind: "video",    src, poster, caption? }   ← local mp4 (public folder) or CDN
     { kind: "image",    src, alt, caption? }       ← photo (local or CDN)
     { kind: "youtube",  id, caption? }             ← YouTube video id (the part after v=)
     { kind: "facebook", url, caption? }            ← full public FB video/post URL
     { kind: "embed",    url, caption? }            ← any iframe src: live stream, Vimeo…

   To go live: drop files in /public/images/hero/ (see README), flip
   USE_LOCAL_MEDIA at the top of this file, and edit captions below.
   ════════════════════════════════════════════════════════════════════════ */
export type HeroSlide =
  | { kind: "video"; src: string; poster: string; caption?: string }
  | { kind: "image"; src: string; alt: string; caption?: string }
  | { kind: "youtube"; id: string; caption?: string }
  | { kind: "facebook"; url: string; caption?: string }
  | { kind: "embed"; url: string; caption?: string };

export const HERO_MEDIA: HeroSlide[] = [
  { kind: "image", src: ev("hero-1"), alt: "A young performer under the lights of the final-round stage", caption: "Final round · Kolkata 2026" },
  { kind: "image", src: ev("hero-2"), alt: "Classical dancer in front of the Dekhao Apna Talent backdrop", caption: "Dance on the big stage" },
  { kind: "image", src: ev("hero-3"), alt: "Young singer performing on the lit stage", caption: "Every voice matters" },
  { kind: "image", src: ev("hero-4"), alt: "A packed auditorium of families cheering", caption: "A full house" },
  { kind: "image", src: ev("hero-5"), alt: "Winners with their certificates on the awards stage", caption: "Awards night" },
  // Video / embeds also work here, e.g.:
  // { kind: "youtube",  id: "dQw4w9WgXcQ", caption: "Launch reel" },
  // { kind: "facebook", url: "https://www.facebook.com/MindMantra/videos/123456789/", caption: "On Facebook" },
];

/* ---------- judges (used on home + about pages) ---------- */
/* Drop real headshots at public/images/judges/<file>. These are always local. */
export const JUDGES = [
  {
    name: "Indrani Sen",
    role: "Playback Singer",
    bio: "Celebrated Bengali playback singer, gracing the panel as a special judge.",
    src: local("judges/indrani-sen.jpeg"),
    width: 750,
    height: 1060,
  },
  {
    name: "Sonamoni Saha",
    role: "TV Actress",
    bio: "Popular Bengali television actress, joining the finale as a special judge.",
    src: local("judges/sonamoni-saha.jpg"),
    width: 720,
    height: 1280,
  },
];

/* ════════════════════════════════════════════════════════════════════════
   GALLERY — real event media only
   Every photo below is from the 2026 Kolkata final round (Drive folders
   "DEKHAO APNA TALENT 2026_DAY 1 / DAY 2"), stored in
   /public/images/event-2026. No placeholders: if a year, section or media
   kind has nothing real, the gallery hides that filter.

   To add more: drop the file in /public/images/event-2026 and add a row.
   Don't reuse a file that's already on another page (hero, latest
   moments, categories) — event-2026/_sources.json lists what's used.
   ════════════════════════════════════════════════════════════════════════ */

/** Editions that have real media. Add 2027 here when it happens. */
export const GALLERY_YEARS = [2026] as const;
export type GalleryYear = (typeof GALLERY_YEARS)[number];

/** Section/category tags shared by photos and videos. */
export const GALLERY_SECTIONS = ["Finale", "Dance", "Song", "Math", "Other"] as const;
export type GalleryTag = (typeof GALLERY_SECTIONS)[number];

export type GalleryPhoto = {
  id: string;
  src: string;
  alt: string;
  tag: GalleryTag;
  /** Optional — set on /gallery items; omitted on curated home previews. */
  year?: GalleryYear;
  /** Intrinsic size, used by the gallery's masonry layout. */
  width?: number;
  height?: number;
};
export type GalleryVideo = {
  id: string;
  src: string;
  poster: string;
  title: string;
  tag?: GalleryTag;
  year?: GalleryYear;
};
export type GalleryShort = GalleryVideo;

const GALLERY_2026: { file: string; tag: GalleryTag; alt: string; portrait?: boolean }[] = [
  // Finale — stage, awards, people
  { file: "gallery-finale-1", tag: "Finale", alt: "All finalists together on the final-round stage" },
  { file: "gallery-finale-2", tag: "Finale", alt: "Young performers receiving their awards" },
  { file: "g-finale-06", tag: "Finale", alt: "A beaming winner collects her certificate" },
  { file: "g-finale-03", tag: "Finale", alt: "Guests of honour on stage" },
  { file: "g-finale-04", tag: "Finale", alt: "Centre partners being honoured" },
  { file: "g-finale-05", tag: "Finale", alt: "Centre partners with their certificates" },
  { file: "gallery-auditions-1", tag: "Finale", alt: "Judges' panel scoring the final round" },
  { file: "g-finale-02", tag: "Finale", alt: "The live band keeping the energy up" },
  { file: "g-finale-01", tag: "Finale", alt: "Families cheering from the auditorium" },
  { file: "gallery-auditions-2", tag: "Finale", alt: "Performers in costume waiting for their turn" },
  { file: "g-finale-07", tag: "Finale", alt: "Chatting with young performers in the audience" },
  // Dance
  { file: "gallery-dance-1", portrait: true, tag: "Dance", alt: "Classical dance in a pink costume" },
  { file: "gallery-dance-2", portrait: true, tag: "Dance", alt: "Bengali dance in a red-and-white saree" },
  { file: "g-dance-01", portrait: true, tag: "Dance", alt: "Folk dance in a red saree" },
  { file: "g-dance-02", portrait: true, tag: "Dance", alt: "Bharatanatyam in maroon and blue" },
  { file: "g-dance-03", tag: "Dance", alt: "Contemporary dance — a floor pose" },
  { file: "g-dance-04", portrait: true, tag: "Dance", alt: "Dancing in a yellow saree" },
  { file: "g-dance-05", portrait: true, tag: "Dance", alt: "Bharatanatyam in blue and gold" },
  { file: "g-dance-06", portrait: true, tag: "Dance", alt: "Graceful dance in a red lehenga" },
  { file: "g-dance-07", portrait: true, tag: "Dance", alt: "Dance in a white dhoti" },
  { file: "g-dance-08", portrait: true, tag: "Dance", alt: "Hip-hop moves in sequins" },
  { file: "g-dance-09", portrait: true, tag: "Dance", alt: "Folk dance with a banana leaf" },
  { file: "g-dance-10", portrait: true, tag: "Dance", alt: "Dance in a teal lehenga" },
  { file: "g-dance-11", portrait: true, tag: "Dance", alt: "High-energy folk dance" },
  { file: "g-dance-12", portrait: true, tag: "Dance", alt: "Classical dance — a deep pose" },
  // Song
  { file: "gallery-song-1", tag: "Song", alt: "Solo singer on the main stage" },
  { file: "gallery-song-2", portrait: true, tag: "Song", alt: "Singer performing at the microphone" },
  { file: "g-song-01", tag: "Song", alt: "Singing with the harmonium" },
  { file: "g-song-02", tag: "Song", alt: "Solo performance under the lights" },
  { file: "g-song-03", tag: "Song", alt: "A confident young singer" },
  { file: "g-song-04", tag: "Song", alt: "Singing in a sky-blue dress" },
  { file: "g-song-05", tag: "Song", alt: "Taking the big stage solo" },
  { file: "g-song-06", tag: "Song", alt: "A song for the judges" },
  { file: "g-song-07", tag: "Song", alt: "Singing with the big screen behind" },
  { file: "g-song-08", tag: "Song", alt: "Singer on the big screen" },
  // Math
  { file: "gallery-math-1", tag: "Math", alt: "Mental Math Olympiad round in progress" },
  { file: "g-math-01", tag: "Math", alt: "Racing the clock in the math round" },
  // Other talent
  { file: "gallery-other-1", portrait: true, tag: "Other", alt: "Tabla performance" },
  { file: "g-other-01", tag: "Other", alt: "An act in costume" },
  { file: "g-other-02", portrait: true, tag: "Other", alt: "Gymnastics on stage" },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = GALLERY_2026.map((p, i) => ({
  id: `p-2026-${i}`,
  src: ev(p.file),
  alt: p.alt,
  tag: p.tag,
  year: 2026,
  // every file is 1600px on the long edge (resized on import)
  width: p.portrait ? 1067 : 1600,
  height: p.portrait ? 1600 : 1067,
}));

/** Real event videos / reels only. Empty → the Videos / Reels tabs are hidden.
 *  Add entries like:
 *  { id: "v-2026-finale", src: "/images/event-2026/finale.mp4",
 *    poster: "/images/event-2026/finale.jpg", title: "2026 Finale highlights",
 *    tag: "Finale", year: 2026 } */
export const GALLERY_VIDEOS: GalleryVideo[] = [];
export const GALLERY_SHORTS: GalleryShort[] = [];

/* ---------- latest moments (homepage preview) ---------- */
/** Curated shots on the home page's "Latest moments" strip. Local files live at
 *  public/images/home/latest-1.jpg … latest-6.jpg. */
const LATEST_META: { alt: string; tag: GalleryTag }[] = [
  { alt: "Spotlights on the final-round stage", tag: "Finale" },
  { alt: "Classical dancer in a closing pose", tag: "Dance" },
  { alt: "A young singer lost in her song", tag: "Song" },
  { alt: "Families filling the auditorium", tag: "Finale" },
  { alt: "Mental math round in progress", tag: "Math" },
  { alt: "Our youngest dancer steals the show", tag: "Dance" },
];
export const LATEST_MOMENTS: GalleryPhoto[] = LATEST_META.map((m, i) => ({
  id: `lm${i + 1}`,
  src: ev(`latest-${i + 1}`),
  alt: m.alt,
  tag: m.tag,
}));

/* ---------- category backdrops (Pick your stage) ---------- */
/** Local files: public/images/categories/<slug>.jpg */
export const CATEGORY_IMAGES: Record<string, string> = {
  dance: ev("cat-dance"),
  song: ev("cat-song"),
  "mental-math": ev("cat-mental-math"),
  "other-talent": ev("cat-other-talent"),
};

export const PAST_EVENT_TICKER = [
  "2024 · Finale Kolkata",
  "200+ centres",
  "Ages 6–14",
  "Star judges",
  "₹5,000 top prize",
  "Dance · Song · Math · Talent",
  "National stage",
];
