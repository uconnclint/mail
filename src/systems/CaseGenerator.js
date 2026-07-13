import { caseTemplates, monsters, neighborhoods } from "../data/index.js";

const ITEM_LIBRARY = [
  { id: "glowing-soup-coupon", name: "Glowing Soup Coupon", kind: "letter", tags: ["glowy", "paper", "snacky"] },
  { id: "bat-birthday-card", name: "Bat Birthday Card", kind: "letter", tags: ["batty", "paper", "flat"] },
  { id: "slime-safe-umbrella", name: "Slime-Safe Umbrella", kind: "parcel", tags: ["waterproof", "bulky", "sealed"] },
  { id: "haunted-library-notice", name: "Haunted Library Notice", kind: "letter", tags: ["paper", "flat", "urgent"] },
  { id: "pumpkin-pie-order", name: "Pumpkin Pie Order", kind: "parcel", tags: ["snacky", "sweet", "perishable"] },
  { id: "moonlight-seeds", name: "Moonlight Seeds", kind: "tube", tags: ["glowy", "tiny", "sealed"] },
  { id: "tentacle-socks", name: "Tentacle Socks", kind: "parcel", tags: ["soft", "flexible", "bulky"] },
  { id: "sneeze-proof-scroll-tube", name: "Sneeze-Proof Scroll Tube", kind: "tube", tags: ["sealed", "paper", "odd-shape"] },
  { id: "crisp-cracker-coupon", name: "Crisp Cracker Coupon", kind: "letter", tags: ["paper", "snacky", "flat"] },
  { id: "cinnamon-postcard", name: "Cinnamon Postcard", kind: "letter", tags: ["sweet", "paper", "flat"] },
  { id: "moonlit-mail-whistle", name: "Moonlit Mail Whistle", kind: "parcel", tags: ["loud", "urgent", "sealed"] },
  { id: "howl-height-map", name: "Howl Heights Map", kind: "letter", tags: ["paper", "flat", "loud"] },
  { id: "cloud-yarn-notice", name: "Cloud Yarn Notice", kind: "letter", tags: ["soft", "paper", "flat"] },
  { id: "blanket-delivery-tag", name: "Blanket Delivery Tag", kind: "letter", tags: ["soft", "paper", "fragile"] },
  { id: "lantern-tune-up-note", name: "Lantern Tune-Up Note", kind: "letter", tags: ["bright", "paper", "fragile"] },
  { id: "glitter-free-ribbon", name: "Glitter-Free Ribbon", kind: "parcel", tags: ["bright", "fragile", "sealed"] },
  { id: "mini-shovel-note", name: "Mini Shovel Note", kind: "letter", tags: ["tiny", "paper", "flat"] },
  { id: "spiderweb-bookmark", name: "Spiderweb Bookmark", kind: "letter", tags: ["tiny", "paper", "flat"] },
  { id: "candle-seed-packet", name: "Candle Seed Packet", kind: "packet", tags: ["glowy", "tiny", "sealed"] },
  { id: "light-bulb-postcard", name: "Light Bulb Postcard", kind: "letter", tags: ["bright", "paper", "fragile"] },
  { id: "echo-bell-slip", name: "Echo Bell Slip", kind: "letter", tags: ["noisy", "paper", "urgent"] },
  { id: "midnight-magazine", name: "Midnight Magazine", kind: "parcel", tags: ["batty", "paper", "flat"] },
  { id: "glitter-tape-roll", name: "Glitter Tape Roll", kind: "parcel", tags: ["shiny", "sealed", "odd-shape"] },
  { id: "rain-proof-note", name: "Rain-Proof Note", kind: "letter", tags: ["waterproof", "flat", "sealed"] },
  { id: "battery-stamp-bundle", name: "Battery Stamp Bundle", kind: "packet", tags: ["bright", "tiny", "sealed"] },
  { id: "whisper-weed-coupon", name: "Whisper-Weed Coupon", kind: "letter", tags: ["paper", "tiny", "mysterious"] },
  { id: "marshmallow-muffler", name: "Marshmallow Muffler", kind: "parcel", tags: ["soft", "bulky", "fragile"] },
  { id: "bubble-biscuit-box", name: "Bubble Biscuit Box", kind: "parcel", tags: ["snacky", "sealed", "bulky"] },
];

