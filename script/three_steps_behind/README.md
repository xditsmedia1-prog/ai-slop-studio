# Three Steps Behind — 2-Part Emotional Story (Flat-Vector Puppet Studio v2.4.0)

**Branch:** `video/three-steps-behind` (branched off `main`)  
**Style Track:** Pure-code SVG `flat-vector-puppet-studio` v2.4.0 (1080×1920 @ 30fps, 100% faceless full-screen, `verticalLayoutSpec.ts`)  
**Voice Cast (Google AI Studio — Gemini 3.8 Flash TTS):**
- **Leo (Narrator / Guy):** `Puck` (Upbeat, Middle pitch)
- **Maya (Girl):** `Leda` (Youthful, Higher pitch)
- **Maya's Little Sister (Part 1 cameo, separate 1-block run):** `Zephyr` or `Achernar` (quiet breathless whisper)
- **Filler words:** `OFF`

---

## Audio Drop Folders (Gitignored)

Drop your downloaded WAV files straight into these exact folders:

### Part 1 → `remotion-engine/public/audio/three_steps_behind_p1/`
- `p1_main_raw.wav` — Main `Puck` + `Leda` take (~62s)
  - *Known splice fix:* Swap `0:58–1:02` ("At eight twelve, footsteps splashed up behind me. I spun around grinning.") **before** `0:50–0:58` ("It wasn't Maya... soaked envelope.") cleanly inside silence.
- `p1_sister_raw.wav` — Separate 1-block Sister whisper (`Zephyr` / `Achernar`), spliced immediately after *"soaked envelope."*
  > `She left for the airport an hour ago. She said... don't open this until you stop laughing.`
- **Ending:** Pure reference cliffhanger (no loud spoken CTA; quiet on-screen `PART 2 →` cue only).

### Part 2 → `remotion-engine/public/audio/three_steps_behind_p2/`
- `p2_main_raw.wav` — Strictly alternating 5-block `Puck` + `Leda` take (~70–75s)

---

## Output & QA Folders (Gitignored)
- `output/three_steps_behind_p1/qa/`
- `output/three_steps_behind_p2/qa/`

---

## Final Scripts

### Part 1 (`Puck` + `Leda` + `Zephyr` cameo)
1. **Leo (`Puck`):** My best friend Maya never walked beside me. She always walked three steps behind. Whenever it rained, she tilted her yellow umbrella over my shoulder and let her own sleeve soak.
2. **Maya (`Leda`):** I like the rain.
3. **Leo (`Puck`):** At lunch, she always took the burnt toast and slid me the warm half.
4. **Maya (`Leda`):** Burnt tastes crunchier.
5. **Leo (`Puck`):** Even inside photo booths, she stood half a step back, staring at me instead of the camera. For eight years, I thought that was just Maya being weird. One Tuesday senior year, I finally teased her about it. Why do you always stay three steps behind me? She tucked a folded paper strip into her pocket and smiled.
6. **Maya (`Leda`):** So I can catch you if you trip.
7. **Leo (`Puck`):** The night before I left for college, I wanted to tell her everything. I asked her to meet me at our old bus stop at eight. It poured. I stood there holding two hot chocolates.
8. **Leo (`Puck`):** At eight twelve, footsteps splashed up behind me. I spun around grinning.
9. **Leo (`Puck`):** It wasn't Maya. It was her little sister, crying, holding Maya's yellow umbrella and a soaked envelope.
10. **Sister (`Zephyr`):** She left for the airport an hour ago. She said... don't open this until you stop laughing.

### Part 2 (5 Strictly Alternating Blocks — Zero Swap Bug)
1. **Leo (`Puck`):** I tore open Maya's rain-soaked envelope right under the bus-stop lamp. Inside were fourteen photo-booth strips from age ten to eighteen. And taped to the very last strip was a folded yellow note. My hands shook as I read it.
2. **Maya (`Leda`):** You thought I liked the rain? My left shoulder was always freezing. I just liked keeping yours dry. You thought I liked burnt toast? No. You just smiled bigger with the warm half. And I walked three steps behind you for eight years... because if I walked beside you, you'd see me blushing every time you laughed.
3. **Leo (`Puck`):** At the bottom, one stamped line stared back at me. Flight four twelve. Gate six. Boarding nine oh five. I checked my phone. Eight twenty-four. I didn't think. I grabbed her yellow umbrella and sprinted through the rain. At eight fifty-eight, I reached the terminal glass, completely soaked. She was sitting right inside with her suitcase, staring at the floor. I tapped the glass twice. She looked up, dropped her earbuds, and pushed straight back through the automatic doors into the rain.
4. **Maya (`Leda`):** Why are you soaking wet?
5. **Leo (`Puck`):** I stepped three paces behind her and tilted the yellow umbrella over her shoulder. My turn to catch you if you trip.
