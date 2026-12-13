// STARFORGE — Deck of the Fallen Constellation.
// A roguelike deckbuilder: forge a deck room by room, read each enemy's
// intent, spend 3 energy a turn, and climb the star-map to the Supernova Warden.
import { CARD_LIBRARY, STARTER_DECK, RELIC_LIBRARY, makeCardInstance, shuffleDeck, rollRewardCards } from "./cards.js";
import { NORMAL_FOES, createEnemy, enemyIntent, advanceEnemyIntent } from "./enemies.js";
import { ROOM_TYPES, generateRunMap, reachableNodes, mapNodeById } from "./run-map.js";
import { heroArtSvg, enemyArtSvg } from "./art.js";
import { setMuted, isMuted, playCardSound, playHitSound, playBlockSound, playBurnSound,
  playHurtSound, playWinSound, playLoseSound, playCoinSound } from "./audio.js";

const $ = (id) => document.getElementById(id);
const shotMode = new URLSearchParams(location.search).get("shot");

// Deterministic RNG for screenshot scenes; live runs use a fresh random seed.
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const game = {
  rng: Math.random, seed: 0, screen: "combat", turn: 1,
  hero: { hp: 80, maxHp: 80, block: 0, strength: 0, blockPerTurn: 0 },
  enemy: null, energy: 3, maxEnergy: 3,
  deck: [], drawPile: [], hand: [], discardPile: [], exhaustPile: [],
  gold: 99, potions: 1, relics: [], map: [], currentNodeId: null,
  rewardChoices: [], pendingGold: 0, flareActive: false, log: [],
};
window.__game = game;

function hasRelic(id) { return game.relics.some((r) => r.id === id); }
function logLine(text) { game.log = [text, ...game.log].slice(0, 3); }

export function startRun(seed) {
  game.seed = seed ?? Math.floor(Math.random() * 1e9);
  game.rng = shotMode ? mulberry32(20261213) : mulberry32(game.seed);
  game.hero = { hp: 80, maxHp: 80, block: 0, strength: 0, blockPerTurn: 0 };
  game.deck = STARTER_DECK.map(makeCardInstance);
  game.gold = 99; game.potions = 1;
  game.relics = [RELIC_LIBRARY[0]];
  game.map = generateRunMap(game.rng);
  game.currentNodeId = null;
  enterRoom(reachableNodes(game.map, null)[0].id);
}

export function enterRoom(nodeId) {
  const node = mapNodeById(game.map, nodeId);
  game.currentNodeId = nodeId;
  if (node.type === "combat") startCombat(NORMAL_FOES[Math.floor(game.rng() * NORMAL_FOES.length)], node.floor);
  else if (node.type === "elite") startCombat("sentinel", node.floor);
  else if (node.type === "boss") startCombat("warden", node.floor);
  else if (node.type === "rest") showRestScreen();
  else if (node.type === "shop") showShopScreen();
  renderAll();
}

export function startCombat(enemyKind, floor = 0) {
  game.screen = "combat";
  game.enemy = createEnemy(enemyKind, Math.max(0, floor - 1));
  game.turn = 1;
  game.hero.block = hasRelic("anvil-heart") ? 6 : 0;
  game.hero.strength = 0; game.hero.blockPerTurn = 0;
  if (hasRelic("ember-charm")) game.enemy.burn += 2;
  game.drawPile = shuffleDeck(game.deck, game.rng);
  game.hand = []; game.discardPile = []; game.exhaustPile = [];
  game.energy = game.maxEnergy;
  drawHand(hasRelic("star-compass") ? 6 : 5);
  logLine(`${game.enemy.name} blocks the forge-road! Intent: ${enemyIntent(game.enemy).label}.`);
  hideOverlay();
}

export function drawHand(count) {
  for (let i = 0; i < count; i++) drawOneCard();
}

function drawOneCard() {
  if (game.drawPile.length === 0) {
    if (game.discardPile.length === 0) return;
    game.drawPile = shuffleDeck(game.discardPile, game.rng);
    game.discardPile = [];
    logLine("Discard reshuffled into the deck.");
  }
  game.hand.push(game.drawPile.pop());
}

