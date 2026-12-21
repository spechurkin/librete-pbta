import {MODULE_ID} from "../config/sheet-config.mjs";

const DIALOG_TEMPLATE = `modules/${MODULE_ID}/templates/bile-roll-dialog.hbs`;

/**
 * Executes a Libreté attempt roll (2d6 + Bile + Position modifier).
 * Enforces the core Libreté rule: invested Bile is ONLY discarded on 8+
 * (Full Success or Excessive Success) and kept on 7- (Failure).
 *
 * @param {object} params
 * @param {Actor} params.actor
 * @param {Item|null} [params.item]
 * @param {string} [params.title]
 * @param {object} [params.options]
 */
export async function executeBileRoll({actor, item = null, title = null, options = {}}) {
    const currentBile = Math.max(0, Number(actor?.system?.stats?.token?.value ?? 0));
    const isExplode = Boolean(item?.flags?.[MODULE_ID]?.isExplode);
    const allowFiveBile = game.settings.get(MODULE_ID, "defaultMaxBile");
    const standardMax = allowFiveBile ? 5 : 3;
    const maxSpend = Math.min(currentBile, isExplode ? Math.max(3, standardMax) : standardMax);
    const minSpend = isExplode ? Math.min(3, currentBile) : 0;
    const defaultSpend = isExplode ? minSpend : 0;

    const resources = actor?.system?.resources ?? {};
    const forwardVal = Number(resources.forward?.value ?? 0);
    const ongoingVal = Number(resources.ongoing?.value ?? 0);

    const bileOptions = [];
    for (let i = minSpend; i <= maxSpend; i++) {
        bileOptions.push({value: i, selected: i === defaultSpend});
    }
    if (bileOptions.length === 0) {
        bileOptions.push({value: 0, selected: true});
    }

    const rollTitle = title || item?.name || game.i18n.localize("LIBRETE.RollDialog.GenericTitle");
    const dialogTitle = game.i18n.format("LIBRETE.RollDialog.Title", {name: rollTitle});

    const content = await foundry.applications.handlebars.renderTemplate(DIALOG_TEMPLATE, {
        currentBile,
        standardMax,
        minSpend,
        maxSpend,
        defaultSpend,
        bileOptions,
        isExplode,
        hasForward: forwardVal !== 0,
        forwardVal,
        forwardLabel: game.i18n.format("LIBRETE.RollDialog.ForwardToggle", {
            value: forwardVal >= 0 ? `+${forwardVal}` : `${forwardVal}`
        }),
        hasOngoing: ongoingVal !== 0,
        ongoingVal,
        ongoingLabel: game.i18n.format("LIBRETE.RollDialog.OngoingToggle", {
            value: ongoingVal >= 0 ? `+${ongoingVal}` : `${ongoingVal}`
        }),
        availableText: game.i18n.format("LIBRETE.RollDialog.BileAvailable", {
            current: currentBile,
            limit: standardMax
        })
    });

    const submission = await foundry.applications.api.DialogV2.prompt({
        classes: ["librete-dialog"],
        position: {
            width: 420
        },
        window: {
            title: dialogTitle
        },
        content,
        ok: {
            label: game.i18n.localize("LIBRETE.RollDialog.RollButton"),
            icon: "fas fa-dice-d6",
            callback: (_event, button) => {
                const form = button.form;
                return {
                    bile: Math.max(0, Number(form.elements.bile?.value ?? 0) || 0),
                    position: Number(form.elements.position?.value ?? 0) || 0,
                    extraMod: Number(form.elements.extraMod?.value ?? 0) || 0,
                    useForward: Boolean(form.elements.useForward?.checked),
                    useOngoing: Boolean(form.elements.useOngoing?.checked),
                    spendOnSuccess: Boolean(form.elements.spendOnSuccess?.checked)
                };
            }
        },
        cancel: {
            label: game.i18n.localize("LIBRETE.RollDialog.CancelButton")
        },
        rejectClose: false
    });

    if (!submission) return null;

    const bileSpent = Math.min(submission.bile, currentBile);
    const formulaParts = [actor?.getRollFormula?.("2d6") ?? "2d6"];
    const conditions = [];
    const conditionsConsumed = [];

    if (bileSpent > 0) {
        formulaParts.push(`+ ${bileSpent}`);
    }
    if (submission.position !== 0) {
        formulaParts.push(submission.position > 0 ? `+ ${submission.position}` : `- ${Math.abs(submission.position)}`);
        conditions.push(
            submission.position > 0
                ? game.i18n.localize("LIBRETE.Chat.PositionStrength")
                : game.i18n.localize("LIBRETE.Chat.PositionWeakness")
        );
    }
    if (submission.useForward && forwardVal !== 0) {
        formulaParts.push(forwardVal > 0 ? `+ ${forwardVal}` : `- ${Math.abs(forwardVal)}`);
        conditions.push(`${game.i18n.localize("PBTA.Forward")} (${forwardVal >= 0 ? "+" : ""}${forwardVal})`);
        conditionsConsumed.push("forward");
    }
    if (submission.useOngoing && ongoingVal !== 0) {
        formulaParts.push(ongoingVal > 0 ? `+ ${ongoingVal}` : `- ${Math.abs(ongoingVal)}`);
        conditions.push(`${game.i18n.localize("PBTA.Ongoing")} (${ongoingVal >= 0 ? "+" : ""}${ongoingVal})`);
    }
    if (submission.extraMod !== 0) {
        formulaParts.push(submission.extraMod > 0 ? `+ ${submission.extraMod}` : `- ${Math.abs(submission.extraMod)}`);
    }
    const itemMod = Number(item?.system?.rollMod ?? 0);
    if (itemMod !== 0) {
        formulaParts.push(itemMod > 0 ? `+ ${itemMod}` : `- ${Math.abs(itemMod)}`);
    }

    const rollOptions = foundry.utils.mergeObject({
        rollType: "flat",
        title: rollTitle,
        stat: {
            key: "token",
            label: game.i18n.localize("LIBRETE.Character.Bile.Label"),
            value: bileSpent
        },
        conditions,
        conditionsConsumed,
        choices: item?.system?.choices ?? "",
        details: item?.system?.description ?? "",
        moveResults: item?.system?.moveResults ?? {}
    }, options);

    const roll = new CONFIG.Dice.RollPbtA(formulaParts.join(" "), actor.getRollData(), rollOptions);
    await roll.evaluate();

    // Core Libreté rule: Bile is discarded on 8+ (Success / Excessive Success), kept on 7- (Failure).
    const isSuccess = roll.total >= 8;
    let remainingBile = currentBile;
    const updates = {};

    if (bileSpent > 0 && submission.spendOnSuccess && isSuccess) {
        remainingBile = Math.max(0, currentBile - bileSpent);
        updates["system.stats.token.value"] = remainingBile;
        roll.options.conditions.push(
            game.i18n.format("LIBRETE.Chat.BileSpent", {spent: bileSpent, remaining: remainingBile})
        );
    } else if (bileSpent > 0 && !isSuccess) {
        roll.options.conditions.push(
            game.i18n.format("LIBRETE.Chat.BileKept", {spent: bileSpent, remaining: currentBile})
        );
    } else if (bileSpent > 0) {
        roll.options.conditions.push(
            game.i18n.format("LIBRETE.Chat.BileInvested", {spent: bileSpent})
        );
    }

    await roll.toMessage({
        actor,
        tokenId: actor?.token?.uuid || null,
        item,
        image: item?.img,
        speaker: ChatMessage.getSpeaker({actor}),
        rollMode: game.settings.get("core", "rollMode"),
        flags: {
            pbta: item ? {itemUuid: item.uuid} : {},
            [MODULE_ID]: {
                bileRoll: true,
                bileSpent,
                isSuccess
            }
        }
    });

    await actor.clearAdv?.(updates);
    await actor.clearForward?.(updates, roll);
    if (Object.keys(updates).length > 0) {
        await actor.update(updates);
    }
    await actor.updateCombatMoveCount?.();

    return roll;
}
