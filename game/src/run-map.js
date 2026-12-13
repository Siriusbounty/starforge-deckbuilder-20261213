// Branching run map: 8 floors of rooms ending at the Supernova Warden.
// The player picks a reachable room each step, so no two runs take the same road.
export const ROOM_TYPES = {
  combat: { icon: "⚔️", label: "COMBAT" },
  elite: { icon: "💀", label: "ELITE" },
  rest: { icon: "🏕️", label: "REST" },
  shop: { icon: "🛒", label: "SHOP" },
  boss: { icon: "☀️", label: "BOSS" },
};

const FLOOR_PLANS = [
  ["combat", "combat"],
  ["combat", "rest", "combat"],
  ["elite", "combat", "shop"],
  ["combat", "rest", "elite"],
  ["shop", "combat", "combat"],
  ["elite", "rest", "combat"],
  ["combat", "elite", "rest"],
  ["boss"],
];

export function generateRunMap(rng) {
  const nodes = [];
  FLOOR_PLANS.forEach((plan, floor) => {
    plan.forEach((type, slot) => {
      nodes.push({ id: `f${floor}-${slot}`, floor, slot, type,
        x: 90 + floor * 132, y: plan.length === 1 ? 260 : 110 + slot * 150 + (rng() * 24 - 12),
        next: [], done: false });
    });
  });
  for (const node of nodes) {
    const ahead = nodes.filter((n) => n.floor === node.floor + 1);
    node.next = ahead
      .filter((n) => Math.abs(n.slot - node.slot) <= 1 || ahead.length === 1)
      .map((n) => n.id);
    if (node.next.length === 0 && ahead.length) node.next = [ahead[0].id];
  }
  return nodes;
}

export function reachableNodes(map, currentId) {
  if (!currentId) return map.filter((n) => n.floor === 0);
  const current = map.find((n) => n.id === currentId);
  return map.filter((n) => current.next.includes(n.id));
}

export function mapNodeById(map, id) {
  return map.find((n) => n.id === id);
}