function damageEnemy(amount, label) {
  const enemy = game.enemy;
  let dealt = amount;
  if (enemy.vulnerable > 0) dealt = Math.floor(dealt * 1.5);
  const blocked = Math.min(enemy.block, dealt);
  enemy.block -= blocked;
  enemy.hp -= dealt - blocked;
  spawnFloater(`-${dealt}`, "#ffd76a", true);
  logLine(`${label}: ${dealt} damage${blocked ? ` (${blocked} blocked)` : ""}.`);
  playHitSound();
  shakeEnemy();
}

function damageHero(amount, label) {
  const blocked = Math.min(game.hero.block, amount);
  game.hero.block -= blocked;
  game.hero.hp -= amount - blocked;
  spawnFloater(`-${amount}`, "#ff8f9d", false);
  logLine(`${label}: ${amount} damage${blocked ? ` (${blocked} blocked)` : ""} to Kael.`);
  playHurtSound();
  $("hero-side").classList.remove("shake"); void $("hero-side").offsetWidth;
  $("hero-side").classList.add("shake");
}

export function applyBurn(enemy) {
  if (enemy.burn <= 0) return;
  const tick = enemy.burn * (game.flareActive ? 2 : 1);
  enemy.hp -= tick;
  spawnFloater(`🔥-${tick}`, "#fb923c", true);
  logLine(`Burn sears ${enemy.name} for ${tick}.`);
  enemy.burn = Math.max(0, enemy.burn - 1);
  playBurnSound();
}

export function playCard(handIndex) {
  if (game.screen !== "combat" || !game.enemy || game.enemy.hp <= 0) return false;
  const card = game.hand[handIndex];
  if (!card || card.cost > game.energy) return false;
  game.energy -= card.cost;
  game.hand.splice(handIndex, 1);
  const enemy = game.enemy;
  if (card.damage) {
    const hits = card.hits || 1;
    for (let h = 0; h < hits; h++) {
      let dmg = card.damage + game.hero.strength;
      if (card.bonusVulnerable && enemy.vulnerable > 0) dmg += card.bonusVulnerable;
      damageEnemy(dmg, card.name);
    }
  }
  if (card.block) { game.hero.block += card.block; spawnFloater(`🛡+${card.block}`, "#9be7ff", false); playBlockSound(); }
  if (card.burn) { enemy.burn += card.burn; logLine(`${card.name}: +${card.burn} Burn (now ${enemy.burn}).`); }
  if (card.vulnerable) enemy.vulnerable += card.vulnerable;
  if (card.weak) enemy.weak += card.weak;
  if (card.strength) game.hero.strength += card.strength;
  if (card.blockPerTurn) game.hero.blockPerTurn += card.blockPerTurn;
  if (card.energy) game.energy += card.energy;
  if (card.heal) game.hero.hp = Math.min(game.hero.maxHp, game.hero.hp + card.heal);
  if (card.flare) { game.flareActive = true; logLine("Mini Supernova: Burn flares double this turn!"); }
  if (card.draw) drawHand(card.draw);
  (card.exhaust ? game.exhaustPile : game.discardPile).push(card);
  playCardSound();
  if (enemy.hp <= 0) winCombat();
  renderAll();
  return true;
}

export function endTurn() {
  if (game.screen !== "combat" || !game.enemy) return;
  const enemy = game.enemy;
  game.discardPile.push(...game.hand);
  game.hand = [];
  applyBurn(enemy);
  game.flareActive = false;
  if (enemy.hp <= 0) { winCombat(); renderAll(); return; }
  const intent = enemyIntent(enemy);
  enemy.block = 0;
  if (intent.kind === "attack") {
    const hits = intent.hits || 1;
    for (let h = 0; h < hits; h++) {
      let dmg = intent.amount + enemy.strength;
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      damageHero(dmg, enemy.name);
    }
  } else if (intent.kind === "defend") {
    enemy.block += intent.amount;
    logLine(`${enemy.name} braces: +${intent.amount} Block.`);
    playBlockSound();
  } else if (intent.kind === "charge") {
    enemy.strength += intent.amount;
    logLine(`${enemy.name} charges: +${intent.amount} Strength!`);
  }
  advanceEnemyIntent(enemy);
  if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
  if (enemy.weak > 0) enemy.weak -= 1;
  if (game.hero.hp <= 0) { showLoseScreen(); renderAll(); return; }
  game.turn += 1;
  game.hero.block = game.hero.blockPerTurn;
  game.energy = game.maxEnergy;
  drawHand(5);
  renderAll();
}

