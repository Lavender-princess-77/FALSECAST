# FALSECAST
### The Forecast Is Fake. The Consequences Are Real.

An illustrated isometric investigative strategy-puzzle game set in the fictional coastal town of Bellwether Bay.

**SUBMITTED TO OUT OF BOUNDS — Web Game Development Hackathon 2026**  
Organised by Code Variant 

---

## Project Information

 Game Title - FALSECAST — The Forecast Is Fake. The Consequences Are Real.
 
 Team Name - GAME ALCHEMIST  
 
 Team Size - 1 
 
 Team Leader - LAVANYA.P.S 
 
 GitHub Username - https://github.com/Lavender-princess-77 
 
 Hackathon - Out of Bounds – Web Game Development Hackathon 
 
 Development Round - Round 2 – 29 November 2026 
 
 Live Game - https://falsecast-final.vercel.app/ 
 
---

## 1. Game Overview

In Bellwether Bay, the weather is not always what people believe it to be.

You operate the town's local weather broadcasting station. You cannot control the actual weather, but you can influence what the residents believe is coming.

A sunny forecast might send someone outdoors. A rain warning might change how a market operates. A wind announcement might cause someone to secure equipment or alter a mechanism.

Every decision creates consequences.

**FALSECAST** explores the relationship between information, human behaviour and interconnected systems through an investigative puzzle experience.

The player's objective is to investigate residents, uncover hidden connections, understand the town's mechanisms and make strategic weather broadcasts to resolve four increasingly challenging district crises.

---

## 2. Core Gameplay Concept

FALSECAST operates around two independent weather systems:

**Actual Weather**
- Represents the real atmospheric conditions over Bellwether Bay.
- Can be SUNNY, RAIN, WIND or FOG.
- Controls the environmental weather presentation and ambient soundscape.

**Broadcast Weather**
- Represents the forecast announced by the player.
- Can independently be SUNNY, RAIN, WIND or FOG.
- Influences residents' decisions and interactions throughout the town.

The difference between what is actually happening and what people believe is happening creates the central gameplay challenge.

Players must investigate before broadcasting, because the consequences of a decision depend on the current state of the town.

Each level has a limited broadcast allowance, making every decision important.

---

## 3. Core Gameplay Loop

1. **Explore:** Navigate the isometric coastal town and discover residents and interactive mechanisms.
2. **Investigate:** Inspect residents and environmental objects to uncover clues.
3. **Record:** Collect information in the four-tab Clue Notebook.
4. **Deduce:** Connect clues, understand motivations and determine a suitable broadcasting strategy.
5. **Broadcast:** Select and transmit one of four weather forecasts.
6. **Observe:** Watch the Domino Protocol trigger connected reactions across the town.
7. **Adapt:** Respond to changed world conditions and complete the district's objective.

The game rewards investigation and strategic planning rather than random forecast selection.

---

## 4. The Special Mechanism — Path A: The Domino Protocol

**Every action has a consequence. Every consequence changes the game.**

The Domino Protocol is the central interconnected gameplay system in FALSECAST.

A meaningful weather broadcast initiates a four-phase causal sequence involving multiple connected gameplay systems.

### The Four Phases

**Phase 1 — NPC Reaction (`NPC_REACTION`)**

A resident hears the broadcast and responds according to their individual motivations, concerns and the current world state.

**Phase 2 — Environment Change (`ENV_CHANGE`)**

The resident's action physically changes an environmental object or mechanism, such as a valve, drainage path, shutter, pulley or rigging.

**Phase 3 — Secondary System (`SECONDARY_SYSTEM`)**

The environmental change activates or influences another connected mechanism, infrastructure element or coastal signal.

**Phase 4 — Gameplay Consequence (`GAMEPLAY_CONSEQUENCE`)**

The chain produces an actual gameplay change. Routes may open or become blocked, mechanisms may activate, objectives may become available, or recoverable setbacks may occur.

### Conditional Chain Reactions

The Domino Protocol is designed to be state-dependent rather than a fixed sequence of unrelated events.

The same broadcast can produce different consequences depending on:
- Current environmental states.
- Resident activities and behaviour.
- Previously activated mechanisms.
- The order in which actions occur.
- Existing town conditions.

Certain sequences are order-dependent, requiring players to investigate and plan before broadcasting.

### Visual Feedback

The Domino Protocol is communicated through:
- Animated causal arcs.
- Resident speech bubbles.
- Visual sparkle bursts.
- A live Domino step banner above the town canvas.
- A persistent Domino Event Log in the HUD.

The objective is to make the relationship between a player's decision and its consequences visible and understandable.

**The player is not simply predicting the weather. They are influencing an interconnected social and environmental system.**

---

## 5. Four-Level Campaign

The campaign consists of four progressively challenging districts in Bellwether Bay.

| Level | Mission                | Difficulty | District             | Actual Weather | Broadcast Limit |
|-------|------------------------|------------|----------------------|----------------|-----------------|
| 1     | The Blocked Lane       | Easy       | Marketplace          | Sunny          | 3               |
| 2     | The Silent Lighthouse  | Medium     | Harbour              | Sunny          | 3               |
| 3     | The Festival Problem   | Hard       | Festival Square      | Fog            | 4               |
| 4     | The Glasshouse Mystery | Expert     | Botanical Glasshouse | Rain           | 3               |

### Level 1 — The Blocked Lane

Investigate a crisis in the marketplace. Discover how residents, their activities and environmental mechanisms influence the availability of an important route.

