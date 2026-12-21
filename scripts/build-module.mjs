import {execFileSync} from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT, "dist");
const STAGE_DIR = path.join(DIST_DIR, ".stage");

const VERSION_RE = /^\d+\.\d+\.\d+[0-9A-Za-z.-]*$/;
const VERSION_PLACEHOLDER = "[version]";
const RUNTIME_ENTRIES = [
    "README.md",
    "assets",
    "compendium",
    "config",
    "lang",
    "module",
    "packs",
    "styles",
    "templates"
];

function renderManifest(rawManifest, version) {
    if (!VERSION_RE.test(version ?? "")) {
        throw new Error(`package.json version must start with MAJOR.MINOR.PATCH (e.g. 1.0.0, 1.0.0a), got: "${version}"`);
    }
    if (!rawManifest.includes(VERSION_PLACEHOLDER)) {
        throw new Error(`module.json must contain ${VERSION_PLACEHOLDER} placeholder.`);
    }

    const rendered = rawManifest.replaceAll(VERSION_PLACEHOLDER, version);
    const parsed = JSON.parse(rendered);

    if (parsed.version !== version) {
        throw new Error(`Rendered module.json version (${parsed.version}) does not match package.json (${version}).`);
    }
    if (typeof parsed.download !== "string" || !parsed.download.endsWith(`/releases/download/${version}/module.zip`)) {
        throw new Error(`Rendered module.json download URL must end with /releases/download/${version}/module.zip, got: "${parsed.download}"`);
    }

    return {rendered, parsed};
}

function verifyStagedManifestPaths(stageDir, manifest) {
    const requiredPaths = [
        ...(manifest.esmodules ?? []),
        ...(manifest.styles ?? []),
        ...(manifest.languages ?? []).map((lang) => lang.path),
        ...(manifest.packs ?? []).map((pack) => path.join(pack.path, "CURRENT"))
    ];
    for (const rel of requiredPaths) {
        if (!fs.existsSync(path.join(stageDir, rel))) {
            throw new Error(`Missing declared module asset in staging directory: ${rel}`);
        }
    }
}

function createZip(stageDir, zipPath, entries) {
    if (process.platform === "win32") {
        execFileSync("tar", ["-a", "-cf", zipPath, ...entries], {cwd: stageDir, stdio: "inherit"});
    } else {
        execFileSync("zip", ["-rq", zipPath, ...entries], {cwd: stageDir, stdio: "inherit"});
    }
}

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const rawManifest = fs.readFileSync(path.join(ROOT, "module.json"), "utf8");
const {rendered: manifestJson, parsed: manifest} = renderManifest(rawManifest, pkg.version);

fs.rmSync(DIST_DIR, {recursive: true, force: true});
fs.mkdirSync(STAGE_DIR, {recursive: true});

try {
    fs.writeFileSync(path.join(DIST_DIR, "module.json"), manifestJson, "utf8");
    fs.writeFileSync(path.join(STAGE_DIR, "module.json"), manifestJson, "utf8");

    const stagedEntries = ["module.json"];
    for (const entry of RUNTIME_ENTRIES) {
        const src = path.join(ROOT, entry);
        if (!fs.existsSync(src)) {
            throw new Error(`Required runtime entry not found: ${entry}`);
        }
        fs.cpSync(src, path.join(STAGE_DIR, entry), {recursive: true});
        stagedEntries.push(entry);
    }

    verifyStagedManifestPaths(STAGE_DIR, manifest);

    const zipPath = path.join(DIST_DIR, "module.zip");
    createZip(STAGE_DIR, zipPath, stagedEntries);

    console.log(`Built dist/module.json and dist/module.zip for ${manifest.version}`);
} finally {
    fs.rmSync(STAGE_DIR, {recursive: true, force: true});
}
