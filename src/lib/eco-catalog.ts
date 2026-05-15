export type EcoMaterialCard = {
  name: string;
  blurb: string;
  scoreBand: string;
};

export type EcoBrandCard = {
  name: string;
  focus: string;
};

export const TOP_MATERIALS: EcoMaterialCard[] = [
  {
    name: "Organic cotton",
    blurb:
      "Lower synthetic chemistry burden versus conventional cotton when paired with verified water stewardship on farm.",
    scoreBand: "Typically +8–18 pts vs conventional blends",
  },
  {
    name: "Recycled wool / recycled nylon",
    blurb:
      "Recapture of existing fibers trims virgin extraction; best when mono-fiber construction aids recycling.",
    scoreBand: "Carbon signal often −10–25% vs virgin analogs",
  },
  {
    name: "Hemp & linen blends",
    blurb:
      "Strong land-use story when sourced responsibly; durability and hand-feel vary by weave.",
    scoreBand: "Water chemistry can beat polyester leisurewear",
  },
];

export const LOW_IMPACT_BRANDS: EcoBrandCard[] = [
  { name: "Patagonia", focus: "Recycled inputs + repair programs" },
  { name: "Allbirds", focus: "Carbon labeling + natural materials" },
  { name: "Reformation", focus: "Lifecycle transparency" },
  { name: "Organic Basics", focus: "Certified organics + essentials" },
  { name: "Nudie Jeans", focus: "Repair + organic denim" },
];

export const FAST_FASHION_ANTIDOTE =
  "Fast fashion optimizes speed and cost—not chemistry, water, or end-of-life. S.U.S.T.A.I.N. nudges operators toward verified fibers, mono-material builds, and longer in-use cycles.";
