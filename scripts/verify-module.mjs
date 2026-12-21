import {execFileSync} from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let failures = 0;

function assert(condition, message) {
    if (!condition) {
        console.error(`FAIL: ${message}`);
        failures++;
    } else {
        console.log(`OK: ${message}`);
    }
}

function flattenKeys(obj, prefix = "") {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
        const key = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === "object" && !Array.isArray(v)) {
            Object.assign(out, flattenKeys(v, key));
        } else {
            out[key] = v;
        }
    }
    return out;
}

function extractPlaceholders(str) {
    return Array.from(String(str).matchAll(/\{([a-zA-Z0-9_]+)\}/g)).map((m) => m[1]).sort();
}

// 1. Validate package.json, module.json & declared files
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
assert(/^\d+\.\d+\.\d+[0-9A-Za-z.-]*$/.test(pkg.version ?? ""), `package.json version is valid (${pkg.version})`);

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "module.json"), "utf8"));
assert(manifest.id === "librete-pbta", "module.json id is librete-pbta");
assert(manifest.version === "[version]", "module.json version uses [version] placeholder");
assert(Number(manifest.compatibility?.minimum) === 13 && Number(manifest.compatibility?.verified) >= 14, "Foundry v13-v14 compatibility declared");
assert(typeof manifest.url === "string" && manifest.url.startsWith("https://"), "module.json declares HTTPS url");
assert(typeof manifest.manifest === "string" && manifest.manifest.endsWith("/releases/latest/download/module.json"), "module.json declares GitHub latest manifest URL");
assert(typeof manifest.download === "string" && manifest.download.endsWith("/releases/download/[version]/module.zip"), "module.json download URL uses [version] placeholder");

for (const rel of [...(manifest.esmodules ?? []), ...(manifest.styles ?? []), ...(manifest.languages ?? []).map((l) => l.path)]) {
    assert(fs.existsSync(path.join(ROOT, rel)), `Declared asset exists: ${rel}`);
}

for (const pack of manifest.packs ?? []) {
    const packDir = path.join(ROOT, pack.path);
    const hasLevelDb = fs.existsSync(path.join(packDir, "CURRENT"));
    assert(hasLevelDb, `Compiled LevelDB pack exists: ${pack.path}`);
}

// 2. Localization key & placeholder parity (en <-> ru)
const en = flattenKeys(JSON.parse(fs.readFileSync(path.join(ROOT, "lang", "en.json"), "utf8")));
const ru = flattenKeys(JSON.parse(fs.readFileSync(path.join(ROOT, "lang", "ru.json"), "utf8")));

const enKeys = Object.keys(en).sort();
const ruKeys = Object.keys(ru).sort();

const missingInRu = enKeys.filter((k) => !(k in ru));
const missingInEn = ruKeys.filter((k) => !(k in en));
assert(missingInRu.length === 0, `No keys missing in ru.json (${missingInRu.join(", ")})`);
assert(missingInEn.length === 0, `No keys missing in en.json (${missingInEn.join(", ")})`);

let placeholderMismatches = [];
for (const k of enKeys) {
    if (!(k in ru)) continue;
    const pe = extractPlaceholders(en[k]).join(",");
    const pr = extractPlaceholders(ru[k]).join(",");
    if (pe !== pr) placeholderMismatches.push(`${k} (en:[${pe}] vs ru:[${pr}])`);
}
assert(placeholderMismatches.length === 0, `Placeholder parity across en/ru (${placeholderMismatches.join("; ")})`);

// 3. Check JS syntax with node --check
const jsFiles = [
    "module/librete-pbta.mjs",
    "module/config/babele.mjs",
    "module/config/sheet-config.mjs",
    "module/documents/bile-roll.mjs",
    "scripts/build-module.mjs",
    "scripts/verify-module.mjs"
];
for (const file of jsFiles) {
    try {
        execFileSync(process.execPath, ["--check", path.join(ROOT, file)], {stdio: "pipe"});
        assert(true, `JS syntax valid: ${file}`);
    } catch (err) {
        assert(false, `JS syntax error in ${file}: ${err.stderr?.toString() || err.message}`);
    }
}