export function drinkPotion() {
  if (game.potions <= 0 || game.screen !== "combat") return;
  game.potions -= 1;
  game.hero.hp = Math.min(game.hero.maxHp, game.hero.hp + 20);
  logLine("Potion quaffed: +20 HP.");
  playCoinSound();
  renderAll();
}

function winCombat() {
  const enemy = game.enemy;
  const node = mapNodeById(game.map, game.currentNodeId);
  if (node) node.done = true;
  let gold = enemy.gold + Math.floor(game.rng() * 12);
  if (hasRelic("gilded-tongs")) gold = Math.floor(gold * 1.25);
  game.pendingGold = gold;
  game.gold += gold;
  if (hasRelic("phoenix-nail")) game.hero.hp = Math.min(game.hero.maxHp, game.hero.hp + 8);
  playWinSound();
  if (enemy.boss) { showWinScreen(); return; }
  if (enemy.elite) grantRandomRelic();
  game.rewardChoices = rollRewardCards(game.rng, 3);
  showRewardScreen();
}

function grantRandomRelic() {
  const options = RELIC_LIBRARY.filter((r) => !hasRelic(r.id));
  if (!options.length) return;
  const relic = options[Math.floor(game.rng() * options.length)];
  game.relics.push(relic);
  logLine(`Relic claimed: ${relic.icon} ${relic.name} — ${relic.text}`);
}

export function chooseReward(index) {
  if (index >= 0 && game.rewardChoices[index]) {
    game.deck.push(game.rewardChoices[index]);
    logLine(`Forged into deck: ${game.rewardChoices[index].name}. Deck now ${game.deck.length} cards.`);
  } else {
    logLine("Reward skipped. The forge stays lean.");
  }
  game.rewardChoices = [];
  showMapScreen();
  renderAll();
}

// ---- Rendering: combat arena, hand of cards, map, reward, shop, rest ----
function cardHtml(card, index, clickable) {
  const afford = card.cost <= game.energy ? "" : " unaffordable";
  return `<div class="card ${card.rarity}${clickable ? afford : ""}" data-index="${index}" role="button">
    <div class="cost">${card.cost}</div><div class="key">${index + 1}</div>
    <h3>${card.name}</h3>
    <div class="art" style="background:linear-gradient(150deg, ${card.hue}, #241547)">${card.icon}</div>
    <div class="type">${card.type} · ${card.rarity.toUpperCase()}</div>
    <p>${card.text}</p></div>`;
}

function statusChips(owner, isEnemy) {
  const chips = [];
  if (owner.block > 0) chips.push(`<span class="chip block">🛡 Block ${owner.block}</span>`);
  if (isEnemy && owner.burn > 0) chips.push(`<span class="chip burn">🔥 Burn ${owner.burn}</span>`);
  if (isEnemy && owner.vulnerable > 0) chips.push(`<span class="chip vuln">💜 Vulnerable ${owner.vulnerable}</span>`);
  if (isEnemy && owner.weak > 0) chips.push(`<span class="chip weak">🌫 Weak ${owner.weak}</span>`);
  if (owner.strength > 0) chips.push(`<span class="chip str">💪 Strength +${owner.strength}</span>`);
  return chips.join("");
}

function renderMapStrip() {
  const floors = [...new Set(game.map.map((n) => n.floor))];
  const current = mapNodeById(game.map, game.currentNodeId);
  $("map-strip").innerHTML = floors.map((floor) => {
    const nodes = game.map.filter((n) => n.floor === floor);
    const icon = nodes.some((n) => n.type === "boss") ? "☀️ BOSS"
      : nodes.map((n) => ROOM_TYPES[n.type].icon).join("");
    const cls = current && floor === current.floor ? "now"
      : nodes.every((n) => n.done) ? "done" : nodes.some((n) => n.type === "boss") ? "boss" : "";
    return `<span class="map-dot ${cls}">${floor + 1} ${icon}</span>`;
  }).join('<span style="align-self:center;font-weight:900">›</span>');
}

