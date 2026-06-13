export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  aspectRatio: string;
  style?: string;
}

export const GENERATION_STYLES = [
  { id: "pixel", name: "Pixel Art", description: "Retro 8-bit aesthetic" },
  { id: "photorealistic", name: "Photorealistic", description: "Studio quality photography" },
  { id: "cinematic", name: "Cinematic", description: "Movie-like lighting and composition" },
  { id: "digital-art", name: "Digital Art", description: "Modern illustration style" },
  { id: "watercolor", name: "Watercolor", description: "Hand-painted artistic feel" },
  { id: "vaporwave", name: "Vaporwave", description: "80s neon and synthwave colors" },
  { id: "isometric", name: "Isometric", description: "3D perspective style" },
  { id: "anime", name: "Anime", description: "Japanese animation style" },
];

export const ASPECT_RATIOS = [
  { id: "1:1", label: "1:1", icon: "Square" },
  { id: "16:9", label: "16:9", icon: "Monitor" },
  { id: "9:16", label: "9:16", icon: "Smartphone" },
  { id: "4:3", label: "4:3", icon: "Tv" },
  { id: "3:4", label: "3:4", icon: "BookOpen" },
];
