export type MinerTierId = "tier-1" | "tier-2" | "tier-3";

export type MinerTier = {
  id: MinerTierId;
  label: string;
  requirement: string;
  miners: Array<{ name: string; rate: number }>;
};

export const MINER_TIERS: MinerTier[] = [
  {
    id: "tier-1",
    label: "Tier I",
    requirement: "Starter layer",
    miners: [
      { name: "WebTyk", rate: 1.84 },
      { name: "UserJyx", rate: 1.80 },
      { name: "NetVorn", rate: 1.45 },
      { name: "CloudFuz", rate: 0.88 },
      { name: "SysBlip", rate: 0.87 },
      { name: "DevQuix", rate: 0.64 },
      { name: "IT_Kwez", rate: 0.42 },
      { name: "DataRax", rate: 0.32 },
      { name: "WorkZap", rate: 0.31 },
      { name: "CodePlix", rate: 0.30 },
    ],
  },
  {
    id: "tier-2",
    label: "Tier II",
    requirement: "75 DOS required",
    miners: [
      { name: "OpsHax", rate: 3.23 },
      { name: "SecErux", rate: 2.73 },
      { name: "GameDrux", rate: 2.57 },
      { name: "PrintYis", rate: 2.43 },
      { name: "FileNuz", rate: 1.88 },
      { name: "Prod Glin", rate: 1.80 },
      { name: "VM_Wekl", rate: 1.74 },
      { name: "BackShiv", rate: 1.49 },
      { name: "TestXor", rate: 1.36 },
      { name: "LabBzop", rate: 0.48 },
    ],
  },
  {
    id: "tier-3",
    label: "Tier III",
    requirement: "250 DOS required",
    miners: [
      { name: "Phoenix", rate: 4.79 },
      { name: "MediaVlu", rate: 3.93 },
      { name: "QA_Pivz", rate: 3.58 },
      { name: "HR_Treq", rate: 3.42 },
      { name: "VPN_Qwer", rate: 3.38 },
      { name: "SalesMiv", rate: 3.21 },
      { name: "ChatEzk", rate: 3.17 },
      { name: "EngZolp", rate: 2.63 },
      { name: "LogJuk", rate: 0.30 },
    ],
  },
];

export type Threat = {
  id: string;
  name: string;
  summary: string;
  behavior: string[];
  cues: string[];
  counter: string[];
};

export const THREATS: Threat[] = [
  {
    id: "noir",
    name: "Noir",
    summary: "A couple that appears suddenly and demands a precise response based on their pose.",
    behavior: [
      "They prefer darkness and are often seen together.",
      "When only one is present, the exact count is no longer required.",
    ],
    cues: [
      "From left to right: shorter woman, then taller man.",
      "From left to right: taller man, then shorter woman.",
      "Only one member of the pair is visible.",
    ],
    counter: [
      "For the shorter woman followed by the taller man: shine the flashlight on them briefly, turn completely away, count exactly to 10, then immediately look back at their previous location.",
      "For the taller man followed by the shorter woman: repeat the same sequence but count exactly to 5.",
      "For a single member: look away once you are close by and wait a moment for them to disappear.",
    ],
  },
  {
    id: "tanner",
    name: "Tanner",
    summary: "A hunter who exploits an unsecured route into your area.",
    behavior: [
      "He reaches you through any route left unsecured.",
      "He may wait outside your motel room to ambush you.",
    ],
    cues: [
      "His presence has been noticed. (Audio cue)",
      "An entry route is left open.",
      "He is waiting outside your motel room.",
    ],
    counter: [
      "Secure the area before he can reach you.",
      "Look at him through the peephole to foil the ambush.",
      "Use the desk panic button in time to lock the front sliding doors.",
    ],
  },
  {
    id: "tucker",
    name: "Tucker",
    summary: "A pursuer who sets traps and turns repair trips into danger.",
    behavior: [
      "He may lure you into a trap or trigger a dangerous situation.",
      "He can be behind you while you are outside performing repairs.",
    ],
    cues: [
      "A strange sound while outside doing repairs.",
      "An old tune begins to play.",
    ],
    counter: [
      "If you hear a strange sound, stay still briefly before continuing.",
      "When the old tune plays, search the motel lot for the door marked with the Ace of Spades and enter before the night becomes quiet again.",
    ],
  },
  {
    id: "cletus",
    name: "Cletus",
    summary: "A dangerous man who demands meth.",
    behavior: ["He seeks another hit and will find you when he is hungry for it."],
    cues: ["He is looking for another hit."],
    counter: [
      "Keep meth on your person.",
      "Do not carry more than one unit of meth; he will take all of it.",
    ],
  },
  {
    id: "lucas",
    name: "Lucas",
    summary: "Your assigned hitman: stealthy, mostly silent, and difficult to detect before he closes in.",
    behavior: [
      "He stays in the shadows and is usually silent.",
      "You will not know when he has been called.",
    ],
    cues: ["His presence has been noticed. (Audio cue)"],
    counter: [
      "Turn off the lights, lock the doors, and identify a place to hide before he arrives.",
      "Be prepared to stay silent while hidden.",
    ],
  },
  {
    id: "the-kidnapper",
    name: "The Kidnapper",
    summary: "A trafficker who waits nearby for an opportunity to capture you.",
    behavior: [
      "He uses stealth and may wait nearby in a white van.",
      "The van can be difficult to detect by sight alone.",
    ],
    cues: [
      "A white van is visible somewhere along the street.",
      "You are about to go outside.",
    ],
    counter: [
      "Keep the back doors locked.",
      "If the white van is present, wait until it drives away before going outside.",
    ],
  },
  {
    id: "the-breather",
    name: "The Breather",
    summary: "A manic man who may wait at a dead-drop package location.",
    behavior: ["He gives up the chase when other people are nearby, or when he believes they are."],
    cues: ["He appears at the dead-drop package location."],
    counter: [
      "Run back toward an area where other people are present—or where he might reasonably believe they are.",
      "Never pick up the package unless your stamina is full.",
    ],
  },
];
