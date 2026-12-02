<h1 align="center">HELIVERSE</h1>
<p align="center"><b>One Apache. Two enemy bases. Break them before the sun goes down.</b></p>

<p align="center">
  <b>Made by Haseeb Ullah</b> · Pakistan · Independent Developer<br>
  <a href="https://github.com/haseeb45555">GitHub — Projects &amp; code</a> ·
  <a href="https://www.linkedin.com/in/haseeb-ullah-0a64b9351/">LinkedIn — Professional profile</a>
</p>

---
![image alt](https://github.com/haseeb45555/heliverse-3d-helicopter-simulator-game/blob/908a660e0433b6406adc96860b971eb44044059e/hud.jpg)
![image alt](https://github.com/haseeb45555/heliverse-3d-helicopter-simulator-game/blob/908a660e0433b6406adc96860b971eb44044059e/combat.jpg)

## About the game how to play 
https://heliverse-3d-helicopter-simulator-g.vercel.app/

HELIVERSE is a browser-based combat helicopter game built with Three.js. You fly an AH-64 Apache over a valley at sunset and take on two enemy bases — a military field base and a full Air Force Base on the plateau — in a single 10-minute run. No installation, no build step: open it in a browser and fly.

- **The helicopter:** AH-64 Apache with a 30mm chain gun, Hydra rockets, Hellfire missiles and flares. Gunner view, cockpit MFD screens, damage model (tail rotor, engine, hydraulics, rotor, canopy, weapons) and a full flight model with three handling presets.
- **The enemy:** SAM launchers and AA guns that track and fire at you, tanks, radar, and a defended Air Force Base with a runway, hangars, control tower, parked fighter jets and an HQ. Everything is automated — no soldiers, no tents, no flags, no wooden siege machines. Only bases.
- **The mission:** three phases. Phase 1 — destroy the field base's 4 SAM launchers. Phase 2 — silence the airbase's 4 SAMs and 2 AA guns. Phase 3 — destroy the Airbase HQ. Land on the rearm pad on the hill to rearm and repair.
- **The world:** a valley with mountains, a river, a village, a runway (260 m), taxiway and apron, and a sunset sky you can change — Environment setting: Sunset / Noon / Day / Evening / Night.
- **The sound:** your own phonk track (Operation Z) plays on the menu and while paused; combat music, radio chatter and weapon sounds take over in flight. Command callsign: **Aryan Chishti**.

## How to play

| Phase | Objective |
|---|---|
| Approach | Cross the ridge — the rearm pad is on the hill ahead |
| Phase 1 | Break the field base — destroy its 4 SAM launchers |
| Phase 2 | Silence the airbase — destroy 4 SAMs + 2 AA guns |
| Phase 3 | Destroy the Airbase HQ |

Land on the rearm pad (marked **H**) to rearm and repair. Watch the SAM LOCK warning, use terrain and low altitude to avoid AA fire, and keep an eye on the light — you have 10 minutes of daylight.

### Controls

| Action | Key |
|---|---|
| Pitch / roll | Mouse |
| Collective (climb / descend) | W / S |
| Yaw | A / D |
| Roll (keys) | Q / E |
| Fire selected weapon | Left mouse |
| Gunner mode (hold — mouse aims the cannon) | Right mouse |
| Cannon / rockets / missiles | 1 / 2 / 3 |
| Flares | X |
| Switch view (cockpit / chase) | C |
| Free look (hold) | Alt |
| Pause (Esc on pause returns to the menu) | Esc / P |
| Restart | R |

Keys can be rebound in Settings. The "Battlefield" preset moves yaw to the mouse and roll to A / D.

Handling presets on the menu: **Assault** (default, ×0.75), **Punishing Sim** (×1.00) and **Stabilized Assisted** (×0.50).

## Graphics & performance

The game targets a smooth **50–60 FPS** with sharp HD clarity. Quality is set in Settings — **Low / Medium / High / Ultra**:

- **Medium (default):** native HD (1920×1080 cap), 1024 shadows, 16× anisotropic filtering, bloom and light shafts on.
- **High:** 2048 shadows, stronger bloom/shafts, 1440p cap.
- **Ultra:** 1440p, 2048 shadows, strongest bloom/shafts, densest grass.
- **Dynamic resolution:** while flying, the renderer scales down to 0.85× at most when FPS drops below 48, and climbs back when it holds 57+ FPS — so the game stays smooth without ever going blurry.
- **Low frame rate advice:** if the game averages under 30 FPS for 8 seconds while flying, the pause screen shows a LOW FRAME RATE DETECTED box with an OPEN SETTINGS button.

If the game feels slow on your machine, drop one quality step — Medium is the smooth default and looks close to High.

## Music & audio

- Menu and pause music: **Operation Z (phonk)** — loops on the menu, keeps playing on pause, stops on take-off.
- In flight: combat music beds, radio voice lines (briefing and check-in with command, callsign Aryan Chishti), weapon, rotor and explosion sounds.
- Music, voice and master volume are separate sliders in Settings → Audio.

## Screenshots

Real gameplay screenshots live in `heliverse-screenshots/` (menu and HUD).

## How to run

```bash
python3 tools/serve.py 8765
# open http://localhost:8765/
```

Or double-click `play.bat` (Windows) / `play.sh` (Linux/Mac). No build step — plain ES modules, Three.js 0.170, WebGL2.

Useful URL flags: `?q=high` (force quality), `?nofps` (hide FPS counter), `?ss=1` (lock resolution scale).

## Version history

### v11 — Menu buttons fixed, HUD redesigned, Medium graphics boosted (Nov 30, 2026)

- **Menu buttons fixed:** HOW TO PLAY and SETTINGS could not be clicked on shorter screens — the taller credits bar (84 px) covered them. The menu column now ends exactly above the bar and scrolls internally if the screen is short, so the buttons are always visible and clickable.
- **HUD redesigned:** the objective panel (top-left) is a new COD-style plate — angled corner, amber PHASE chip, bigger title, and a segmented bar with one segment per defence. The compass (top-centre) is a wider ribbon with 5°/15°/30° ticks, full 3-digit degree numbers, amber N/E/S/W letters, a lubber line, and an amber diamond showing the bearing to your current objective.
- **Medium graphics boosted for free:** bloom and light shafts raised to High's values — the post-processing passes already run on Medium, so this costs no FPS. Default quality stays Medium: at 36 FPS on the menu, High would only drop the frame rate.

### v10 — No flags, no wooden siege machines, new menu credits bar (Nov 30, 2026)

- **All flags removed:** the red flag by the Airbase HQ, all 18 war standards around the field, and both windsocks.
- **Wooden machines removed:** the 3 trebuchets and 4 ballistae in the field, and the windmill in the village.
- **Menu credits rebuilt like the reference game:** bottom bar with DESIGNED & BUILT BY / HASEEB ULLAH / PAKISTAN · INDEPENDENT DEVELOPER on the left, PILOT / SERVER / version in the middle, and GitHub + LinkedIn buttons on the right.

### v9 — Command callsign is now Aryan Chishti (Nov 30, 2026)

- ANVIL became **ARYAN CHISHTI** in the radio subtitles, the manifest callsign and both radio lines. Note: the recorded voice audio in those two lines still says "Anvil Actual" — re-recording the voice is a separate job.

### v8 — New menu + pause (like the screenshots) and phonk music (Nov 30, 2026)

- Menu and pause rebuilt to match the reference screenshots; credits (CREATED BY HASEEB ULLAH + GitHub/LinkedIn) in a fixed card on the right of the pause screen; Esc on pause returns to the menu; the LOW FRAME RATE button opens Settings.
- Your phonk track (Operation Z, 2:44, loops) is the menu music — plays on the menu and on pause, stops on take-off. Old menu score deleted.

### v7 — Menu colour change: steel-blue / ice-cyan tactical (Nov 30, 2026)

- Whole menu system moved from sunset amber to steel-blue / ice-cyan; chip row under the tagline (AH-64 APACHE · 2 BASES · 10 MINUTES).

### v6 — All menus rebuilt from scratch (Nov 30, 2026)

- Main menu as a full-height COD-style vertical nav (big TAKE OFF bar, handling as a 3-way segmented row), new loading screen, vertical pause list, bigger end screen, settings split into CONTROLS / AUDIO / GRAPHICS, How to Play with big numbered tabs and full-bleed photo cards, big credits (CREATED BY / HASEEB ULLAH), and 4 fighter jets parked on the airbase apron.

### v5 — Renamed to Heliverse, Ultra quality, COD-style HUD (Nov 30, 2026)

- Renamed to Heliverse; menu credits with GitHub/LinkedIn; How to Play with 8 real AH-64 Apache photos; tanks rebuilt as angular merged models with camo; new Ultra quality; HUD with rounded-square minimap, compass strip, defences bar and SAM LOCK warning.

### v4 — No humans, sharp native HD, Environment setting (Nov 30, 2026)

- All humans removed (SAMs/AA are automated and still fire); tents removed; Medium made sharp native HD (no supersampling, 1024 textures, 16× aniso, 1080p cap, dynamic resolution floor 0.85×); Environment setting (Sunset / Noon / Day / Evening / Night).

### v3 — Castle replaced with an Air Force Base (Nov 30, 2026)

- The castle became a proper Air Force Base on the plateau: 260 m runway, taxiway, apron, 4 hangars, control tower, HQ, 2 parked jets, radar, 4 SAMs, 2 AA guns. Mission reworked into 3 phases; performance pass for 50–60 FPS.

### v2 — Military base in the field (Nov 30, 2026)

- Forest removed; a military base in the field with 4 SAM launchers, 6 tanks, HQ, hangar, fuel, radar and watchtowers; graphics retuned down for smoothness.

## Credits

- **Designed & built by Haseeb Ullah** — Pakistan, independent developer.
  - GitHub: https://github.com/haseeb45555
  - LinkedIn: https://www.linkedin.com/in/haseeb-ullah-0a64b9351/
- Menu music: Operation Z (phonk).
- Built on Three.js.
