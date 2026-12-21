# Libreté (PbtA) — Foundry VTT Add-On Module

[![Foundry-13]][Foundry URL] [![Foundry-14]][Foundry URL]  ![Version]

Unofficial add-on module for **Libreté** (by Vivien Féasson) built on top of the [Powered by the Apocalypse (
`pbta`)](https://github.com/asacolips-projects/pbta) system for **Foundry VTT v13–v14**.

## Requirements

- **Foundry VTT:** v13 or v14
- **Game System:** [Powered by the Apocalypse (`pbta`)](https://foundryvtt.com/packages/pbta) `>= 1.1.21` (use `1.2.x`
  for Foundry v14)
- **Optional (for Russian compendiums):** [Babele](https://foundryvtt.com/packages/babele) (`2.7.x` for Foundry v13,
  `2.8.x`+ for Foundry v14) — English compendiums work out of the box without Babele.

## Installation

### Via Foundry VTT Manifest URL (Recommended)

1. In Foundry VTT Setup, go to **Add-on Modules** and click **Install Module**.
2. Paste the following **Manifest URL** at the bottom of the dialog and click **Install**:

```text
https://github.com/spechurkin/librete-pbta/releases/latest/download/module.json
```

### Manual Installation

- Download `module.zip` from [GitHub Releases](https://github.com/spechurkin/librete-pbta/releases) and extract it
  into your Foundry VTT `Data/modules/librete-pbta` directory.
- For local development, clone or symlink [the repository](https://github.com/spechurkin/librete-pbta) directly into
  `Data/modules/librete-pbta`.

### Enabling in a World

1. Create a World using the **Powered by the Apocalypse (`pbta`)** game system.
2. Launch the World, open **Manage Modules**, and enable **Libreté (PbtA)**.
3. Reload when prompted — the module automatically applies the Libreté sheet configuration, tags, and styling (no manual
   TOML paste required).

> A standalone TOML configuration reference is also included in `config/librete.toml`.

## Features

- **Libreté Roll & Bile Mechanics (`2d6 + Bile + Position`):**
    - `≤7` Failure (invested Bile tokens are **kept**), `8–10` Full Success, `11+` Excessive Success (invested Bile
      tokens are **discarded**).
    - Interactive **Bile** counter with automatic `5+` **Explode** danger indicator.
    - Custom Foundry `DialogV2` attempt prompt with Bile investment, Position of Strength (`+1`) / Weakness (`-1`),
      Forward/Ongoing toggles, and Explode (`3` Bile) preset.
    - Automatic Mold Level advancement at `5` Mold points (configurable in Module Settings).
- **Editorial Noir & Rain-Ink Styling:**
    - Player Character sheets styled after the original printed Libreté archetype sheets (high-contrast white/black,
      inverted black Bile banner, horizontal rectangular bar checkboxes for Mold, XP, and named Wounds).
    - GM / Adversity sheets (`NPC / Siren`, `Gang Sheet`, `Cloud Sheet`) styled in the dark Adversity/Siren layout.
- **Bilingual UI & Compendiums (`en` & `ru`):** Synchronized English and Russian UI catalogs in `lang/en.json` and
  `lang/ru.json`, canonical English LevelDB compendiums in `packs/`, and bundled Babele Russian translations in
  `compendium/ru/`.
- **8 Ready-to-Play Compendium Packs (LevelDB):**
    - `playbooks` — 8 Core Archetypes + 3 Advanced Archetypes wired for auto-granting
      starting Knowledges and XP advancements.
    - `basic-moves` — 7 Basic Childishnesses (auto-granted on PC creation) + 3 contextual moves.
    - `archetype-moves` — All Archetype Signature Moves, Knowledges, and Mold Powers (Levels 1–4).
    - `equipment` — Weapons, Armor, and Trinkets with Libreté tags.
    - `gm-moves` — Kind & Cruel Adversity Moves + NPC category move lists.
    - `sirens` — 13 ready-to-use Siren actors with traits, special rules, and moves.
    - `roll-tables` — Appendix 3 GM generators (names, nicknames, NPC archetypes, provocative 2d6 questions).
    - `journals` — First Session Kit, 11-question Libreté Questionnaire, Adversity Principles, and Core Rules reference.

[Foundry-13]: https://img.shields.io/badge/Foundry-13.351-orange?logo=foundryvirtualtabletop&logosize=auto
[Foundry-14]: https://img.shields.io/badge/Foundry-14.371-orange?logo=foundryvirtualtabletop&logosize=auto
[Foundry URL]: https://foundryvtt.com

[Version]: https://img.shields.io/badge/Version-1.0.0-informational 