export function renderAll() {
  const hero = game.hero, enemy = game.enemy;
  const node = mapNodeById(game.map, game.currentNodeId);
  $("hero-hp-top").textContent = `❤ ${Math.max(0, hero.hp)}/${hero.maxHp}`;
  $("gold-top").textContent = `🪙 ${game.gold} gold`;
  $("floor-top").textContent = node ? `Floor ${node.floor + 1} · ${ROOM_TYPES[node.type].label}` : "The Star Road";
  $("relics-top").textContent = game.relics.map((r) => `${r.icon} ${r.name}`).join("  ");
  $("potion-btn").textContent = `🧪 Potion ×${game.potions}`;
  $("hero-art").innerHTML = heroArtSvg();
  $("hero-hp-fill").style.width = `${Math.max(0, hero.hp / hero.maxHp * 100)}%`;
  $("hero-hp-text").textContent = `${Math.max(0, hero.hp)} / ${hero.maxHp}`;
  $("hero-status").innerHTML = statusChips(hero, false) ||
    `<span class="chip weak">No Block — read the intent!</span>`;
  if (enemy) {
    const intent = enemyIntent(enemy);
    const bubble = $("intent-bubble");
    bubble.textContent = intent.label;
    bubble.className = intent.kind === "attack" ? "" : intent.kind;
    bubble.id = "intent-bubble";
    $("enemy-art").innerHTML = enemyArtSvg(enemy.kind);
    $("enemy-name").textContent = enemy.name;
    $("enemy-hp-fill").style.width = `${Math.max(0, enemy.hp / enemy.maxHp * 100)}%`;
    $("enemy-hp-text").textContent = `${Math.max(0, enemy.hp)} / ${enemy.maxHp}`;
    $("enemy-status").innerHTML = statusChips(enemy, true);
    $("banner").textContent = enemy.boss
      ? "☀️ THE SUPERNOVA WARDEN — end the run, or be ended."
      : `Turn ${game.turn} — ${enemy.name} intends: ${intent.label}`;
  }
  $("energy-num").textContent = `⚡ ${game.energy}/${game.maxEnergy}`;
  $("draw-count").textContent = game.drawPile.length;
  $("discard-count").textContent = game.discardPile.length;
  $("hand").innerHTML = game.hand.map((card, i) => cardHtml(card, i, true)).join("");
  $("hand").querySelectorAll(".card").forEach((el) =>
    el.addEventListener("click", () => playCard(Number(el.dataset.index))));
  $("log").innerHTML = game.log.join("<br>");
  renderMapStrip();
}