// 4. Verify buildSheetConfig() executes cleanly under a minimal Foundry mock
globalThis.game = {
    i18n: {
        localize: (key) => en[key] ?? key
    }
};
const {buildSheetConfig, buildTagConfig} = await import("../module/config/sheet-config.mjs");
const sheetCfg = buildSheetConfig();
const tagCfg = buildTagConfig();
assert(sheetCfg.rollFormula === "2d6", "Sheet config rollFormula is 2d6");
assert(sheetCfg.statToken?.max === 30 && sheetCfg.statToken?.default === 2, "Sheet config statToken (Bile) configured");
assert(Object.keys(sheetCfg.actorTypes).sort().join(",") === "character,cloud,gang,npc", "Sheet config defines character, npc, gang, cloud");
assert(JSON.parse(tagCfg.item.equipment).every((t) => t.value in en && t.description in en), "All equipment tag i18n keys exist in en.json");

// 5. Verify Babele RU files and converters
const babeleDir = path.join(ROOT, "compendium", "ru");
for (const pack of manifest.packs ?? []) {
    const babelePath = path.join(babeleDir, `${manifest.id}.${pack.name}.json`);
    assert(fs.existsSync(babelePath), `Babele RU file exists: compendium/ru/${manifest.id}.${pack.name}.json`);
    if (!fs.existsSync(babelePath)) continue;

    const babeleData = JSON.parse(fs.readFileSync(babelePath, "utf8"));
    const entryCount = Object.keys(babeleData.entries ?? {}).length;
    assert(entryCount > 0, `Babele RU file has entries for ${pack.name} (${entryCount})`);
}

const {registerBabele, translateChoiceSets, translateSirenItems} = await import("../module/config/babele.mjs");
const registered = {modules: [], converters: {}};
registerBabele({
    register: (cfg) => registered.modules.push(cfg),
    registerConverters: (map) => Object.assign(registered.converters, map)
});
assert(
    registered.modules.length === 1
        && registered.modules[0].module === "librete-pbta"
        && registered.modules[0].lang === "ru"
        && registered.modules[0].dir === "compendium/ru",
    "registerBabele registers ru compendium directory"
);
assert(
    typeof registered.converters.libreteChoiceSets === "function"
        && typeof registered.converters.libreteSirenItems === "function",
    "registerBabele registers libreteChoiceSets and libreteSirenItems converters"
);

const playbooksRu = JSON.parse(fs.readFileSync(path.join(babeleDir, `${manifest.id}.playbooks.json`), "utf8")).entries;
const samplePbRu = Object.values(playbooksRu)[0];
const sampleChoiceSets = samplePbRu.choiceSets.map((_, idx) => ({
    title: `Original ${idx}`,
    desc: `Desc ${idx}`,
    choices: [{uuid: `Compendium.${manifest.id}.archetype-moves.Item.sample${idx}`}]
}));
const translatedSets = translateChoiceSets(sampleChoiceSets, samplePbRu.choiceSets);
assert(
    translatedSets[0].title === samplePbRu.choiceSets[0].title
        && translatedSets[0].choices.length === 1
        && translatedSets[0].choices[0].uuid === sampleChoiceSets[0].choices[0].uuid,
    "translateChoiceSets translates title/desc while preserving choice UUIDs"
);

const sirensRu = JSON.parse(fs.readFileSync(path.join(babeleDir, `${manifest.id}.sirens.json`), "utf8")).entries;
const sampleSirenRu = Object.values(sirensRu)[0];
const firstItemId = Object.keys(sampleSirenRu.items)[0];
const translatedItems = translateSirenItems(
    [{_id: firstItemId, name: "Original", system: {description: "<p>Orig</p>", moveType: "npc"}}],
    sampleSirenRu.items
);
assert(
    translatedItems[0]._id === firstItemId
        && translatedItems[0].name === sampleSirenRu.items[firstItemId].name
        && translatedItems[0].system.description === sampleSirenRu.items[firstItemId].description
        && translatedItems[0].system.moveType === "npc",
    "translateSirenItems translates embedded npcMove items while preserving metadata"
);

if (failures > 0) {
    console.error(`\nVerification failed with ${failures} error(s).`);
    process.exit(1);
}
console.log("\nAll module checks passed!");
