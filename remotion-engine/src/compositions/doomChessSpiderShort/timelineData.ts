import alignmentJson from "../../explainer25d/doomChessSpiderShortAlignment.json";

export const DOOM_CHESS_FPS = 30;
export const DOOM_CHESS_VO_FRAMES = 1944;
export const DOOM_CHESS_TAIL_FRAMES = 12;
export const DOOM_CHESS_STANDALONE_FRAMES = DOOM_CHESS_VO_FRAMES + DOOM_CHESS_TAIL_FRAMES; // 1956
export const DOOM_CHESS_ENDCARD_FRAMES = 150;

export type DoomChessSceneId =
  | "poster_zoom"
  | "offboard_spidey"
  | "nwh_wipe"
  | "cinema_to_bar"
  | "battleworld_wipe"
  | "cap_fakeout"
  | "hivemind_venom"
  | "black_suit_bond"
  | "black_square_book"
  | "topple_king";

export interface DoomChessSceneWindow {
  id: DoomChessSceneId;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  palette:
    | "sage_chess"
    | "twilight_rooftop"
    | "terracotta_street"
    | "sunset_bar"
    | "slate_battleworld"
    | "velvet_hivemind"
    | "parchment_book";
  label: string;
}

export const DOOM_CHESS_SCENES: readonly DoomChessSceneWindow[] = [
  {
    id: "poster_zoom",
    startFrame: 0,
    endFrame: 354,
    durationFrames: 354,
    palette: "sage_chess",
    label: "Poster Zoom to Tiny Corner Spider",
  },
  {
    id: "offboard_spidey",
    startFrame: 354,
    endFrame: 432,
    durationFrames: 78,
    palette: "sage_chess",
    label: "Off-Board Spider-Man",
  },
  {
    id: "nwh_wipe",
    startFrame: 432,
    endFrame: 672,
    durationFrames: 240,
    palette: "twilight_rooftop",
    label: "No Way Home Memory Wipe",
  },
  {
    id: "cinema_to_bar",
    startFrame: 672,
    endFrame: 780,
    durationFrames: 108,
    palette: "sunset_bar",
    label: "Cinema Dive to Post-Credit Bar",
  },
  {
    id: "battleworld_wipe",
    startFrame: 780,
    endFrame: 987,
    durationFrames: 207,
    palette: "slate_battleworld",
    label: "Doom Builds Battleworld",
  },
  {
    id: "cap_fakeout",
    startFrame: 987,
    endFrame: 1156,
    durationFrames: 169,
    palette: "terracotta_street",
    label: "Captain America Fakeout",
  },
  {
    id: "hivemind_venom",
    startFrame: 1156,
    endFrame: 1387,
    durationFrames: 231,
    palette: "velvet_hivemind",
    label: "Multiverse Hive Mind — Venom",
  },
  {
    id: "black_suit_bond",
    startFrame: 1387,
    endFrame: 1603,
    durationFrames: 216,
    palette: "velvet_hivemind",
    label: "Black Suit Bond & Memories Restored",
  },
  {
    id: "black_square_book",
    startFrame: 1603,
    endFrame: 1848,
    durationFrames: 245,
    palette: "parchment_book",
    label: "Black Square to Open Chess Guide",
  },
  {
    id: "topple_king",
    startFrame: 1848,
    endFrame: 1956,
    durationFrames: 108,
    palette: "sage_chess",
    label: "Spider-Man Topples the King",
  },
];

export interface DoomChessCaptionChunk {
  startFrame: number;
  endFrame: number;
  words: string[];
  accentWordIndex: number;
  accentColor: string;
  y?: number;
}

