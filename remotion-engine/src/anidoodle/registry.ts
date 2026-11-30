import type { Film } from "./film";
import { blueprint } from "./blueprint";
import { pocketWatchDraw } from "./pocketWatchDraw";
import { moonPhasesDraw } from "./moonPhasesDraw";
import { foxDraw } from "./foxDraw";
import { halftone } from "./halftone";
import { scrapbook } from "./scrapbook";

export type ProceduralEngineId =
  | "blueprint"
  | "pocketWatch"
  | "moonPhases"
  | "fox"
  | "halftone"
  | "scrapbook"
  | "none";

export const ANIDOODLE_REGISTRY: Record<Exclude<ProceduralEngineId, "none">, { label: string; film: Film; desc: string }> = {
  blueprint: {
    label: "Cyanotype Blueprint",
    film: blueprint,
    desc: "Technical CAD ruling pen & spring-bow compass on Prussian blue",
  },
  pocketWatch: {
    label: "Ballpoint Mechanical Sketch",
    film: pocketWatchDraw,
    desc: "Blue ballpoint hatching & mechanical drafting on cream cartridge",
  },
  moonPhases: {
    label: "Chalkboard Diagram",
    film: moonPhasesDraw,
    desc: "Side-of-chalk scumble astronomy & step-by-step slate teaching",
  },
  fox: {
    label: "Cut-Paper Collage",
    film: foxDraw,
    desc: "Layered hand-torn fibrous papers lowered onto craft board",
  },
  halftone: {
    label: "Newsprint Halftone",
    film: halftone,
    desc: "Web-offset newsprint screen with orange spot registration",
  },
  scrapbook: {
    label: "Archival Scrapbook",
    film: scrapbook,
    desc: "Foxed rag paper, tape, ink notes, and red editorial stamps",
  },
};
