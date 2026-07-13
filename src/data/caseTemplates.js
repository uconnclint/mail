const archetypeBlueprints = [
  {
    archetype: "direct_match",
    title: "Straight-to-the-Door",
    deliveryCount: 1,
    clueCount: 1,
    difficulty: 1,
    logicFocus: ["label_match"],
    destinationKinds: ["monster", "mailbox"],
    clueTags: ["clear_label", "friendly_hint"],
    twistTags: [],
    requiresState: [],
    tone: "A clean, easy case with one obvious answer.",
  },
  {
    archetype: "elimination",
    title: "Narrow the Nest",
    deliveryCount: 1,
    clueCount: 2,
    difficulty: 1,
    logicFocus: ["elimination"],
    destinationKinds: ["monster", "neighborhood"],
    clueTags: ["one_rule_out", "name_similarity"],
    twistTags: ["similar_names"],
    requiresState: [],
    tone: "One clue helps, one clue crosses off the wrong choice.",
  },
  {
    archetype: "sequence",
    title: "First Things First",
    deliveryCount: 2,
    clueCount: 2,
    difficulty: 2,
    logicFocus: ["sequencing"],
    destinationKinds: ["mailbox", "neighborhood"],
    clueTags: ["before_after", "priority"],
    twistTags: ["two_step_order"],
    requiresState: ["previous_delivery"],
    tone: "The player must decide which delivery should happen first.",
  },
  {
    archetype: "cause_effect",
    title: "Weather or Not",
    deliveryCount: 2,
    clueCount: 2,
    difficulty: 2,
    logicFocus: ["cause_effect"],
    destinationKinds: ["monster", "neighborhood"],
    clueTags: ["weather", "town_condition"],
    twistTags: ["wet_day", "windy_day"],
    requiresState: ["town_weather"],
    tone: "A town condition changes the correct choice.",
  },
  {
    archetype: "contradiction",
    title: "Trust the Stronger Clue",
    deliveryCount: 1,
    clueCount: 3,
    difficulty: 3,
    logicFocus: ["evidence_quality"],
    destinationKinds: ["monster", "neighborhood"],
    clueTags: ["conflict", "better_evidence"],
    twistTags: ["label_conflict"],
    requiresState: [],
    tone: "The label and one clue disagree, so the player must trust the best evidence.",
  },
  {
    archetype: "multi_clue",
    title: "Two-Clue Lock",
    deliveryCount: 2,
    clueCount: 3,
    difficulty: 3,
    logicFocus: ["inference", "combination"],
    destinationKinds: ["monster", "mailbox", "neighborhood"],
    clueTags: ["combine_clues", "rule_out", "special_slot"],
    twistTags: ["special_delivery"],
    requiresState: ["clue_combo"],
    tone: "Two small clues combine into one very satisfying answer.",
  },
];

function buildVariations(blueprint, variationCount = 5) {
  return Array.from({ length: variationCount }, (_, index) => {
    const variantNumber = index + 1;
    return Object.freeze({
      id: `${blueprint.archetype}-${String(variantNumber).padStart(2, "0")}`,
      familyId: blueprint.archetype,
      title: `${blueprint.title} ${variantNumber}`,
      archetype: blueprint.archetype,
      difficulty: blueprint.difficulty + (variantNumber > 3 ? 1 : 0),
      deliveryCount: blueprint.deliveryCount + (variantNumber === 5 ? 1 : 0),
      clueCount: blueprint.clueCount + (variantNumber === 4 ? 1 : 0),
      logicFocus: Object.freeze([...blueprint.logicFocus]),
      destinationKinds: Object.freeze([...blueprint.destinationKinds]),
      clueTags: Object.freeze([...blueprint.clueTags, `variant_${variantNumber}`]),
      twistTags: Object.freeze([
        ...blueprint.twistTags,
        variantNumber % 2 === 0 ? "gentle_twist" : "standard_twist",
      ]),
      requiresState: Object.freeze([...blueprint.requiresState]),
      tone: blueprint.tone,
      pacing: variantNumber <= 2 ? "short" : "medium",
      recommendedNeighborhoodUnlock: Math.min(7, Math.max(1, blueprint.difficulty + variantNumber - 1)),
    });
  });
}

const caseTemplates = Object.freeze(
  archetypeBlueprints.flatMap((blueprint) => buildVariations(blueprint)),
);

const caseTemplateById = Object.freeze(
  Object.fromEntries(caseTemplates.map((template) => [template.id, template])),
);

export { archetypeBlueprints, caseTemplates, caseTemplateById };