export const DOOM_CHESS_CAPTIONS: readonly DoomChessCaptionChunk[] = [
  { startFrame: 0, endFrame: 16, words: ["THE", "SECRET"], accentWordIndex: 1, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 16, endFrame: 52, words: ["TO", "BEATING", "DOCTOR", "DOOM"], accentWordIndex: 3, accentColor: "#83BA99", y: 1365 },
  { startFrame: 52, endFrame: 73, words: ["WAS", "HIDING"], accentWordIndex: 1, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 73, endFrame: 103, words: ["ON", "THE", "AVENGERS:", "DOOMSDAY"], accentWordIndex: 3, accentColor: "#83BA99", y: 1365 },
  { startFrame: 103, endFrame: 151, words: ["POSTER", "THE", "WHOLE", "TIME"], accentWordIndex: 3, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 161, endFrame: 178, words: ["EVERYONE", "STARED"], accentWordIndex: 1, accentColor: "#F3EDE0", y: 1365 },
  { startFrame: 178, endFrame: 200, words: ["AT", "THE", "CHESS", "PIECES"], accentWordIndex: 2, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 200, endFrame: 221, words: ["AND", "MISSED"], accentWordIndex: 1, accentColor: "#C86D63", y: 1365 },
  { startFrame: 221, endFrame: 259, words: ["THE", "TINY", "SPIDER"], accentWordIndex: 2, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 259, endFrame: 289, words: ["IN", "THE", "CORNER"], accentWordIndex: 2, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 299, endFrame: 316, words: ["MAYBE", "DOOM"], accentWordIndex: 1, accentColor: "#83BA99", y: 1365 },
  { startFrame: 316, endFrame: 343, words: ["MISSED", "IT", "TOO"], accentWordIndex: 0, accentColor: "#C86D63", y: 1365 },
  { startFrame: 355, endFrame: 383, words: ["WHY", "WASN'T", "SPIDER-MAN"], accentWordIndex: 2, accentColor: "#C86D63", y: 1365 },
  { startFrame: 383, endFrame: 398, words: ["TURNED", "INTO"], accentWordIndex: 0, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 398, endFrame: 423, words: ["A", "CHESS", "PIECE?"], accentWordIndex: 2, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 433, endFrame: 458, words: ["THE", "ANSWER", "HIDES"], accentWordIndex: 2, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 458, endFrame: 496, words: ["IN", "NO", "WAY", "HOME"], accentWordIndex: 3, accentColor: "#9E89C2", y: 1365 },
  { startFrame: 509, endFrame: 526, words: ["WHEN", "PETER", "HAD"], accentWordIndex: 1, accentColor: "#C86D63", y: 1365 },
  { startFrame: 526, endFrame: 545, words: ["DOCTOR", "STRANGE"], accentWordIndex: 1, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 545, endFrame: 578, words: ["WIPE", "HIS", "IDENTITY"], accentWordIndex: 2, accentColor: "#9E89C2", y: 1365 },
  { startFrame: 586, endFrame: 619, words: ["MJ,", "NED"], accentWordIndex: 0, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 630, endFrame: 637, words: ["EVEN", "STRANGE"], accentWordIndex: 1, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 637, endFrame: 668, words: ["FORGOT", "HIM"], accentWordIndex: 0, accentColor: "#C86D63", y: 1365 },
  { startFrame: 673, endFrame: 689, words: ["BUT", "WE", "FORGOT"], accentWordIndex: 2, accentColor: "#C86D63", y: 1365 },
  { startFrame: 689, endFrame: 719, words: ["SOMETHING", "TOO"], accentWordIndex: 0, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 731, endFrame: 767, words: ["THE", "POST-CREDIT", "SCENE"], accentWordIndex: 1, accentColor: "#E3B26C", y: 1365 },
  { startFrame: 781, endFrame: 803, words: ["FIRST", "REMEMBER"], accentWordIndex: 1, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 803, endFrame: 835, words: ["DOOMSDAY'S", "ENDING"], accentWordIndex: 0, accentColor: "#83BA99", y: 1365 },
  { startFrame: 847, endFrame: 878, words: ["DOOM", "BUILDS", "BATTLEWORLD"], accentWordIndex: 2, accentColor: "#83BA99", y: 1365 },
  { startFrame: 878, endFrame: 925, words: ["AND", "ERASES", "EVERYONE'S", "MEMORIES"], accentWordIndex: 1, accentColor: "#C86D63", y: 1365 },
  { startFrame: 925, endFrame: 966, words: ["OF", "THEIR", "OLD", "WORLDS"], accentWordIndex: 3, accentColor: "#83BA99", y: 1365 },
  { startFrame: 988, endFrame: 1022, words: ["YET", "ONE", "BEING"], accentWordIndex: 1, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 1022, endFrame: 1049, words: ["IN", "MARVEL", "MIGHT"], accentWordIndex: 1, accentColor: "#C86D63", y: 1365 },
  { startFrame: 1049, endFrame: 1090, words: ["STILL", "REMEMBER", "EVERYTHING"], accentWordIndex: 2, accentColor: "#9E89C2", y: 1365 },
  { startFrame: 1102, endFrame: 1149, words: ["NO", "NOT", "CAPTAIN", "AMERICA"], accentWordIndex: 2, accentColor: "#7C9BB5", y: 1365 },
  { startFrame: 1157, endFrame: 1168, words: ["HE", "SURVIVES"], accentWordIndex: 1, accentColor: "#9E89C2", y: 1365 },
  { startFrame: 1168, endFrame: 1205, words: ["IN", "DEEP", "SPACE"], accentWordIndex: 2, accentColor: "#7C9BB5", y: 1365 },
  { startFrame: 1216, endFrame: 1230, words: ["HIS", "HIVE", "MIND"], accentWordIndex: 1, accentColor: "#9E89C2", y: 1365 },
  { startFrame: 1230, endFrame: 1262, words: ["SPANS", "THE", "MULTIVERSE"], accentWordIndex: 2, accentColor: "#D99A6C", y: 1365 },
  { startFrame: 1262, endFrame: 1300, words: ["AND", "HE'S", "OBSESSED"], accentWordIndex: 2, accentColor: "#C86D63", y: 1365 },
  { startFrame: 1300, endFrame: 1338, words: ["WITH", "SPIDER-MAN"], accentWordIndex: 1, accentColor: "#C86D63", y: 1365 },
  { startFrame: 1351, endFrame: 1371, words: ["VENOM"], accentWordIndex: 0, accentColor: "#DCCEF8", y: 1365 },
  { startFrame: 1388, endFrame: 1404, words: ["WHAT", "IF", "THAT", "DROP"], accentWordIndex: 3, accentColor: "#E3B26C", y: 1365 },
  { startFrame: 1404, endFrame: 1426, words: ["LEFT", "ON", "THE", "BAR"], accentWordIndex: 3, accentColor: "#E3B26C", y: 1365 },
  { startFrame: 1426, endFrame: 1448, words: ["FINDS", "PETER"], accentWordIndex: 1, accentColor: "#C86D63", y: 1365 },
  { startFrame: 1448, endFrame: 1491, words: ["IN", "SECRET", "WARS"], accentWordIndex: 1, accentColor: "#83BA99", y: 1365 },
  { startFrame: 1495, endFrame: 1504, words: ["GIVING", "HIM"], accentWordIndex: 0, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 1504, endFrame: 1521, words: ["THE", "BLACK", "SUIT"], accentWordIndex: 1, accentColor: "#9E89C2", y: 1365 },
  { startFrame: 1521, endFrame: 1556, words: ["AND", "EVERY", "MEMORY"], accentWordIndex: 2, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 1556, endFrame: 1580, words: ["DOOM", "ERASED?"], accentWordIndex: 1, accentColor: "#C86D63", y: 1365 },
  { startFrame: 1604, endFrame: 1622, words: ["NOW", "YOU", "SEE"], accentWordIndex: 2, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 1622, endFrame: 1636, words: ["WHY", "THAT", "SPIDER"], accentWordIndex: 2, accentColor: "#C86D63", y: 1365 },
  { startFrame: 1636, endFrame: 1651, words: ["STEPS", "OFF"], accentWordIndex: 0, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 1651, endFrame: 1676, words: ["A", "BLACK", "SQUARE"], accentWordIndex: 1, accentColor: "#83BA99", y: 1365 },
  { startFrame: 1693, endFrame: 1715, words: ["DOOM", "PLANNED", "EVERY"], accentWordIndex: 0, accentColor: "#83BA99", y: 1365 },
  { startFrame: 1715, endFrame: 1748, words: ["MOVE", "IN", "CHESS"], accentWordIndex: 2, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 1764, endFrame: 1781, words: ["BUT", "A", "SPIDER'S"], accentWordIndex: 2, accentColor: "#B85343", y: 1365 },
  { startFrame: 1781, endFrame: 1803, words: ["MOVE", "ISN'T", "WRITTEN"], accentWordIndex: 1, accentColor: "#B85343", y: 1365 },
  { startFrame: 1803, endFrame: 1837, words: ["IN", "ANY", "CHESS", "BOOK"], accentWordIndex: 3, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 1849, endFrame: 1865, words: ["AND", "SPIDER-MAN"], accentWordIndex: 1, accentColor: "#C86D63", y: 1365 },
  { startFrame: 1865, endFrame: 1885, words: ["MIGHT", "BE"], accentWordIndex: 0, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 1885, endFrame: 1909, words: ["THE", "ONE", "WHO", "FINALLY"], accentWordIndex: 3, accentColor: "#E5B94C", y: 1365 },
  { startFrame: 1909, endFrame: 1940, words: ["TOPPLES", "THE", "KING"], accentWordIndex: 2, accentColor: "#83BA99", y: 1365 },
];

