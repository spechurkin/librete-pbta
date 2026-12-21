import {registerBabele} from "./config/babele.mjs";
import {applyPbtaDefaults, buildSheetConfig, buildTagConfig, MODULE_ID} from "./config/sheet-config.mjs";
import {executeBileRoll} from "./documents/bile-roll.mjs";

const BILE_DANGER_THRESHOLD = 5;

/**
 * Actor mixin that routes token (Bile) rolls through Libreté's rules.
 * @param {typeof Actor} BaseActor
 */
function LibreteActorMixin(BaseActor) {
    return class LibreteActor extends BaseActor {
        async _onRollToken(_stat, label, options = {}) {
            return executeBileRoll({actor: this, title: label, options});
        }
    };
}

/**
 * Item mixin that routes Character Move rolls with rollType "token" or "prompt"
 * through Libreté's Bile Attempt dialog and gates auto-granted starting
 * playbook Knowledges behind the `autoGrantStartingMoves` world setting.
 * @param {typeof Item} BaseItem
 */
function LibreteItemMixin(BaseItem) {
    return class LibreteItem extends BaseItem {
        async roll(options = {}) {
            const isCharacterMove = this.type === "move"
                && this.actor?.baseType === "character"
                && !options.descriptionOnly
                && ["token", "prompt"].includes(this.system?.rollType);

            if (isCharacterMove) {
                return executeBileRoll({actor: this.actor, item: this, options});
            }
            return super.roll(options);
        }

        async handleChoices(data) {
            if (this.type !== "playbook" || !this.parent || !data.system?.choiceSets?.length) {
                return super.handleChoices(data);
            }

            const skipStarting = !game.settings.get(MODULE_ID, "autoGrantStartingMoves");
            const hasHtmlDesc = data.system.choiceSets.some((cs) => typeof cs.desc === "string" && /<[^>]+>/.test(cs.desc));
            if (!skipStarting && !hasHtmlDesc) {
                return super.handleChoices(data);
            }

            // pbta passes the live Item document on advancement, which deepClone returns uncloned.
            const cloned = typeof data.toObject === "function" ? data.toObject() : foundry.utils.deepClone(data);
            const skippedIndexes = [];
            cloned.system.choiceSets.forEach((cs, idx) => {
                if (typeof cs.desc === "string" && /<[^>]+>/.test(cs.desc)) {
                    cs.desc = cs.desc
                        .replace(/<\/?(?:p|br|div)\b[^>]*>/gi, " ")
                        .replace(/<[^>]+>/g, "")
                        .replace(/\s+/g, " ")
                        .trim();
                }
                // Mark grantOn: 0 sets as granted only for super.handleChoices so PbtA skips them
                // without dropping them from the actor's embedded playbook.
                if (skipStarting && cs.grantOn === 0 && !cs.granted && !cs.repeatable) {
                    cs.granted = true;
                    skippedIndexes.push(idx);
                }
            });

            const update = await super.handleChoices(cloned);
            const updatedSets = update?.["system.choiceSets"];
            if (Array.isArray(updatedSets)) {
                for (const idx of skippedIndexes) {
                    if (updatedSets[idx]) updatedSets[idx].granted = false;
                }
            }
            return update;
        }

        // Work around pbta 1.1.23 (Foundry v13) sorting choiceSets whose skipped entries lack `name`.
        _sortItemAdvancement(a, b) {
            const diff = (a?.advancement ?? 0) - (b?.advancement ?? 0);
            if (diff !== 0) return diff;
            return String(a?.name ?? "").localeCompare(String(b?.name ?? ""));
        }
    };
}

/**
 * Injects Libreté sheet styling classes and the Bile banner/warning into rendered actor sheets.
 * Compatible with Foundry v13 & v14 (AppV1 jQuery or HTMLElement).
 * @param {ActorSheet} app
 * @param {jQuery|HTMLElement} html
 */
function enhanceActorSheet(app, html) {
    const root = html instanceof HTMLElement ? html : html?.[0];
    if (!root) return;

    const sheetEl = root.closest(".window-app") ?? root;
    const actor = app.actor;
    if (!actor) return;

    sheetEl.classList.add("librete-sheet");
    const sheetType = actor.sheetType;

    if (actor.baseType === "character") {
        sheetEl.classList.add("librete-pc");
        const bileValue = Number(actor.system?.stats?.token?.value ?? 0);
        const tokenStat = root.querySelector('.stat[data-stat="token"]');

        if (tokenStat) {
            tokenStat.classList.add("librete-bile-panel");
            tokenStat.classList.toggle("bile-danger", bileValue >= BILE_DANGER_THRESHOLD);

            if (!tokenStat.querySelector(".librete-bile-meta")) {
                const meta = document.createElement("div");
                meta.className = "librete-bile-meta";

                const hint = document.createElement("p");
                hint.className = "librete-bile-hint";
                hint.textContent = game.i18n.localize("LIBRETE.Character.Bile.Hint");
                meta.appendChild(hint);

                if (bileValue >= BILE_DANGER_THRESHOLD) {
                    const alert = document.createElement("div");
                    alert.className = "librete-bile-alert";
                    alert.textContent = game.i18n.localize("LIBRETE.Character.Bile.ExplodeWarning");
                    meta.appendChild(alert);
                }

                tokenStat.appendChild(meta);
            }
        }

        // Emphasize Mold Level 5 warning on character sheet
        const moldLevel = Number(actor.system?.attributes?.moldLevel?.value ?? 0);
        const moldLevelCell = root.querySelector(".cell--moldLevel");
        if (moldLevelCell && moldLevel >= 5) {
            moldLevelCell.classList.add("librete-mold-critical");
        }
    } else {
        sheetEl.classList.add("librete-gm");
        if (sheetType === "gang") sheetEl.classList.add("librete-gang");
        if (sheetType === "cloud") sheetEl.classList.add("librete-cloud");
    }
}

