export const MODULE_ID = "librete-pbta";

function t(key) {
    return game.i18n.localize(key);
}

function buildOptions(keys, isRadio = false) {
    const options = {};
    keys.forEach((key, index) => {
        const label = t(key);
        options[index] = {
            label,
            value: isRadio ? label : false
        };
    });
    return options;
}

/**
 * Builds the localized PbtA sheet configuration for Libreté.
 * Mirrors the output structure of pbta's utils.convertSheetConfig().
 * @returns {object}
 */
export function buildSheetConfig() {
    return {
        rollFormula: "2d6",
        statToggle: false,
        statToken: {
            default: 2,
            min: 0,
            max: 30
        },
        rollResults: {
            failure: {
                start: null,
                end: 7,
                label: t("LIBRETE.RollResults.failure")
            },
            success: {
                start: 8,
                end: 10,
                label: t("LIBRETE.RollResults.success")
            },
            critical: {
                start: 11,
                end: null,
                label: t("LIBRETE.RollResults.critical")
            }
        },
        actorTypes: {
            character: {
                label: t("LIBRETE.ActorTypes.character"),
                stats: {
                    token: {
                        label: t("LIBRETE.Character.Bile.Label"),
                        value: 2
                    }
                },
                attributes: {
                    moldLevel: {
                        label: t("LIBRETE.Character.MoldLevel"),
                        description: t("LIBRETE.Character.MoldLevelHint"),
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "top",
                        type: "Number",
                        value: 0
                    },
                    moldPoints: {
                        label: t("LIBRETE.Character.MoldPoints"),
                        description: t("LIBRETE.Character.MoldPointsHint"),
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "top",
                        type: "Clock",
                        value: 0,
                        max: 5
                    },
                    xp: {
                        label: t("LIBRETE.Character.Xp"),
                        description: t("LIBRETE.Character.XpHint"),
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "top",
                        type: "Xp",
                        value: 0,
                        max: 5
                    },
                    wounds: {
                        label: t("LIBRETE.Character.Wounds.Label"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: true,
                        position: "left",
                        type: "ListMany",
                        condition: false,
                        sort: false,
                        options: buildOptions([
                            "LIBRETE.Character.Wounds.Level1",
                            "LIBRETE.Character.Wounds.Level2",
                            "LIBRETE.Character.Wounds.Level3",
                            "LIBRETE.Character.Wounds.Level4"
                        ])
                    },
                    armor: {
                        label: t("LIBRETE.Character.Armor"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "left",
                        type: "Number",
                        value: 0
                    },
                    look: {
                        label: t("LIBRETE.Character.Look"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: true,
                        position: "left",
                        type: "LongText",
                        value: ""
                    },
                    bileTriggers: {
                        label: t("LIBRETE.Character.BileTriggers"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "left",
                        type: "LongText",
                        value: ""
                    }
                },
                details: {
                    friends: {
                        label: t("LIBRETE.Character.Friends"),
                        value: ""
                    },
                    biography: {
                        label: t("LIBRETE.Character.Biography"),
                        value: ""
                    }
                },
                moveTypes: {
                    basic: {
                        label: t("LIBRETE.Character.MoveTypes.basic"),
                        playbook: false,
                        creation: true
                    },
                    archetype: {
                        label: t("LIBRETE.Character.MoveTypes.archetype"),
                        playbook: true,
                        creation: false
                    },
                    mold: {
                        label: t("LIBRETE.Character.MoveTypes.mold"),
                        playbook: false,
                        creation: false
                    },
                    context: {
                        label: t("LIBRETE.Character.MoveTypes.context"),
                        playbook: false,
                        creation: false
                    }
                },
                equipmentTypes: {
                    trinkets: {
                        label: t("LIBRETE.Character.EquipmentTypes.trinkets")
                    },
                    weapons: {
                        label: t("LIBRETE.Character.EquipmentTypes.weapons")
                    }
                }
            },
            npc: {
                label: t("LIBRETE.ActorTypes.npc"),
                attributes: {
                    age: {
                        label: t("LIBRETE.NPC.Age"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: true,
                        position: "top",
                        type: "Text",
                        value: ""
                    },
                    role: {
                        label: t("LIBRETE.NPC.Role"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: true,
                        position: "top",
                        type: "Text",
                        value: ""
                    },
                    mold: {
                        label: t("LIBRETE.NPC.Mold"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "top",
                        type: "Clock",
                        value: 0,
                        max: 5
                    },
                    wounds: {
                        label: t("LIBRETE.NPC.Wounds"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "top",
                        type: "Clock",
                        value: 0,
                        max: 3
                    },
                    threatType: {
                        label: t("LIBRETE.NPC.ThreatType.Label"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "left",
                        type: "ListOne",
                        sort: false,
                        value: "0",
                        options: buildOptions([
                            "LIBRETE.NPC.ThreatType.Child",
                            "LIBRETE.NPC.ThreatType.GangLeader",
                            "LIBRETE.NPC.ThreatType.Freak",
                            "LIBRETE.NPC.ThreatType.Gang",
                            "LIBRETE.NPC.ThreatType.Obstacle",
                            "LIBRETE.NPC.ThreatType.Siren",
                            "LIBRETE.NPC.ThreatType.Adult"
                        ], true)
                    },
                    traits: {
                        label: t("LIBRETE.NPC.Traits"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: true,
                        position: "left",
                        type: "LongText",
                        value: ""
                    },
                    specialRules: {
                        label: t("LIBRETE.NPC.SpecialRules"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "left",
                        type: "LongText",
                        value: ""
                    }
                },
                details: {
                    notes: {
                        label: t("LIBRETE.NPC.Notes"),
                        value: ""
                    },
                    biography: {
                        label: t("LIBRETE.NPC.Biography"),
                        value: ""
                    }
                },
                moveTypes: {
                    npc: {
                        label: t("LIBRETE.NPC.MoveTypes.npc")
                    },
                    mc: {
                        label: t("LIBRETE.NPC.MoveTypes.mc")
                    }
                },
                equipmentTypes: {
                    trinkets: {
                        label: t("LIBRETE.NPC.EquipmentTypes.trinkets")
                    }
                }
            },
            gang: {
                label: t("LIBRETE.ActorTypes.gang"),
                baseType: "npc",
                attributes: {
                    lair: {
                        label: t("LIBRETE.Gang.Lair"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: true,
                        position: "top",
                        type: "Text",
                        value: ""
                    },
                    size: {
                        label: t("LIBRETE.Gang.Size"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: true,
                        position: "top",
                        type: "Text",
                        value: ""
                    },
                    gangType: {
                        label: t("LIBRETE.Gang.GangType.Label"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "left",
                        type: "ListOne",
                        sort: false,
                        value: "0",
                        options: buildOptions([
                            "LIBRETE.Gang.GangType.DirtyBullies",
                            "LIBRETE.Gang.GangType.SickBastards",
                            "LIBRETE.Gang.GangType.Cultists",
                            "LIBRETE.Gang.GangType.IrresponsibleBrats",
                            "LIBRETE.Gang.GangType.AngryMob",
                            "LIBRETE.Gang.GangType.Family"
                        ], true)
                    },
                    weWant: {
                        label: t("LIBRETE.Gang.WeWant"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: true,
                        position: "left",
                        type: "LongText",
                        value: ""
                    },
                    likesHates: {
                        label: t("LIBRETE.Gang.LikesHates"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: true,
                        position: "left",
                        type: "LongText",
                        value: ""
                    }
                },
                details: {
                    members: {
                        label: t("LIBRETE.Gang.Members"),
                        value: ""
                    },
                    notes: {
                        label: t("LIBRETE.Gang.Notes"),
                        value: ""
                    }
                },
                moveTypes: {
                    npc: {
                        label: t("LIBRETE.Gang.MoveTypes.npc")
                    },
                    mc: {
                        label: t("LIBRETE.Gang.MoveTypes.mc")
                    }
                },
                equipmentTypes: {
                    trinkets: {
                        label: t("LIBRETE.Gang.EquipmentTypes.trinkets")
                    }
                }
            },
            cloud: {
                label: t("LIBRETE.ActorTypes.cloud"),
                baseType: "npc",
                attributes: {
                    stage: {
                        label: t("LIBRETE.Cloud.Stage.Label"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "top",
                        type: "ListOne",
                        sort: false,
                        value: "0",
                        options: buildOptions([
                            "LIBRETE.Cloud.Stage.FirstDrops",
                            "LIBRETE.Cloud.Stage.Downpour",
                            "LIBRETE.Cloud.Stage.Storm"
                        ], true)
                    },
                    firstDrops: {
                        label: t("LIBRETE.Cloud.FirstDrops"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "left",
                        type: "LongText",
                        value: ""
                    },
                    downpour: {
                        label: t("LIBRETE.Cloud.Downpour"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "left",
                        type: "LongText",
                        value: ""
                    },
                    storm: {
                        label: t("LIBRETE.Cloud.Storm"),
                        description: null,
                        customLabel: false,
                        userLabel: false,
                        playbook: null,
                        limited: false,
                        position: "left",
                        type: "LongText",
                        value: ""
                    }
                },
                details: {
                    involved: {
                        label: t("LIBRETE.Cloud.Involved"),
                        value: ""
                    },
                    notes: {
                        label: t("LIBRETE.Cloud.Notes"),
                        value: ""
                    }
                },
                moveTypes: {
                    mc: {
                        label: t("LIBRETE.Cloud.MoveTypes.mc")
                    },
                    npc: {
                        label: t("LIBRETE.Cloud.MoveTypes.npc")
                    }
                },
                equipmentTypes: {
                    trinkets: {
                        label: t("LIBRETE.Cloud.EquipmentTypes.trinkets")
                    }
                }
            }
        }
    };
}

/**
 * Tag definitions registered into game.pbta.tagConfigOverride.
 * Values are localization keys resolved by pbta's TagHandler.
 * @returns {object}
 */
export function buildTagConfig() {
    const equipmentTags = [
        {value: "LIBRETE.Tags.Wound1.Value", editable: false, description: "LIBRETE.Tags.Wound1.Description"},
        {value: "LIBRETE.Tags.Wound2.Value", editable: false, description: "LIBRETE.Tags.Wound2.Description"},
        {value: "LIBRETE.Tags.Wound3.Value", editable: false, description: "LIBRETE.Tags.Wound3.Description"},
        {value: "LIBRETE.Tags.MeleeAdv.Value", editable: false, description: "LIBRETE.Tags.MeleeAdv.Description"},
        {value: "LIBRETE.Tags.FirearmAdv.Value", editable: false, description: "LIBRETE.Tags.FirearmAdv.Description"},
        {value: "LIBRETE.Tags.Protection1.Value", editable: false, description: "LIBRETE.Tags.Protection1.Description"},
        {value: "LIBRETE.Tags.Encumbrance.Value", editable: false, description: "LIBRETE.Tags.Encumbrance.Description"},
        {value: "LIBRETE.Tags.Cursed.Value", editable: false, description: "LIBRETE.Tags.Cursed.Description"},
        {value: "LIBRETE.Tags.Area.Value", editable: false, description: "LIBRETE.Tags.Area.Description"},
        {value: "LIBRETE.Tags.Fragile.Value", editable: false, description: "LIBRETE.Tags.Fragile.Description"},
        {value: "LIBRETE.Tags.Cherished.Value", editable: false, description: "LIBRETE.Tags.Cherished.Description"}
    ];

    return {
        general: "[]",
        actor: {
            all: "[]",
            character: "[]",
            npc: "[]"
        },
        item: {
            all: "[]",
            equipment: JSON.stringify(equipmentTags)
        }
    };
}

/**
 * Configures PbtA system settings to match Libreté rules.
 */
export function applyPbtaDefaults() {
    const defaults = {
        hideRollFormula: true,
        hideForward: false,
        hideOngoing: false,
        hideHold: true,
        hideRollMode: true,
        hideUses: true,
        advForward: false
    };

    for (const [key, value] of Object.entries(defaults)) {
        if (game.settings.settings.has(`pbta.${key}`)) {
            game.settings.set("pbta", key, value);
        }
    }
    if (game.settings.settings.has("pbta.hideAdvancement")) {
        game.settings.set("pbta", "hideAdvancement", "none");
    }
}