export interface DoomChessSfxCue {
  startFrame: number;
  src: string;
  volume: number;
}

export const DOOM_CHESS_SFX_CUES: readonly DoomChessSfxCue[] = [
  { startFrame: 18, src: "sfx/paper_rustle.ogg", volume: 0.22 },
  { startFrame: 141, src: "sfx/chess_tap.ogg", volume: 0.26 },
  { startFrame: 229, src: "sfx/tick.ogg", volume: 0.24 },
  { startFrame: 245, src: "sfx/pop.ogg", volume: 0.22 },
  { startFrame: 355, src: "sfx/paper_rustle.ogg", volume: 0.24 },
  { startFrame: 433, src: "sfx/whoosh.ogg", volume: 0.22 },
  { startFrame: 545, src: "sfx/tick.ogg", volume: 0.20 },
  { startFrame: 637, src: "sfx/paper_rustle.ogg", volume: 0.26 },
  { startFrame: 673, src: "sfx/whoosh.ogg", volume: 0.28 },
  { startFrame: 731, src: "sfx/pop.ogg", volume: 0.26 },
  { startFrame: 781, src: "sfx/chess_tap.ogg", volume: 0.28 },
  { startFrame: 890, src: "sfx/paper_rustle.ogg", volume: 0.24 },
  { startFrame: 1102, src: "sfx/pop.ogg", volume: 0.30 },
  { startFrame: 1124, src: "sfx/click.ogg", volume: 0.32 },
  { startFrame: 1157, src: "sfx/whoosh.ogg", volume: 0.24 },
  { startFrame: 1351, src: "sfx/impact.ogg", volume: 0.42 },
  { startFrame: 1507, src: "sfx/whoosh.ogg", volume: 0.30 },
  { startFrame: 1636, src: "sfx/chess_tap.ogg", volume: 0.26 },
  { startFrame: 1693, src: "sfx/paper_rustle.ogg", volume: 0.26 },
  { startFrame: 1767, src: "sfx/tick.ogg", volume: 0.22 },
  { startFrame: 1850, src: "sfx/whoosh.ogg", volume: 0.26 },
  { startFrame: 1909, src: "sfx/wood_thud.ogg", volume: 0.42 },
];

export type DoomChessVisemeId = "X" | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H";

export interface DoomChessVisemeSpan {
  viseme: DoomChessVisemeId;
  startFrame: number;
  endFrame: number;
}

export const DOOM_CHESS_VISEMES: readonly DoomChessVisemeSpan[] = (
  alignmentJson.visemeSpans as ReadonlyArray<{
    viseme: string;
    startFrame: number;
    endFrame: number;
  }>
).map((span) => ({
  viseme: (["X", "A", "B", "C", "D", "E", "F", "G", "H"].includes(span.viseme)
    ? span.viseme
    : "X") as DoomChessVisemeId,
  startFrame: span.startFrame,
  endFrame: span.endFrame,
}));