const CONDITION_TEXT = {
  wet: "The sidewalks are wet and paper mail needs cover.",
  foggy: "A gooey fog makes labels slippery to read.",
  night: "The moon is out and the bat lanterns are glowing.",
  windy: "Wind is tugging at every loose envelope flap.",
  harvest: "Ovens are warm and snack deliveries should stay cozy.",
  breezy: "A cheerful breeze keeps light papers dancing.",
  clear: "The route is calm and easy to follow.",
  rainy: "Raindrops are tapping on every porch rail.",
  "tide-high": "The tide is high, so hooks and high shelves help.",
  dim: "The lane is dim, so glow-safe spots matter more.",
  stormwatch: "Storm clouds are nearby, so fragile items need extra care.",
  misty: "Soft mist is curling around the mailboxes.",
  still: "It is a still day, perfect for tiny careful deliveries.",
};

const LOCATION_LIBRARY = {
  "goo-gulch": [
    { id: "covered-slot", name: "Covered Slot", subtitle: "Best for dry paper mail", accepts: ["paper", "flat"], specialFor: ["wet", "foggy"] },
    { id: "bubble-bin", name: "Bubble Bin", subtitle: "Holds squishy sealed parcels", accepts: ["sealed", "waterproof", "bulky"], specialFor: [] },
    { id: "snack-chiller", name: "Snack Chiller", subtitle: "Keeps slippery snacks tidy", accepts: ["snacky", "perishable", "sweet"], specialFor: [] },
  ],
  "fang-street": [
    { id: "rush-rack", name: "Rush Rack", subtitle: "For urgent night post", accepts: ["urgent", "noisy", "batty"], specialFor: ["night", "windy"] },
    { id: "covered-slot", name: "Covered Slot", subtitle: "Stops fancy paper from flying", accepts: ["paper", "flat"], specialFor: ["windy"] },
  ],
  "pumpkin-plaza": [
    { id: "cold-cubby", name: "Cold Cubby", subtitle: "Keeps pie and treats fresh", accepts: ["perishable", "sweet", "snacky"], specialFor: ["harvest", "breezy"] },
    { id: "covered-slot", name: "Covered Slot", subtitle: "Awned shelf for recipe notes", accepts: ["paper", "flat"], specialFor: ["breezy"] },
  ],
  "howl-heights": [
    { id: "rush-rack", name: "Rush Rack", subtitle: "Best for speedy rooftop mail", accepts: ["urgent", "loud", "noisy"], specialFor: ["windy", "clear"] },
    { id: "parcel-perch", name: "Parcel Perch", subtitle: "Wide shelf for bulky bundles", accepts: ["bulky", "odd-shape", "soft"], specialFor: [] },
  ],
  "tentacle-terrace": [
    { id: "hook-hanger", name: "Hook Hanger", subtitle: "Perfect for odd shapes", accepts: ["odd-shape", "flexible", "waterproof"], specialFor: ["tide-high", "rainy"] },
    { id: "covered-slot", name: "Covered Slot", subtitle: "Dry nook under the spiral awning", accepts: ["paper", "flat"], specialFor: ["rainy"] },
    { id: "shell-cubby", name: "Shell Cubby", subtitle: "Cozy shelf for sturdy parcels", accepts: ["sealed", "bulky", "shiny"], specialFor: [] },
  ],
  "lantern-lane": [
    { id: "glow-locker", name: "Glow Locker", subtitle: "Safe spot for bright fragile mail", accepts: ["bright", "glowy", "fragile"], specialFor: ["dim", "stormwatch"] },
    { id: "covered-slot", name: "Covered Slot", subtitle: "Storm-safe shelf for paper notes", accepts: ["paper", "flat"], specialFor: ["stormwatch"] },
  ],
  "cobweb-court": [
    { id: "quiet-cubby", name: "Quiet Cubby", subtitle: "Tiny shelf for calm little parcels", accepts: ["tiny", "soft", "fragile"], specialFor: ["still", "misty"] },
    { id: "parcel-perch", name: "Parcel Perch", subtitle: "Neat shelf for odd bundles", accepts: ["odd-shape", "sealed", "bulky"], specialFor: [] },
  ],
};

