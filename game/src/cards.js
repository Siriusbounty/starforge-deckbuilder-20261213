// Card library for STARFORGE: every card the star-smith can forge into the deck.
// Effects are data; combat.js interprets them (damage, block, burn, draw...).
export const CARD_LIBRARY = [
  { id: "hammer", name: "Star Hammer", cost: 1, type: "ATTACK", rarity: "common", icon: "🔨", hue: "#f59e0b",
    text: "Deal 9 damage.", damage: 9 },
  { id: "guard", name: "Anvil Guard", cost: 1, type: "SKILL", rarity: "common", icon: "🛡️", hue: "#38bdf8",
    text: "Gain 9 Block.", block: 9 },
  { id: "ember", name: "Ember Brand", cost: 1, type: "ATTACK", rarity: "common", icon: "🔥", hue: "#ef4444",
    text: "Deal 5 damage. Apply 3 Burn.", damage: 5, burn: 3 },
  { id: "quench", name: "Quench Step", cost: 0, type: "SKILL", rarity: "common", icon: "💧", hue: "#22d3ee",
    text: "Gain 4 Block. Draw 1 card.", block: 4, draw: 1 },
  { id: "spark", name: "Spark Flurry", cost: 1, type: "ATTACK", rarity: "common", icon: "✨", hue: "#facc15",
    text: "Deal 4 damage twice.", damage: 4, hits: 2 },
  { id: "cinderwall", name: "Cinder Wall", cost: 2, type: "SKILL", rarity: "uncommon", icon: "🧱", hue: "#fb923c",
    text: "Gain 16 Block. Apply 2 Burn.", block: 16, burn: 2 },
  { id: "meteor", name: "Meteor Swing", cost: 2, type: "ATTACK", rarity: "uncommon", icon: "☄️", hue: "#a78bfa",
    text: "Deal 18 damage. Apply 1 Vulnerable.", damage: 18, vulnerable: 1 },
  { id: "bellows", name: "Bellows Breath", cost: 1, type: "SKILL", rarity: "uncommon", icon: "🌬️", hue: "#7dd3fc",
    text: "Gain 1 Energy. Draw 2 cards.", energy: 1, draw: 2 },
  { id: "brandweak", name: "Dulling Brand", cost: 1, type: "SKILL", rarity: "uncommon", icon: "🌫️", hue: "#94a3b8",
    text: "Apply 2 Weak. Gain 6 Block.", weak: 2, block: 6 },
  { id: "forgeheart", name: "Forge Heart", cost: 2, type: "POWER", rarity: "uncommon", icon: "❤️‍🔥", hue: "#f43f5e",
    text: "POWER: +2 Strength for this fight.", strength: 2 },
  { id: "stoke", name: "Stoke the Core", cost: 0, type: "SKILL", rarity: "uncommon", icon: "⚡", hue: "#fde047",
    text: "Gain 2 Energy. Exhaust.", energy: 2, exhaust: true },
  { id: "comet", name: "Comet Crash", cost: 3, type: "ATTACK", rarity: "rare", icon: "🌠", hue: "#818cf8",
    text: "Deal 30 damage. Apply 4 Burn.", damage: 30, burn: 4 },
  { id: "aegis", name: "Constellation Aegis", cost: 2, type: "SKILL", rarity: "rare", icon: "🌌", hue: "#6366f1",
    text: "Gain 22 Block. Draw 1 card.", block: 22, draw: 1 },
  { id: "supernova", name: "Mini Supernova", cost: 2, type: "ATTACK", rarity: "rare", icon: "💥", hue: "#fb7185",
    text: "Deal 12 damage. Burn stacks deal double this turn.", damage: 12, flare: true },
  { id: "anneal", name: "Anneal", cost: 1, type: "SKILL", rarity: "common", icon: "🩹", hue: "#4ade80",
    text: "Heal 6 HP. Exhaust.", heal: 6, exhaust: true },
  { id: "shatter", name: "Shatterpoint", cost: 1, type: "ATTACK", rarity: "uncommon", icon: "🎯", hue: "#e879f9",
    text: "Deal 7 damage. If enemy is Vulnerable, deal 7 more.", damage: 7, bonusVulnerable: 7 },
  { id: "orbit", name: "Orbiting Shards", cost: 1, type: "POWER", rarity: "rare", icon: "🪐", hue: "#2dd4bf",
    text: "POWER: Gain 5 Block at the start of each turn.", blockPerTurn: 5 },
  { id: "kindle", name: "Kindle", cost: 0, type: "SKILL", rarity: "common", icon: "🕯️", hue: "#fdba74",
    text: "Apply 2 Burn. Draw 1 card.", burn: 2, draw: 1 },
];

export const STARTER_DECK = ["hammer", "hammer", "hammer", "hammer", "guard", "guard", "guard",
  "ember", "ember", "quench", "spark", "kindle"];

export const RELIC_LIBRARY = [
  { id: "anvil-heart", name: "Anvil Heart", icon: "✦", text: "Start each fight with 6 Block." },
  { id: "ember-charm", name: "Ember Charm", icon: "🔥", text: "Enemies start each fight with 2 Burn." },
  { id: "star-compass", name: "Star Compass", icon: "🧭", text: "Draw 6 cards on turn 1." },
  { id: "gilded-tongs", name: "Gilded Tongs", icon: "🪙", text: "Gain 25% more gold." },
  { id: "phoenix-nail", name: "Phoenix Nail", icon: "🪶", text: "Heal 8 HP after each fight." },
];

let nextInstanceId = 1;
export function makeCardInstance(cardId) {
  const base = CARD_LIBRARY.find((c) => c.id === cardId);
  return { ...base, uid: nextInstanceId++ };
}

export function shuffleDeck(cards, rng) {
  const deck = [...cards];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function rollRewardCards(rng, count = 3) {
  const pool = CARD_LIBRARY.filter((c) => !STARTER_DECK.includes(c.id) || c.rarity !== "common");
  const picks = [];
  const used = new Set();
  while (picks.length < count) {
    const roll = rng();
    const wanted = roll < 0.14 ? "rare" : roll < 0.52 ? "uncommon" : "common";
    const options = pool.filter((c) => c.rarity === wanted && !used.has(c.id));
    const pick = options[Math.floor(rng() * options.length)] || pool[Math.floor(rng() * pool.length)];
    used.add(pick.id);
    picks.push(makeCardInstance(pick.id));
  }
  return picks;
}
