// Enemy library: each foe telegraphs its next move as a readable intent,
// so the player plans block, burn and burst around what is coming.
export const ENEMY_LIBRARY = {
  golem: { kind: "golem", name: "COMET GOLEM", maxHp: 72, gold: 32,
    pattern: [
      { kind: "attack", amount: 12, label: "⚔ Attack 12" },
      { kind: "defend", amount: 14, label: "🛡 Defend +14" },
      { kind: "attack", amount: 16, label: "⚔ Slam 16" },
      { kind: "charge", amount: 4, label: "☄ Charge +4 STR" },
    ] },
  wolf: { kind: "wolf", name: "NEBULA WOLF", maxHp: 58, gold: 36,
    pattern: [
      { kind: "attack", amount: 8, hits: 2, label: "⚔ Bite 8×2" },
      { kind: "attack", amount: 13, label: "⚔ Lunge 13" },
      { kind: "defend", amount: 10, label: "🛡 Fade +10" },
      { kind: "attack", amount: 18, label: "⚔ Starfang 18" },
    ] },
  wraith: { kind: "wraith", name: "VOID WRAITH", maxHp: 64, gold: 40,
    pattern: [
      { kind: "charge", amount: 3, label: "☄ Charge +3 STR" },
      { kind: "attack", amount: 15, label: "⚔ Void Rend 15" },
      { kind: "attack", amount: 10, hits: 2, label: "⚔ Twin Slash 10×2" },
      { kind: "defend", amount: 16, label: "🛡 Phase +16" },
    ] },
  sentinel: { kind: "sentinel", name: "ECLIPSE SENTINEL", maxHp: 118, gold: 85, elite: true,
    pattern: [
      { kind: "attack", amount: 18, label: "⚔ Eclipse Blade 18" },
      { kind: "defend", amount: 22, label: "🛡 Umbra Wall +22" },
      { kind: "charge", amount: 5, label: "☄ Charge +5 STR" },
      { kind: "attack", amount: 24, label: "⚔ Corona Fall 24" },
    ] },
  warden: { kind: "warden", name: "SUPERNOVA WARDEN", maxHp: 185, gold: 200, boss: true,
    pattern: [
      { kind: "attack", amount: 20, label: "⚔ Nova Strike 20" },
      { kind: "charge", amount: 6, label: "☄ Charge +6 STR" },
      { kind: "attack", amount: 28, label: "☄ SUPERNOVA 28" },
      { kind: "defend", amount: 28, label: "🛡 Star Shell +28" },
      { kind: "attack", amount: 14, hits: 2, label: "⚔ Flare Twin 14×2" },
    ] },
};

export const NORMAL_FOES = ["golem", "wolf", "wraith"];

export function createEnemy(kind, floorScale = 0) {
  const base = ENEMY_LIBRARY[kind];
  const hp = base.maxHp + floorScale * 6;
  return { kind: base.kind, name: base.name, hp, maxHp: hp, block: 0, burn: 0,
    vulnerable: 0, weak: 0, strength: 0, turnIndex: 0, gold: base.gold,
    elite: !!base.elite, boss: !!base.boss, pattern: base.pattern };
}

// The intent the enemy will execute when the player ends the turn.
export function enemyIntent(enemy) {
  return enemy.pattern[enemy.turnIndex % enemy.pattern.length];
}

export function advanceEnemyIntent(enemy) {
  enemy.turnIndex += 1;
  return enemyIntent(enemy);
}