function spawnFloater(text, color, overEnemy) {
  const el = document.createElement("div");
  el.className = "floater";
  el.textContent = text;
  el.style.color = color;
  el.style.left = overEnemy ? "72%" : "14%";
  el.style.top = "120px";
  $("floaters").appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

function shakeEnemy() {
  const el = $("enemy-side");
  el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
}

function showOverlay(html) { const o = $("overlay"); o.innerHTML = html; o.hidden = false; }
function hideOverlay() { $("overlay").hidden = true; game.screen = "combat"; }

export function showMapScreen() {
  game.screen = "map";
  const reachable = reachableNodes(game.map, game.currentNodeId).map((n) => n.id);
  const lines = game.map.flatMap((node) => node.next.map((nextId) => {
    const next = mapNodeById(game.map, nextId);
    const hot = node.id === game.currentNodeId;
    return `<line x1="${node.x}" y1="${node.y}" x2="${next.x}" y2="${next.y}"
      stroke="${hot ? "#ffd76a" : "#554a8a"}" stroke-width="${hot ? 6 : 4}" stroke-dasharray="10 7"/>`;
  })).join("");
  const nodes = game.map.map((node) => {
    const room = ROOM_TYPES[node.type];
    const cls = ["map-node", node.done ? "done" : "", reachable.includes(node.id) ? "reachable" : "",
      node.type === "boss" ? "bossnode" : ""].join(" ");
    return `<div class="${cls}" data-node="${node.id}" style="left:${node.x}px;top:${node.y}px">
      <div class="ico">${node.done ? "✅" : room.icon}</div><div class="lbl">${room.label}</div>
      <div class="lbl" style="font-size:13px;color:#bdb2e8">Floor ${node.floor + 1}</div></div>`;
  }).join("");
  showOverlay(`<h1>🗺️ THE STAR ROAD</h1>
    <h2>Choose your next room — every road ends at the ☀️ Supernova Warden. Deck: ${game.deck.length} cards · ❤ ${game.hero.hp}/${game.hero.maxHp} · 🪙 ${game.gold}</h2>
    <div id="run-map"><svg width="1060" height="520">${lines}</svg>${nodes}</div>`);
  $("overlay").querySelectorAll(".reachable").forEach((el) =>
    el.addEventListener("click", () => { hideOverlay(); enterRoom(el.dataset.node); }));
}

export function showRewardScreen() {
  game.screen = "reward";
  showOverlay(`<h1>🏆 VICTORY! +${game.pendingGold} gold</h1>
    <h2>Forge ONE card into your deck (${game.deck.length} cards) — or skip and stay lean.</h2>
    <div class="reward-row">${game.rewardChoices.map((c, i) => cardHtml(c, i, false)).join("")}</div>
    <button class="big-btn" id="skip-reward">Skip reward → Map</button>`);
  $("overlay").querySelectorAll(".card").forEach((el) =>
    el.addEventListener("click", () => chooseReward(Number(el.dataset.index))));
  $("skip-reward").addEventListener("click", () => chooseReward(-1));
}

function finishRoomToMap() {
  const node = mapNodeById(game.map, game.currentNodeId);
  if (node) node.done = true;
  showMapScreen();
  renderAll();
}

export function showRestScreen() {
  game.screen = "rest";
  showOverlay(`<h1>🏕️ STARLIT REST</h1><h2>The anvil cools. Choose one:</h2>
    <div class="reward-row">
      <button class="big-btn" id="rest-heal">❤ Heal 24 HP<br>(${game.hero.hp} → ${Math.min(game.hero.maxHp, game.hero.hp + 24)})</button>
      <button class="big-btn" id="rest-forge">🔨 Forge: +6 Max HP<br>&amp; heal 6</button>
    </div>`);
  $("rest-heal").addEventListener("click", () => {
    game.hero.hp = Math.min(game.hero.maxHp, game.hero.hp + 24); playCoinSound(); finishRoomToMap();
  });
  $("rest-forge").addEventListener("click", () => {
    game.hero.maxHp += 6; game.hero.hp += 6; playCoinSound(); finishRoomToMap();
  });
}

export function showShopScreen() {
  game.screen = "shop";
  const wares = rollRewardCards(game.rng, 3).map((card) => ({ card, price: card.rarity === "rare" ? 150 : card.rarity === "uncommon" ? 95 : 55 }));
  showOverlay(`<h1>🛒 THE WANDERING FORGE-SHOP</h1>
    <h2>You have 🪙 ${game.gold} gold. Click a card to buy it into your deck.</h2>
    <div class="shop-row">${wares.map((w, i) =>
      `<div class="shop-item">${cardHtml(w.card, i, false)}<div class="price">🪙 ${w.price}</div></div>`).join("")}
      <div class="shop-item"><button class="big-btn" id="buy-potion">🧪 Potion<br>🪙 40</button>
      <div class="price">have ×${game.potions}</div></div></div>
    <button class="big-btn" id="leave-shop">Leave → Map</button>`);
  $("overlay").querySelectorAll(".card").forEach((el) => el.addEventListener("click", () => {
    const ware = wares[Number(el.dataset.index)];
    if (game.gold < ware.price || ware.bought) return;
    ware.bought = true; game.gold -= ware.price; game.deck.push(ware.card);
    el.style.opacity = "0.35"; playCoinSound(); renderAll();
    $("overlay").querySelector("h2").textContent = `Bought ${ware.card.name}! You have 🪙 ${game.gold} gold.`;
  }));
  $("buy-potion").addEventListener("click", () => {
    if (game.gold < 40) return;
    game.gold -= 40; game.potions += 1; playCoinSound(); renderAll();
  });
  $("leave-shop").addEventListener("click", finishRoomToMap);
}

export function showWinScreen() {
  game.screen = "win";
  showOverlay(`<h1>☀️ CONSTELLATION REFORGED!</h1>
    <h2>The Supernova Warden shatters into new stars. Run complete!<br>
    Final deck: ${game.deck.length} cards · ❤ ${game.hero.hp}/${game.hero.maxHp} · 🪙 ${game.gold} · Relics: ${game.relics.map((r) => r.name).join(", ")}</h2>
    <button class="big-btn" id="again">🔨 New Run (random seed)</button>`);
  $("again").addEventListener("click", () => { hideOverlay(); startRun(); renderAll(); });
}

export function showLoseScreen() {
  game.screen = "lose";
  playLoseSound();
  showOverlay(`<h1>🌑 THE FORGE GOES DARK</h1>
    <h2>Kael falls on Floor ${(mapNodeById(game.map, game.currentNodeId)?.floor ?? 0) + 1}. The deck scatters like cold stars…</h2>
    <button class="big-btn" id="again">🔨 New Run (random seed)</button>`);
  $("again").addEventListener("click", () => { hideOverlay(); startRun(); renderAll(); });
}

// ---- Starfield backdrop ----
function drawStarfield() {
  const ctx = $("starfield").getContext("2d");
  const rng = mulberry32(777);
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.25 + rng() * 0.75})`;
    const r = rng() * 1.9 + 0.4;
    ctx.beginPath(); ctx.arc(rng() * 1280, rng() * 800, r, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "rgba(251,191,36,.9)";
  for (let i = 0; i < 26; i++) ctx.fillText("✦", rng() * 1280, rng() * 560);
}

// ---- Deterministic screenshot scenes (?shot=combat|map|reward|boss) ----
function setupShotScene(mode) {
  startRun(20261213);
  if (mode === "map") {
    game.map[0].done = true;
    game.currentNodeId = game.map[0].id;
    game.hero.hp = 63;
    showMapScreen();
  } else if (mode === "reward") {
    game.pendingGold = 44;
    game.rewardChoices = [makeCardInstance("meteor"), makeCardInstance("comet"), makeCardInstance("aegis")];
    showRewardScreen();
  } else if (mode === "boss") {
    game.currentNodeId = game.map[game.map.length - 1].id;
    startCombat("warden", 7);
    game.enemy.hp = 141; game.enemy.burn = 4; game.enemy.vulnerable = 2; game.enemy.strength = 6;
    game.enemy.turnIndex = 2;
    game.hero.hp = 52; game.hero.block = 14; game.energy = 2; game.turn = 4;
    game.log = [];
    game.hand = ["comet", "guard", "ember", "bellows", "spark"].map(makeCardInstance);
    game.drawPile = game.deck.slice(0, 6); game.discardPile = game.deck.slice(6, 9);
    logLine("Burn sears SUPERNOVA WARDEN for 4. Next: ☄ SUPERNOVA 28 — block up!");
  } else {
    // combat cover: mid-turn vs Comet Golem, energy partly spent, statuses live
    game.enemy = createEnemy("golem", 0);
    game.log = [];
    game.hero.hp = 68; game.hero.block = 8; game.energy = 2; game.turn = 3;
    game.enemy.hp = 54; game.enemy.burn = 3; game.enemy.vulnerable = 2;
    game.hand = ["hammer", "ember", "guard", "meteor", "quench"].map(makeCardInstance);
    game.drawPile = game.deck.slice(0, 7); game.discardPile = game.deck.slice(7, 10);
    logLine("Ember Brand: +3 Burn (now 3). Golem intends ⚔ Attack 12 — Anvil Guard it!");
  }
  renderAll();
}

// ---- Input: mouse + keyboard (1-5 play card, E end turn, P potion, M mute) ----
$("end-turn").addEventListener("click", endTurn);
$("potion-btn").addEventListener("click", drinkPotion);
$("mute-btn").addEventListener("click", () => {
  setMuted(!isMuted());
  $("mute-btn").textContent = isMuted() ? "🔇" : "🔊";
});
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key >= "1" && key <= "9") {
    const index = Number(key) - 1;
    if (game.screen === "reward" && index < 3) chooseReward(index);
    else playCard(index);
  } else if (key === "e" || key === "enter") endTurn();
  else if (key === "p") drinkPotion();
  else if (key === "m") $("mute-btn").click();
});

drawStarfield();
if (shotMode) setupShotScene(shotMode);
else { startRun(); renderAll(); }
