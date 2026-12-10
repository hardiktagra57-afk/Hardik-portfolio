/**
 * Freelance Projects Data Registry — HARDIK (Musician Boy)
 *
 * Contains ONLY the five active portfolio categories in exact order:
 *   01. AI VIDEOS
 *   02. GRAPHIC DESIGN
 *   03. VIBE CODING PROJECTS
 *   04. VIDEO EDITING
 *   05. BRAND PROJECTS
 *
 * Leave `projects: []` empty until real work is added (no dummy/fake items).
 *
 * -------------------------------------------------------------------------
 * SUPPORTED ITEM SCHEMAS
 * -------------------------------------------------------------------------
 *
 * A) Video Project (01 AI VIDEOS, 04 VIDEO EDITING, or video entries in 05 BRAND PROJECTS):
 * {
 *   id: "unique-slug",
 *   title: "Project Title",
 *   client: "Client or Brand",
 *   year: "2026",
 *   type: "video",
 *   thumbnailUrl: "assets/projects/thumb.webp",
 *   thumbnailAlt: "Descriptive alt text for video thumbnail",
 *   driveUrl: "https://drive.google.com/file/d/FILE_ID/view",
 *   driveFileId: "FILE_ID",
 *   videoUrl: "", // Optional direct .mp4 URL
 *   aspect: "16:9" // "16:9", "9:16", "4:5", or "1:1"
 * }
 *
 * B) Graphic / Image Project (02 GRAPHIC DESIGN, or graphic entries in 05 BRAND PROJECTS):
 * {
 *   id: "unique-slug",
 *   title: "Artwork Title",
 *   client: "Client or Brand",
 *   year: "2026",
 *   type: "image",
 *   thumbnailUrl: "assets/projects/poster-thumb.webp",
 *   fullUrl: "assets/projects/poster-full.webp",
 *   alt: "Descriptive alt text for artwork",
 *   aspect: "4:5"
 * }
 *
 * C) Vibe Coding Project (03 VIBE CODING PROJECTS):
 * {
 *   id: "unique-slug",
 *   name: "Project Name",
 *   description: "Short, crisp summary of the website, tool, or app.",
 *   projectType: "WEB APP", // "WEBSITE" | "WEB APP" | "AI TOOL" | "APPLICATION"
 *   previewImage: "assets/projects/site-preview.webp",
 *   previewAlt: "Descriptive alt text for website screenshot",
 *   liveUrl: "https://your-live-project-url.com",
 *   detailsUrl: "" // Optional URL for "VIEW DETAILS" button
 * }
 */
window.FREELANCE_CATEGORIES = [
  {
    number: "01",
    id: "ai-videos",
    title: "AI VIDEOS",
    eyebrow: "Generative Cinema · AI Direction",
    description:
      "AI-generated videos, cinematic AI scenes, creative storytelling, and AI-powered advertisements.",
    visualKind: "ai",
    supportedTypes: ["video"],
    projects: []
  },
  {
    number: "02",
    id: "graphic-design",
    title: "GRAPHIC DESIGN",
    eyebrow: "Posters · Ads · Visual Art",
    description:
      "Posters, thumbnails, social creatives, advertising graphics, branding visuals, and editorial artwork.",
    visualKind: "graphic",
    supportedTypes: ["image"],
    projects: []
  },
  {
    number: "03",
    id: "vibe-coding-projects",
    title: "VIBE CODING PROJECTS",
    eyebrow: "Websites · AI Tools · Apps",
    description:
      "Interactive websites, web applications, AI tools, and custom apps built with vibe coding and AI-assisted development.",
    visualKind: "vibecode",
    layoutMode: "vibecode",
    supportedTypes: ["WEBSITE", "WEB APP", "AI TOOL", "APPLICATION"],
    projects: []
  },
  {
    number: "04",
    id: "video-editing",
    title: "VIDEO EDITING",
    eyebrow: "Rhythm · Reels · Commercial Cuts",
    description:
      "Edited videos, high-retention reels, promotional films, advertisements, and cinematic narrative cuts.",
    visualKind: "editing",
    supportedTypes: ["video"],
    projects: []
  },
  {
    number: "05",
    id: "brand-projects",
    title: "BRAND PROJECTS",
    eyebrow: "Identity · Logos · Mockups",
    description:
      "Brand identity systems, logo design, visual mockups, and end-to-end branding deliverables.",
    visualKind: "brand",
    supportedTypes: ["video", "image"],
    projects: []
  }
];
