import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export interface EditorialPalette {
  id: string;
  name: string;
  bg: string;
  surface: string;
  ink: string;
  sub: string;
  accent: string;
  accent2: string;
  accentText: string;
  isDark: boolean;
  sourceRef: string;
}

export const PALETTES: Record<string, EditorialPalette> = {
  "agency-cream": {
    id: "agency-cream",
    name: "Agency Paper & Red Ink (Ref: typography 3)",
    bg: "#ECEBE6",
    surface: "#FFFFFF",
    ink: "#121212",
    sub: "#63615B",
    accent: "#D92D20",
    accent2: "#0077FF",
    accentText: "#FFFFFF",
    isDark: false,
    sourceRef: "typography 3.png",
  },
  "aubergine-cream": {
    id: "aubergine-cream",
    name: "Aubergine Matte & Cream (Ref: color 1)",
    bg: "#5B2A86",
    surface: "#471F6B",
    ink: "#F3EAD8",
    sub: "#D8C5EC",
    accent: "#DDFB52",
    accent2: "#F3EAD8",
    accentText: "#1A0B29",
    isDark: true,
    sourceRef: "color 1.png",
  },
  "cobalt-light": {
    id: "cobalt-light",
    name: "Cobalt Handle White (Ref: typography 1)",
    bg: "#FAFAFA",
    surface: "#F2F4F8",
    ink: "#141C24",
    sub: "#5B6470",
    accent: "#003EE5",
    accent2: "#141C24",
    accentText: "#FFFFFF",
    isDark: false,
    sourceRef: "typography 1.png",
  },
  "periwinkle-editorial": {
    id: "periwinkle-editorial",
    name: "Periwinkle Tape Neutral (Ref: typography 2)",
    bg: "#EFEFEF",
    surface: "#FFFFFF",
    ink: "#080808",
    sub: "#595959",
    accent: "#9D92FF",
    accent2: "#111111",
    accentText: "#080808",
    isDark: false,
    sourceRef: "typography 2.png",
  },
  "huashu-paper": {
    id: "huashu-paper",
    name: "Huashu Vox Paper",
    bg: "#F3EDE2",
    surface: "#FBF8F2",
    ink: "#1B1A17",
    sub: "#6B655B",
    accent: "#C8402F",
    accent2: "#2F5D62",
    accentText: "#FFFFFF",
    isDark: false,
    sourceRef: "huashu/色板.md",
  },
  "huashu-poster": {
    id: "huashu-poster",
    name: "Huashu Poster Yellow",
    bg: "#FFD23F",
    surface: "#FFF6D6",
    ink: "#111111",
    sub: "#4A4433",
    accent: "#FF5A36",
    accent2: "#14213D",
    accentText: "#FFFFFF",
    isDark: false,
    sourceRef: "huashu/色板.md",
  },
  "huashu-ink": {
    id: "huashu-ink",
    name: "Huashu Deep Charcoal (No Purple Slop)",
    bg: "#121417",
    surface: "#1E2226",
    ink: "#F2EFE8",
    sub: "#A39E93",
    accent: "#F2B33D",
    accent2: "#5FB3A1",
    accentText: "#121417",
    isDark: true,
    sourceRef: "huashu/色板.md",
  },
  "huashu-bauhaus": {
    id: "huashu-bauhaus",
    name: "Huashu Bauhaus Grid",
    bg: "#EFE9DD",
    surface: "#FFFFFF",
    ink: "#111111",
    sub: "#555555",
    accent: "#D62828",
    accent2: "#1D4E89",
    accentText: "#FFFFFF",
    isDark: false,
    sourceRef: "huashu/色板.md",
  },
};

export const getPalette = (id?: string): EditorialPalette =>
  PALETTES[id || "agency-cream"] || PALETTES["agency-cream"];

/** Resolve a named preset palette with optional extracted custom overrides. */
export const resolvePalette = (
  id?: string,
  custom?: Partial<EditorialPalette> | null
): EditorialPalette => {
  const base = getPalette(id);
  if (!custom || typeof custom !== "object") return base;
  return {
    ...base,
    ...Object.fromEntries(
      Object.entries(custom).filter(([, v]) => v !== undefined && v !== null && v !== "")
    ),
  } as EditorialPalette;
};

let fontsLoaded = false;

export const loadStudioFonts = async (): Promise<void> => {
  if (fontsLoaded) return;
  fontsLoaded = true;
  const specs: Array<{ family: string; file: string; weight?: string }> = [
    { family: "Inter", file: "fonts/Inter.ttf", weight: "100 900" },
    { family: "Poppins", file: "fonts/Poppins-Bold.ttf", weight: "700" },
    { family: "Poppins", file: "fonts/Poppins-ExtraBold.ttf", weight: "800" },
    { family: "Anton", file: "fonts/Anton-Regular.ttf", weight: "400" },
    { family: "ArchivoBlack", file: "fonts/ArchivoBlack-Regular.ttf", weight: "400" },
    { family: "Montserrat", file: "fonts/Montserrat-ExtraBold.ttf", weight: "800" },
    { family: "Caveat", file: "fonts/Caveat.ttf", weight: "700" },
    { family: "JetBrainsMono", file: "fonts/JetBrainsMono.ttf", weight: "500" },
    { family: "InstrumentSans", file: "fonts/InstrumentSans-Bold.ttf", weight: "700" },
    { family: "InstrumentSans", file: "fonts/InstrumentSans-Regular.ttf", weight: "400" },
    { family: "Lora", file: "fonts/Lora-Bold.ttf", weight: "700" },
    { family: "GeistMono", file: "fonts/GeistMono-Medium.woff2", weight: "500" },
  ];
  await Promise.allSettled(
    specs.map((f) =>
      loadFont({
        family: f.family,
        url: staticFile(f.file),
        weight: f.weight,
      })
    )
  );
};