Hooks.once("babele.init", (babele) => {
    registerBabele(babele);
});

Hooks.once("init", () => {
    // Register module settings
    game.settings.register(MODULE_ID, "autoMoldLevel", {
        name: "LIBRETE.Settings.AutoMoldLevel.Name",
        hint: "LIBRETE.Settings.AutoMoldLevel.Hint",
        scope: "world",
        config: true,
        type: Boolean,
        default: true
    });

    game.settings.register(MODULE_ID, "defaultMaxBile", {
        name: "LIBRETE.Settings.DefaultMaxBile.Name",
        hint: "LIBRETE.Settings.DefaultMaxBile.Hint",
        scope: "world",
        config: true,
        type: Boolean,
        default: false
    });

    game.settings.register(MODULE_ID, "autoGrantStartingMoves", {
        name: "LIBRETE.Settings.AutoGrantStartingMoves.Name",
        hint: "LIBRETE.Settings.AutoGrantStartingMoves.Hint",
        scope: "world",
        config: true,
        type: Boolean,
        default: true
    });

    // Extend PbtA Actor and Item document classes cleanly
    if (CONFIG.Actor.documentClass) {
        CONFIG.Actor.documentClass = LibreteActorMixin(CONFIG.Actor.documentClass);
    }
    if (CONFIG.Item.documentClass) {
        CONFIG.Item.documentClass = LibreteItemMixin(CONFIG.Item.documentClass);
    }

    // Preload Bile roll dialog template
    foundry.applications.handlebars.loadTemplates([
        `modules/${MODULE_ID}/templates/bile-roll-dialog.hbs`
    ]);
});

Hooks.once("pbtaSheetConfig", () => {
    if (game.settings.settings.has("pbta.sheetConfigOverride")) {
        game.settings.set("pbta", "sheetConfigOverride", true);
    }

    game.pbta.sheetConfig = buildSheetConfig();
    game.pbta.tagConfigOverride = buildTagConfig();
    applyPbtaDefaults();
});

Hooks.once("ready", () => {
    // Ensure non-GM clients also receive tag definitions
    if (game.pbta && !game.pbta.tagConfigOverride) {
        game.pbta.tagConfigOverride = buildTagConfig();
    }
});

Hooks.on("renderActorSheet", (app, html) => {
    enhanceActorSheet(app, html);
});

Hooks.on("renderChatMessageHTML", (_message, html) => {
    const card = html.querySelector(".pbta-chat-card");
    if (card) {
        card.classList.add("librete-chat-card");
    }
});

// Automatically advance Mold Level when 5 Mold points are marked (p. 65 of Libreté)
Hooks.on("updateActor", async (actor, changed, _options, userId) => {
    if (game.user.id !== userId) return;
    if (actor.baseType !== "character") return;
    if (!game.settings.get(MODULE_ID, "autoMoldLevel")) return;

    const newPoints = foundry.utils.getProperty(changed, "system.attributes.moldPoints.value");
    if (newPoints === undefined || Number(newPoints) < 5) return;

    const currentLevel = Number(actor.system?.attributes?.moldLevel?.value ?? 0);
    const nextLevel = Math.min(5, currentLevel + 1);

    await actor.update({
        "system.attributes.moldPoints.value": 0,
        "system.attributes.moldLevel.value": nextLevel
    });

    const messageKey = nextLevel >= 5 ? "LIBRETE.Chat.MoldSirenTransform" : "LIBRETE.Chat.MoldLevelUp";
    const body = game.i18n.format(messageKey, {
        actor: foundry.utils.escapeHTML(actor.name),
        level: nextLevel
    });

    await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({actor}),
        content: `
			<section class="pbta-chat-card librete-chat-card librete-mold-card">
				<div class="cell cell--chat">
					<div class="chat-title row">
						<h2 class="cell__title">${game.i18n.localize("LIBRETE.Chat.MoldLevelUpTitle")}</h2>
					</div>
					<div class="card-content"><p>${body}</p></div>
				</div>
			</section>
		`
    });
});

// Add compact Libreté info section to Foundry v13+ Settings sidebar
Hooks.on("renderSettings", (_app, html) => {
    const root = html instanceof HTMLElement ? html : html?.[0];
    const documentationSection = root?.querySelector("section.documentation");
    if (!documentationSection) return;

    const section = document.createElement("section");
    section.classList.add("librete-settings-section", "flexcol");

    const divider = document.createElement("h4");
    divider.classList.add("divider");
    divider.textContent = game.i18n.localize("LIBRETE.Settings.Heading");

    const btn = document.createElement("button");
    btn.type = "button";
    const icon = document.createElement("i");
    icon.classList.add("fa-solid", "fa-book-open");
    btn.append(icon, document.createTextNode(` ${game.i18n.localize("LIBRETE.Settings.WikiButton")}`));
    btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        window.open("https://github.com/asacolips-projects/pbta/wiki", "_blank", "noopener,noreferrer");
    });

    section.append(divider, btn);
    documentationSection.before(section);
});
