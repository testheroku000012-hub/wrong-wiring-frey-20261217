// Scene data for Wrong Wiring. Every scene is a place built from named nodes
// joined by visible links (ropes, bridges, pipes, cables, light strings).
// A difference never moves or recolors an object: it only re-routes one link
// so it joins a different node. Panel A shows the links as listed; panel B
// applies each diff, which swaps one endpoint of one link.
export const PANEL_W = 600;
export const PANEL_H = 540;

const N = (x, y, kind, color, label, scale = 1) => ({ x, y, kind, color, label, scale });
const L = (a, b, kind, color) => ({ a, b, kind, color });
const D = (link, end, to, label) => ({ link, end, to, label });

export const SCENES = [
  {
    id: "harbor",
    name: "Harbor Dawn",
    place: "the fishing harbor",
    theme: "harbor",
    seconds: 150,
    intro: "Ropes, chains and gangplanks tie the boats to shore. Seven of them now tie something else.",
    nodes: [
      N(74, 128, "tower", "#e4572e", "Lighthouse"),
      N(196, 308, "boat", "#d64541", "Red boat"),
      N(348, 262, "boat", "#1b998b", "Teal boat"),
      N(492, 330, "boat", "#f2b134", "Yellow boat"),
      N(118, 446, "buoy", "#e4572e", "West buoy"),
      N(306, 462, "buoy", "#38618c", "Middle buoy"),
      N(508, 458, "buoy", "#7fb069", "East buoy"),
      N(544, 132, "pole", "#5b4a68", "Crane"),
      N(436, 122, "house", "#8c5e58", "Warehouse"),
      N(246, 112, "house", "#38618c", "Sail loft"),
      N(84, 488, "crate", "#b07d4f", "Crates"),
      N(352, 128, "tank", "#9db4c0", "Fuel tank"),
    ],
    links: [
      L(0, 1, "rope", "#f4ead5"), L(9, 2, "rope", "#f4ead5"), L(8, 3, "rope", "#f4ead5"),
      L(1, 4, "chain", "#d9d9d9"), L(2, 5, "chain", "#d9d9d9"), L(3, 6, "chain", "#d9d9d9"),
      L(7, 3, "rope", "#ffd166"), L(1, 2, "plank", "#c98f5f"), L(2, 3, "plank", "#c98f5f"),
      L(11, 8, "pipe", "#e0e6ea"), L(9, 11, "cable", "#2e2a33"), L(0, 9, "lights", "#ffd166"),
      L(7, 8, "cable", "#2e2a33"), L(4, 5, "chain", "#b8c4cc"), L(5, 6, "chain", "#b8c4cc"),
      L(10, 1, "rope", "#f4ead5"), L(10, 4, "rope", "#e8dcc3"),
    ],
    diffs: [
      D(0, "b", 2, "The lighthouse rope now ties the teal boat, not the red one."),
      D(3, "b", 5, "The red boat's anchor chain runs to the middle buoy."),
      D(7, "b", 3, "The gangplank skips the teal boat and lands on the yellow one."),
      D(9, "a", 9, "The fuel pipe is plumbed into the sail loft instead of the tank."),
      D(6, "b", 2, "The crane hook is rigged to the teal boat."),
      D(13, "b", 6, "The west buoy chain reaches all the way to the east buoy."),
      D(12, "b", 9, "The crane cable is strung to the sail loft, not the warehouse."),
    ],
  },
  {
    id: "canal",
    name: "Canal Islands",
    place: "the canal quarter",
    theme: "canal",
    seconds: 165,
    intro: "Bridges and ferry lines join the islands. Seven crossings now land on the wrong island.",
    nodes: [
      N(96, 140, "island", "#e4572e", "Baker's Isle"),
      N(268, 104, "island", "#f2b134", "Clock Isle"),
      N(452, 138, "island", "#1b998b", "Garden Isle"),
      N(150, 306, "island", "#38618c", "Ferry Isle"),
      N(336, 286, "island", "#7fb069", "Market Isle"),
      N(518, 314, "island", "#9b5de5", "Chapel Isle"),
      N(104, 472, "island", "#ef476f", "Potter's Isle"),
      N(300, 456, "island", "#118ab2", "Library Isle"),
      N(492, 476, "island", "#06d6a0", "Orchard Isle"),
      N(540, 96, "tower", "#5b4a68", "Bell tower", 0.85),
    ],
    links: [
      L(0, 1, "bridge", "#c98f5f"), L(1, 2, "bridge", "#c98f5f"), L(0, 3, "bridge", "#b07d4f"),
      L(3, 4, "bridge", "#c98f5f"), L(4, 5, "bridge", "#c98f5f"), L(2, 5, "bridge", "#b07d4f"),
      L(3, 6, "bridge", "#c98f5f"), L(6, 7, "bridge", "#c98f5f"), L(7, 8, "bridge", "#c98f5f"),
      L(4, 7, "bridge", "#b07d4f"), L(1, 4, "ferry", "#ffffff"), L(3, 7, "ferry", "#ffffff"),
      L(5, 8, "ferry", "#ffffff"), L(9, 2, "cable", "#2e2a33"), L(9, 5, "lights", "#ffd166"),
      L(0, 4, "ferry", "#ffe8c2"),
    ],
    diffs: [
      D(0, "b", 2, "Baker's bridge lands on Garden Isle, skipping Clock Isle entirely."),
      D(4, "b", 8, "The Market bridge lands on Orchard Isle instead of Chapel Isle."),
      D(6, "b", 8, "Ferry Isle's bridge reaches Orchard Isle instead of Potter's Isle."),
      D(9, "b", 6, "The Market bridge is anchored on Potter's Isle, not on Library Isle."),
      D(10, "b", 5, "The clock ferry sails to Chapel Isle."),
      D(12, "a", 2, "The orchard ferry leaves from Garden Isle, not Chapel Isle."),
      D(13, "b", 1, "The bell-tower cable is strung to Clock Isle."),
    ],
  },
  {
    id: "greenhouse",
    name: "The Glasshouse Pipes",
    place: "the glasshouse",
    theme: "greenhouse",
    seconds: 180,
    intro: "Tanks feed the beds through colored pipes. Seven pipes now water the wrong bed.",
    nodes: [
      N(92, 118, "tank", "#4cc9f0", "Rain tank"),
      N(262, 96, "tank", "#f72585", "Feed tank"),
      N(436, 112, "tank", "#ffd166", "Warm tank"),
      N(540, 150, "sprinkler", "#90e0a8", "Mist ring"),
      N(120, 300, "bed", "#e4572e", "Tomatoes"),
      N(300, 282, "bed", "#7fb069", "Herbs"),
      N(478, 300, "bed", "#9b5de5", "Orchids"),
      N(104, 468, "bed", "#f2b134", "Peppers"),
      N(296, 458, "bed", "#118ab2", "Melons"),
      N(484, 466, "bed", "#ef476f", "Roses"),
      N(196, 178, "sprinkler", "#b8f1cc", "Spray arch"),
      N(386, 186, "sprinkler", "#b8f1cc", "Drip arch"),
    ],
    links: [
      L(0, 4, "pipe", "#4cc9f0"), L(0, 7, "pipe", "#4cc9f0"), L(1, 5, "pipe", "#f72585"),
      L(1, 8, "pipe", "#f72585"), L(2, 6, "pipe", "#ffd166"), L(2, 9, "pipe", "#ffd166"),
      L(0, 10, "pipe", "#90e0a8"), L(2, 11, "pipe", "#90e0a8"), L(10, 5, "pipe", "#caf0d8"),
      L(11, 6, "pipe", "#caf0d8"), L(4, 5, "pipe", "#d9d9d9"), L(5, 6, "pipe", "#d9d9d9"),
      L(7, 8, "pipe", "#d9d9d9"), L(8, 9, "pipe", "#d9d9d9"), L(3, 6, "pipe", "#90e0a8"),
      L(3, 9, "pipe", "#90e0a8"), L(1, 10, "cable", "#2e2a33"), L(1, 11, "cable", "#2e2a33"),
    ],
    diffs: [
      D(0, "b", 5, "Rain water runs to the herbs, not the tomatoes."),
      D(3, "b", 9, "The feed pipe ends at the roses instead of the melons."),
      D(4, "b", 5, "Warm water is piped to the herbs, not the orchids."),
      D(6, "b", 11, "The rain tank feeds the drip arch, not the spray arch."),
      D(10, "b", 6, "The tomato overflow pipe joins the orchids."),
      D(13, "a", 7, "The rose bed pipe comes from the peppers."),
      D(14, "b", 8, "The mist ring hangs over the melons instead of the orchids."),
    ],
  },
  {
    id: "mountain",
    name: "Cableway Peaks",
    place: "the high valley",
    theme: "mountain",
    seconds: 195,
    intro: "Cables and rope bridges stitch the peaks together. Seven lines now end at the wrong summit.",
    nodes: [
      N(88, 150, "peak", "#e8eef2", "West peak"),
      N(276, 96, "peak", "#ffffff", "High peak"),
      N(470, 142, "peak", "#dfe9f0", "East peak"),
      N(150, 322, "cabin", "#e4572e", "Red cabin"),
      N(340, 300, "cabin", "#38618c", "Blue cabin"),
      N(516, 330, "cabin", "#f2b134", "Gold cabin"),
      N(96, 478, "tent", "#1b998b", "Pine camp"),
      N(292, 466, "tent", "#ef476f", "Lake camp"),
      N(486, 478, "tent", "#7fb069", "Meadow camp"),
      N(196, 208, "pole", "#5b4a68", "Mast A"),
      N(396, 200, "pole", "#5b4a68", "Mast B"),
      N(548, 452, "tree", "#2d6a4f", "Old pine", 1.2),
    ],
    links: [
      L(0, 9, "cable", "#2e2a33"), L(9, 1, "cable", "#2e2a33"), L(1, 10, "cable", "#2e2a33"),
      L(10, 2, "cable", "#2e2a33"), L(9, 3, "cable", "#ffd166"), L(10, 4, "cable", "#ffd166"),
      L(2, 5, "cable", "#ffd166"), L(3, 4, "bridge", "#c98f5f"), L(4, 5, "bridge", "#c98f5f"),
      L(3, 6, "rope", "#f4ead5"), L(4, 7, "rope", "#f4ead5"), L(5, 8, "rope", "#f4ead5"),
      L(6, 7, "path", "#ffe8c2"), L(7, 8, "path", "#ffe8c2"), L(11, 5, "rope", "#e8dcc3"),
      L(0, 3, "cable", "#8d99ae"), L(1, 4, "cable", "#8d99ae"),
    ],
    diffs: [
      D(1, "b", 2, "Mast A's cable runs to the east peak, not the high peak."),
      D(4, "b", 4, "Mast A's gondola line drops to the blue cabin."),
      D(7, "b", 5, "The rope bridge skips the blue cabin and ends at the gold one."),
      D(10, "b", 8, "The blue cabin's guide rope leads to Meadow camp."),
      D(12, "b", 8, "The Pine camp trail runs straight to Meadow camp."),
      D(14, "b", 8, "The old pine is lashed to Meadow camp, not the gold cabin."),
      D(16, "a", 2, "The blue cabin cable climbs the east peak."),
    ],
  },
  {
    id: "festival",
    name: "Festival of Strings",
    place: "the night festival",
    theme: "festival",
    seconds: 210,
    intro: "Every stall is strung with lights to a pole. Seven strings now plug into the wrong pole.",
    nodes: [
      N(80, 150, "pole", "#ffd166", "North pole"),
      N(240, 104, "pole", "#ffd166", "Arch pole"),
      N(408, 104, "pole", "#ffd166", "Clock pole"),
      N(536, 156, "pole", "#ffd166", "East pole"),
      N(128, 330, "stall", "#e4572e", "Noodle stall"),
      N(304, 306, "stall", "#1b998b", "Lantern stall"),
      N(480, 332, "stall", "#9b5de5", "Mask stall"),
      N(108, 486, "stall", "#f2b134", "Cake stall"),
      N(300, 470, "stall", "#ef476f", "Toy stall"),
      N(488, 484, "stall", "#118ab2", "Tea stall"),
      N(196, 208, "lamp", "#ffe8c2", "Paper moon"),
      N(404, 212, "lamp", "#ffe8c2", "Paper star"),
    ],
    links: [
      L(0, 1, "lights", "#ffd166"), L(1, 2, "lights", "#ffd166"), L(2, 3, "lights", "#ffd166"),
      L(0, 4, "lights", "#ffb703"), L(1, 5, "lights", "#ffb703"), L(2, 6, "lights", "#ffb703"),
      L(3, 6, "lights", "#ff8fa3"), L(4, 5, "lights", "#90e0a8"), L(5, 6, "lights", "#90e0a8"),
      L(4, 7, "lights", "#4cc9f0"), L(5, 8, "lights", "#4cc9f0"), L(6, 9, "lights", "#4cc9f0"),
      L(7, 8, "lights", "#f72585"), L(8, 9, "lights", "#f72585"), L(10, 4, "rope", "#f4ead5"),
      L(11, 6, "rope", "#f4ead5"), L(10, 11, "lights", "#ffffff"), L(0, 7, "cable", "#8d99ae"),
      L(3, 9, "cable", "#8d99ae"),
    ],
    diffs: [
      D(0, "b", 2, "The north string reaches the clock pole, skipping the arch."),
      D(3, "b", 5, "The north pole lights the lantern stall, not the noodles."),
      D(5, "b", 5, "The clock pole string ends at the lantern stall."),
      D(8, "a", 4, "The mask stall string starts at the noodle stall."),
      D(10, "b", 9, "The lantern stall cable drops to the tea stall."),
      D(12, "b", 9, "The cake stall string runs to the tea stall."),
      D(14, "b", 5, "The paper moon hangs over the lantern stall."),
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, scene) => sum + scene.diffs.length, 0);

// The two endpoint pairs of one difference: as drawn in panel A, and as
// re-routed in panel B. Click targets and markers derive from these.
export function diffEndpoints(scene, diff) {
  const link = scene.links[diff.link];
  const before = { a: link.a, b: link.b };
  const after = { a: link.a, b: link.b };
  after[diff.end] = diff.to;
  return { link, before, after };
}
