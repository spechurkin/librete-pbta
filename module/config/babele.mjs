import {MODULE_ID} from "./sheet-config.mjs";

/**
 * Babele converter for PbtA playbook choiceSets: translates title & desc by index
 * while preserving compendium UUID choices, grantOn, advancement, and flags.
 * @param {Array<object>} choiceSets
 * @param {Array<object>} translations
 * @returns {Array<object>}
 */
export function translateChoiceSets(choiceSets, translations) {
    if (!Array.isArray(choiceSets) || !Array.isArray(translations)) return choiceSets;
    return choiceSets.map((cs, idx) => {
        const tr = translations[idx];
        if (!tr) return cs;
        return {
            ...cs,
            title: tr.title ?? cs.title,
            desc: tr.desc ?? cs.desc
        };
    });
}

/**
 * Babele converter for Siren embedded npcMove items: matches by _id (fallback name)
 * and translates name & system.description (PbtA stores HTML directly on system.description).
 * @param {Array<object>} items
 * @param {Record<string, {name?: string, description?: string}>} translations
 * @returns {Array<object>}
 */
export function translateSirenItems(items, translations) {
    if (!Array.isArray(items) || !translations) return items;
    return items.map((item) => {
        const tr = translations[item._id] ?? translations[item.name];
        if (!tr) return item;
        return {
            ...item,
            name: tr.name ?? item.name,
            system: {
                ...item.system,
                description: tr.description ?? item.system?.description
            }
        };
    });
}

/**
 * Registers Libreté Russian compendium translations and custom converters with Babele
 * during the `babele.init` hook (compatible with Babele 2.7.x / Foundry v13 and 2.8+/2.9+ / Foundry v14).
 * @param {object} babele
 */
export function registerBabele(babele) {
    if (!babele) return;
    babele.register({
        module: MODULE_ID,
        lang: "ru",
        dir: "compendium/ru"
    });
    babele.registerConverters({
        libreteChoiceSets: translateChoiceSets,
        libreteSirenItems: translateSirenItems
    });
}