Introduces investigation, weather broadcasting and the Domino Protocol.

### Level 2 — The Silent Lighthouse

Explore the harbour and investigate the lighthouse's inactivity.

Understand the relationships between the lighthouse keeper, harbour workers and connected harbour mechanisms.

Introduces more complex conditional interactions.

### Level 3 — The Festival Problem

Investigate a developing crisis in the festival square.

Multiple residents, environmental mechanisms and interconnected systems must be considered together.

Requires more careful planning and strategic use of limited broadcasts.

### Level 4 — The Glasshouse Mystery

Enter the Bellwether Botanical Glasshouse.

The expert-level mission introduces another interconnected environment where players must investigate clues, understand mechanisms and manage conditional consequences.

Tests the player's understanding of the investigation and Domino Protocol systems developed throughout the campaign.

---

## 6. Investigation & Clue Notebook

Investigation is an essential part of FALSECAST.

Players can inspect residents and environmental mechanisms to discover:
- Personal motivations.
- Individual concerns.
- Hidden connections.
- Mechanism conditions.
- Information relevant to future decisions.

Uninspected interactive objects are marked with question marks.

The Clue Notebook is accessible using the `N` key and automatically records discovered information across four tabs.

Clues are designed to complement one another. Players must compare information rather than rely on a single clue revealing the solution.

The game avoids directly revealing puzzle answers through objective text or interface highlights.

---

## 7. Isometric World & Weather Effects

FALSECAST uses an illustrated coastal-town environment rendered through a custom HTML5 2D Canvas isometric renderer.

The world includes:
- Marketplace and residential buildings.
- Interactive stalls and environmental objects.
- Harbour infrastructure and lighthouse.
- Festival square and decorations.
- Botanical glasshouse.
- Coastal scenery and atmospheric effects.

### Dynamic Weather Particles

The WeatherParticles component responds to the active level's actual weather.

It supports:
- Rain streaks.
- Drifting coastal fog.
- Wind gusts.
- Sunny atmospheric motes.

CSS-based particle animations maintain visual consistency with the isometric environment, with support for reduced-motion preferences.

---

## 8. Audio & Sound Design

FALSECAST includes a procedural soundscape implemented through the Web Audio API without requiring external audio files for its generated sounds.

Audio features include:

- Coastal surf ambience.
- Wind gusts.
- Rainfall ambience.
- Periodic seagull sounds.
- Inspection and clue-discovery sound effects.
- Radio broadcast effects.
- Domino chain reaction sounds.
- Setback and victory effects.
- A procedural coastal waltz during the festival finale.

Independent Ambience and SFX volume controls and a mute option are available through the HUD and Pause Menu.

---

## 9. Harbour Lights Festival — Final Experience

Completing all four districts unlocks the Harbour Lights Festival.

The finale transforms Bellwether Bay into a nighttime coastal celebration featuring:

- Illuminated harbour buildings.
- Moonlight and lighthouse beam.
- Lantern reflections across the water.
- Glowing windows.
- Floating cove lanterns.
- Rising sky lanterns.
- All eight town residents reunited along the promenade.

Residents are clickable and feature run-specific dialogue reflecting the player's journey.

A collapsible Town Chronicle summarizes the player's experience without obscuring the festival.

The finale provides a visual and narrative conclusion to the four-level campaign.

---

## 10. Controls

### Mouse / Touch Controls

| Action                        | Control                                  |
|-------------------------------|------------------------------------------|
| Inspect residents and objects | Click / Tap                              |
| Select a weather forecast     | Click / Tap forecast button              |
| Transmit a forecast           | Click / Tap Broadcast                    |
| Open HUD panels               | Use the corresponding interface controls |
| Pause the game                | Pause control                            |

### Desktop Keyboard Shortcuts

| Key     | Action                             |
|---------|------------------------------------|
| `1`     | Select SUNNY                       |
| `2`     | Select RAIN                        |
| `3`     | Select WIND                        |
| `4`     | Select FOG                         |
| `SPACE` | Broadcast selected forecast        |
| `N`     | Toggle Clue Notebook               |
| `F`     | Toggle Fullscreen                  |
| `R`     | Restart current level              |
| `ESC`   | Close active panel or pause/resume |

A six-step interactive tutorial is available at the beginning of Level 1. The eight-rule How to Play guide is accessible from the Main Menu and Pause Menu.

---

## 11. Technology Stack

Frontend - React 19 
Programming Language - TypeScript 7
Build Tool - Vite 8 
Styling - Tailwind CSS 4 
Animation - Motion 
Icons - Lucide React 
Town Rendering - HTML5 Canvas 2D 
Weather Effects - CSS Animations 
Audio - Web Audio API 
Hosting - Vercel 
Version Control - GitHub 

---

## 12. Browser Compatibility

- Browser-based game requiring no separate installation.
- Designed primarily for desktop browser gameplay.
- Responsive layouts for different screen sizes.
- Mobile and touch support.
- Fullscreen mode.
- Reduced-motion support for weather animations.

---

## 13. Project Links

**Live Game:**  
https://falsecast-final.vercel.app/ 

**GitHub Source Repository:**  
https://github.com/Lavender-princess-77 


---

## Acknowledgement

Developed as an entry for the Out of Bounds – Web Game Development Hackathon 2026, organised by Code Variant.

**FALSECAST — The Forecast Is Fake. The Consequences Are Real.**