const FAMILY_UNLOCKS = [
  "direct_match",
  "elimination",
  "contradiction",
  "cause_effect",
  "sequence",
  "multi_clue",
];

function mulberry32(seed) {
  let value = seed;
  return function random() {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let result = Math.imul(value ^ (value >>> 15), 1 | value);
    result ^= result + Math.imul(result ^ (result >>> 7), 61 | result);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(input) {
  let hash = 1779033703 ^ input.length;

  for (let index = 0; index < input.length; index += 1) {
    hash = Math.imul(hash ^ input.charCodeAt(index), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }

  return (hash >>> 0) + 1;
}

function pickOne(items, rng) {
  return items[Math.floor(rng() * items.length)];
}

function pickMany(items, count, rng) {
  const pool = items.slice();
  const picked = [];

  while (pool.length && picked.length < count) {
    const index = Math.floor(rng() * pool.length);
    picked.push(pool.splice(index, 1)[0]);
  }

  return picked;
}

function humanizeCondition(condition) {
  return CONDITION_TEXT[condition] || "The route has one odd little twist today.";
}

export class CaseGenerator {
  generateShift(saveData) {
    const unlockedNeighborhoods = neighborhoods
      .filter((neighborhood) => saveData.progress.unlockedNeighborhoodIds.includes(neighborhood.id))
      .sort((left, right) => left.unlockOrder - right.unlockOrder);
    const shiftNumber = (saveData.stats?.shiftsStarted || 0) + 1;
    const seedString = `${new Date().toISOString().slice(0, 10)}-${shiftNumber}-${Date.now()}`;
    const rng = mulberry32(hashString(seedString));
    const rounds = [];

    for (let roundIndex = 0; roundIndex < 3; roundIndex += 1) {
      rounds.push(this.generateRound({
        roundIndex,
        unlockedNeighborhoods,
        progressDepth: unlockedNeighborhoods.length,
        rng,
      }));
    }

    return {
      id: `shift-${seedString}`,
      seed: seedString,
      title: "Daily Shift",
      rounds,
      totalDeliveries: rounds.reduce((total, round) => total + round.deliveries.length, 0),
    };
  }

  generateRound({ roundIndex, unlockedNeighborhoods, progressDepth, rng }) {
    const neighborhood = this.pickNeighborhood(unlockedNeighborhoods, roundIndex, rng);
    const boardTargets = this.buildBoardTargets(neighborhood, rng);
    const condition = pickOne(
      Array.from(new Set(["clear", ...neighborhood.weatherRules])),
      rng,
    );
    const deliveriesTarget = Math.min(5, 3 + (roundIndex > 0 ? 1 : 0) + (progressDepth > 4 && roundIndex === 2 ? 1 : 0));
    const plannedFamilies = this.planFamilies({
      deliveriesTarget,
      progressDepth,
      roundIndex,
      neighborhood,
      rng,
    });
    const deliveries = [];
    const usedItemIds = new Set();

    plannedFamilies.forEach(({ template, familyId }) => {
      const context = {
        neighborhood,
        boardTargets,
        condition,
        roundIndex,
        rng,
        template,
        usedItemIds,
      };

      if (familyId === "sequence") {
        deliveries.push(...this.createSequencePair(context));
      } else if (familyId === "cause_effect") {
        deliveries.push(this.createCauseEffectDelivery(context));
      } else if (familyId === "contradiction") {
        deliveries.push(this.createContradictionDelivery(context));
      } else if (familyId === "multi_clue") {
        deliveries.push(this.createMultiClueDelivery(context));
      } else if (familyId === "elimination") {
        deliveries.push(this.createEliminationDelivery(context));
      } else {
        deliveries.push(this.createDirectDelivery(context));
      }
    });

    deliveries.forEach((delivery, index) => {
      delivery.orderIndex = index;
    });

    return {
      id: `round-${roundIndex + 1}-${neighborhood.id}`,
      roundNumber: roundIndex + 1,
      neighborhoodId: neighborhood.id,
      neighborhoodName: neighborhood.name,
      themeText: neighborhood.tone,
      condition,
      conditionText: humanizeCondition(condition),
      boardTargets,
      deliveries,
    };
  }

  pickNeighborhood(unlockedNeighborhoods, roundIndex, rng) {
    if (unlockedNeighborhoods.length === 1) {
      return unlockedNeighborhoods[0];
    }

    const weighted = unlockedNeighborhoods.flatMap((neighborhood, index) =>
      Array.from({ length: index + 1 }, () => neighborhood),
    );

    if (roundIndex === 0) {
      return unlockedNeighborhoods[unlockedNeighborhoods.length - 1];
    }

    return pickOne(weighted, rng);
  }

  buildBoardTargets(neighborhood, rng) {
    const residents = monsters.filter((monster) => monster.neighborhoodId === neighborhood.id);
    const residentCount = Math.min(2, Math.max(1, residents.length));
    const chosenResidents = pickMany(residents, residentCount, rng).map((monster) => ({
      id: `monster:${monster.id}`,
      kind: "monster",
      name: monster.name,
      shortName: monster.name.split(" ")[0],
      subtitle: "Front Mailbox",
      accepts: [...monster.deliveryPrefers, ...neighborhood.signatureClues],
      rejects: [...monster.deliveryDislikes],
      signatureItems: [...monster.signatureItems],
      portraitHint: monster.portraitHint,
      monsterId: monster.id,
      neighborhoodId: neighborhood.id,
    }));

    const locationTargets = (LOCATION_LIBRARY[neighborhood.id] || LOCATION_LIBRARY["goo-gulch"]).map((location) => ({
      id: `location:${neighborhood.id}:${location.id}`,
      kind: "location",
      name: location.name,
      shortName: location.name,
      subtitle: location.subtitle,
      accepts: [...location.accepts],
      rejects: [],
      specialFor: [...location.specialFor],
      neighborhoodId: neighborhood.id,
      locationId: location.id,
    }));

    const desiredLocationCount = Math.max(2, 4 - chosenResidents.length);
    const chosenLocations = pickMany(locationTargets, desiredLocationCount, rng);
    return [...chosenResidents, ...chosenLocations];
  }

  planFamilies({ deliveriesTarget, progressDepth, roundIndex, neighborhood, rng }) {
    const allowedFamilies = FAMILY_UNLOCKS.slice(0, Math.min(progressDepth + 1, FAMILY_UNLOCKS.length));
    const templatesByFamily = new Map();

    allowedFamilies.forEach((familyId) => {
      const matchingTemplates = caseTemplates.filter(
        (template) => template.familyId === familyId || template.archetype === familyId,
      );
      templatesByFamily.set(familyId, matchingTemplates);
    });

    const plans = [];
    let remaining = deliveriesTarget;

    if (progressDepth >= 4 && roundIndex >= 1 && remaining >= 2) {
      plans.push({
        familyId: "sequence",
        template: pickOne(templatesByFamily.get("sequence"), rng),
      });
      remaining -= 2;
    }

    if (progressDepth >= 3 && neighborhood.unlockOrder >= 3 && remaining >= 1) {
      plans.push({
        familyId: "cause_effect",
        template: pickOne(templatesByFamily.get("cause_effect"), rng),
      });
      remaining -= 1;
    }

    const weightedFamilies = allowedFamilies.flatMap((familyId) => {
      const weight = familyId === "direct_match" ? 3 : familyId === "elimination" ? 3 : 2;
      return Array.from({ length: weight }, () => familyId);
    });

    while (remaining > 0) {
      const familyId = pickOne(weightedFamilies, rng);

      if (familyId === "sequence" && remaining < 2) {
        continue;
      }

      plans.push({
        familyId,
        template: pickOne(templatesByFamily.get(familyId), rng),
      });
      remaining -= familyId === "sequence" ? 2 : 1;
    }

    return plans;
  }

  pickTarget(boardTargets, options, rng) {
    const filtered = boardTargets.filter((target) => {
      if (options.kind && target.kind !== options.kind) {
        return false;
      }

      if (options.excludeId && target.id === options.excludeId) {
        return false;
      }

      return true;
    });

    return pickOne(filtered.length ? filtered : boardTargets, rng);
  }

  pickItemMatching(preferredTags, usedItemIds, rng) {
    const matchingItems = ITEM_LIBRARY.filter(
      (item) =>
        !usedItemIds.has(item.id)
        && item.tags.some((tag) => preferredTags.includes(tag)),
    );
    const pool = matchingItems.length
      ? matchingItems
      : ITEM_LIBRARY.filter((item) => !usedItemIds.has(item.id));
    const item = pickOne(pool, rng);
    usedItemIds.add(item.id);
    return item;
  }

  makeDeliveryBase(context, template, archetype, item, correctTarget) {
    return {
      id: `${context.neighborhood.id}-${template.id}-${Math.round(context.rng() * 1000000)}`,
      templateId: template.id,
      archetype,
      difficulty: template.difficulty,
      neighborhoodId: context.neighborhood.id,
      neighborhoodName: context.neighborhood.name,
      correctDestinationId: correctTarget.id,
      item,
      kind: item.kind,
      delivered: false,
      attempts: 0,
      hintUsed: false,
      explanation: "",
      hint: "",
      label: "",
      clues: [],
    };
  }

  createDirectDelivery(context) {
    const { boardTargets, template, rng, usedItemIds } = context;
    const target = this.pickTarget(boardTargets, {}, rng);
    const item = this.pickItemMatching(target.accepts || ["paper"], usedItemIds, rng);
    const delivery = this.makeDeliveryBase(context, template, "direct_match", item, target);

    delivery.label = target.kind === "monster"
      ? `Label: To ${target.name}`
      : `Route Tag: ${target.name}`;
    delivery.clues = [
      target.kind === "monster"
        ? `${item.name} is marked for ${target.shortName}'s front mailbox.`
        : `${item.name} belongs in the ${target.name}.`,
    ];
    delivery.explanation = `The clearest label pointed straight to ${target.name}.`;
    delivery.hint = "Look for the most direct label or route tag.";
    return delivery;
  }

  createEliminationDelivery(context) {
    const { boardTargets, template, rng, usedItemIds } = context;
    const target = this.pickTarget(boardTargets, { kind: pickOne(["monster", "location"], rng) }, rng);
    const distractor = this.pickTarget(boardTargets, { excludeId: target.id }, rng);
    const preferredTags = target.accepts || ["paper"];
    const item = this.pickItemMatching(preferredTags, usedItemIds, rng);
    const delivery = this.makeDeliveryBase(context, template, "elimination", item, target);
    const positiveTag = pickOne(preferredTags, rng);

    delivery.label = `Routing Slip: double-check me`;
    delivery.clues = [
      `Not for ${distractor.name}. ${this.describeWhyWrong(distractor, item)}.`,
      `${target.name} is the only stop here that fits ${positiveTag} mail today.`,
    ];
    delivery.explanation = `You crossed off ${distractor.name} and used the second clue to land on ${target.name}.`;
    delivery.hint = "Cross out one wrong stop first. The leftover clue finishes the job.";
    return delivery;
  }

  createContradictionDelivery(context) {
    const { boardTargets, template, rng, usedItemIds } = context;
    const correctTarget = this.pickTarget(boardTargets, { kind: "monster" }, rng);
    const falseTarget = this.pickTarget(boardTargets, { excludeId: correctTarget.id }, rng);
    const item = this.pickItemMatching(correctTarget.accepts || ["paper"], usedItemIds, rng);
    const signatureItem = pickOne(correctTarget.signatureItems || [item.name], rng);
    const delivery = this.makeDeliveryBase(context, template, "contradiction", item, correctTarget);

    delivery.label = `Smudged Label: maybe ${falseTarget.name}?`;
    delivery.clues = [
      `The wax seal matches ${correctTarget.shortName}'s mail stamp.`,
      `The note inside mentions ${signatureItem}.`,
      "A sticky drip on the label makes the written name hard to trust.",
    ];
    delivery.explanation = `The label was messy, but the seal and item note were stronger evidence for ${correctTarget.name}.`;
    delivery.hint = "Trust the strongest clue, not the sloppiest label.";
    return delivery;
  }

  createCauseEffectDelivery(context) {
    const { boardTargets, template, rng, usedItemIds, condition } = context;
    const monsterTarget = this.pickTarget(boardTargets, { kind: "monster" }, rng);
    const weatherLocation = boardTargets.find(
      (target) =>
        target.kind === "location"
        && target.specialFor
        && target.specialFor.includes(condition),
    ) || this.pickTarget(boardTargets, { kind: "location" }, rng);
    const item = this.pickItemMatching(
      [...weatherLocation.accepts, "paper", "fragile", "perishable"],
      usedItemIds,
      rng,
    );
    const delivery = this.makeDeliveryBase(context, template, "cause_effect", item, weatherLocation);

    delivery.label = `Usual stop: ${monsterTarget.name}`;
    delivery.clues = [
      `${item.name} is usually for ${monsterTarget.shortName}.`,
      `${humanizeCondition(condition)} ${weatherLocation.name} is the safer stop right now.`,
    ];
    delivery.explanation = `The town condition changed the route, so ${weatherLocation.name} was safer than a regular mailbox.`;
    delivery.hint = "Ask what changes because of the weather or town condition.";
    return delivery;
  }

  createMultiClueDelivery(context) {
    const { boardTargets, template, rng, usedItemIds } = context;
    const target = this.pickTarget(boardTargets, {}, rng);
    const wrongMonster = this.pickTarget(boardTargets, { kind: "monster", excludeId: target.id }, rng);
    const wrongLocation = this.pickTarget(boardTargets, { kind: "location", excludeId: target.id }, rng);
    const clueTag = pickOne(target.accepts || ["paper"], rng);
    const item = this.pickItemMatching(target.accepts || ["paper"], usedItemIds, rng);
    const delivery = this.makeDeliveryBase(context, template, "multi_clue", item, target);

    delivery.label = "Two tiny clues. One correct stop.";
    delivery.clues = [
      `Not for ${wrongMonster.name}.`,
      `This delivery needs a stop that handles ${clueTag} mail.`,
      `${wrongLocation.name} only works for a different kind of package.`,
    ];
    delivery.explanation = `No single clue solved it alone. Together they pointed to ${target.name}.`;
    delivery.hint = "Use every clue together before you decide.";
    return delivery;
  }

  createSequencePair(context) {
    const { boardTargets, template, rng, usedItemIds } = context;
    const firstTarget = this.pickTarget(boardTargets, {}, rng);
    const secondTarget = this.pickTarget(boardTargets, { excludeId: firstTarget.id }, rng);
    const firstItem = this.pickItemMatching(firstTarget.accepts || ["paper"], usedItemIds, rng);
    const secondItem = this.pickItemMatching(secondTarget.accepts || ["paper"], usedItemIds, rng);
    const firstDelivery = this.makeDeliveryBase(context, template, "sequence", firstItem, firstTarget);
    const secondDelivery = this.makeDeliveryBase(context, template, "sequence", secondItem, secondTarget);

    firstDelivery.label = "Step 1 clue";
    firstDelivery.clues = [
      `${firstItem.name} goes before the next route card.`,
      `${firstTarget.name} is ready for it now.`,
    ];
    firstDelivery.explanation = `${firstItem.name} had to move first, just like the clue card said.`;
    firstDelivery.hint = "Find the card that says it goes first.";

    secondDelivery.label = "Step 2 clue";
    secondDelivery.clues = [
      `${secondItem.name} goes after ${firstItem.name}.`,
      `When the first stop is done, this one belongs at ${secondTarget.name}.`,
    ];
    secondDelivery.explanation = `This delivery only worked after ${firstItem.name} went out first.`;
    secondDelivery.hint = "Look for the card that says after.";
    secondDelivery.prerequisiteDeliveryId = firstDelivery.id;
    secondDelivery.prerequisiteText = `Deliver ${firstItem.name} first.`;

    return [firstDelivery, secondDelivery];
  }

  describeWhyWrong(target, item) {
    if (target.kind === "monster") {
      const dislike = target.rejects?.[0];
      return dislike
        ? `${target.shortName} does not like ${dislike} deliveries, and ${item.name} is the wrong fit`
        : `${target.shortName}'s clues do not match ${item.name}`;
    }

    return `${target.name} is better for ${target.accepts?.[0] || "other"} items`;
  }
}
