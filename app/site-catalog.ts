export type Availability = "always" | "00-14" | "00-29" | "15-29" | "30-44" | "30-59" | "45-59" | "unavailable";

export type SiteRecord = {
  id: string;
  name: string;
  availability: Availability;
  subpages: string[];
};

export const SITE_CATALOG: SiteRecord[] = [
  {
    "id": "blushingbrides",
    "name": "Blushing Brides",
    "availability": "always",
    "subpages": [
      "join",
      "samples"
    ]
  },
  {
    "id": "ringring",
    "name": "Ring Ring",
    "availability": "always",
    "subpages": [
      "answer"
    ]
  },
  {
    "id": "cavitylease",
    "name": "Cavity Lease",
    "availability": "always",
    "subpages": [
      "submit"
    ]
  },
  {
    "id": "symphoroschosen",
    "name": "Symphoros Chosen",
    "availability": "always",
    "subpages": [
      "live",
      "sendlinks"
    ]
  },
  {
    "id": "crisiscalls",
    "name": "Crisis Calls",
    "availability": "always",
    "subpages": [
      "account",
      "resetpassword"
    ]
  },
  {
    "id": "synapsedecay",
    "name": "Synapse Decay",
    "availability": "always",
    "subpages": [
      "getmoney",
      "myfriends",
      "occasionally",
      "succulentmeal"
    ]
  },
  {
    "id": "doctormurder",
    "name": "Doctor Murder",
    "availability": "always",
    "subpages": []
  },
  {
    "id": "tangodown",
    "name": "Tango Down",
    "availability": "always",
    "subpages": [
      "hire",
      "payment",
      "results"
    ]
  },
  {
    "id": "dontwasteit",
    "name": "Don't Waste It",
    "availability": "always",
    "subpages": [
      "holdit",
      "no",
      "yes"
    ]
  },
  {
    "id": "thanksforvisting",
    "name": "Thanks For Visiting!",
    "availability": "always",
    "subpages": [
      "bar",
      "connected",
      "creepy",
      "fakemain",
      "jolly",
      "plug",
      "portal",
      "sleeptalk",
      "slide2",
      "smile",
      "ulike",
      "vision"
    ]
  },
  {
    "id": "doughy",
    "name": "Doughy",
    "availability": "always",
    "subpages": []
  },
  {
    "id": "thebombmaker",
    "name": "The Bomb Maker",
    "availability": "always",
    "subpages": []
  },
  {
    "id": "encrave",
    "name": "Encrave",
    "availability": "always",
    "subpages": [
      "evident",
      "gateopen"
    ]
  },
  {
    "id": "thehole",
    "name": "The Hole",
    "availability": "always",
    "subpages": []
  },
  {
    "id": "foreverfriend",
    "name": "Forever Friend",
    "availability": "always",
    "subpages": [
      "order"
    ]
  },
  {
    "id": "thelightwithin",
    "name": "The Light Within",
    "availability": "always",
    "subpages": [
      "saved"
    ]
  },
  {
    "id": "jakobssink",
    "name": "Jakobs Sink",
    "availability": "always",
    "subpages": []
  },
  {
    "id": "theloogaroo",
    "name": "The Loogaroo",
    "availability": "always",
    "subpages": [
      "locations"
    ]
  },
  {
    "id": "losttapes",
    "name": "LostTapes",
    "availability": "always",
    "subpages": [
      "page2",
      "purchase"
    ]
  },
  {
    "id": "timesharing",
    "name": "Time Sharing",
    "availability": "always",
    "subpages": [
      "packages",
      "watch"
    ]
  },
  {
    "id": "oneless",
    "name": "Oneless",
    "availability": "always",
    "subpages": []
  },
  {
    "id": "track06",
    "name": "TRACK06",
    "availability": "always",
    "subpages": []
  },
  {
    "id": "prohibitedstockpile",
    "name": "Prohibited Stockpile",
    "availability": "always",
    "subpages": [
      "nocontent"
    ]
  },
  {
    "id": "voluvision",
    "name": "VoluVision",
    "availability": "always",
    "subpages": [
      "purchase",
      "testimonials"
    ]
  },
  {
    "id": "redtriangle",
    "name": "Red Triangle",
    "availability": "always",
    "subpages": []
  },
  {
    "id": "worldwideworkers",
    "name": "World Wide Workers",
    "availability": "always",
    "subpages": [
      "about",
      "submit"
    ]
  },
  {
    "id": "findlove",
    "name": "FindLove",
    "availability": "00-14",
    "subpages": []
  },
  {
    "id": "forsakengifts",
    "name": "Forsaken Gifts",
    "availability": "00-14",
    "subpages": [
      "gifts",
      "order"
    ]
  },
  {
    "id": "morsnmoremarket",
    "name": "Mors N More Market",
    "availability": "00-14",
    "subpages": [
      "menu",
      "order",
      "ordersent"
    ]
  },
  {
    "id": "orderofnine",
    "name": "Order Of Nine",
    "availability": "00-14",
    "subpages": [
      "join"
    ]
  },
  {
    "id": "theprey",
    "name": "The Prey",
    "availability": "00-14",
    "subpages": []
  },
  {
    "id": "blackhatpost",
    "name": "Blackhat Post",
    "availability": "00-29",
    "subpages": [
      "submit"
    ]
  },
  {
    "id": "drugtickets",
    "name": "Drug Tickets",
    "availability": "00-29",
    "subpages": [
      "checkout",
      "error"
    ]
  },
  {
    "id": "killforme",
    "name": "Kill For Me",
    "availability": "00-29",
    "subpages": [
      "instructions",
      "targets"
    ]
  },
  {
    "id": "mamabruguglio",
    "name": "MamaBruguglio",
    "availability": "00-29",
    "subpages": []
  },
  {
    "id": "redhanded",
    "name": "Red Handed",
    "availability": "00-29",
    "subpages": [
      "login",
      "post1",
      "post2",
      "post4",
      "post6"
    ]
  },
  {
    "id": "viamarisroute",
    "name": "ViaMarisRoute",
    "availability": "00-29",
    "subpages": [
      "order",
      "secondpage",
      "thirdpage"
    ]
  },
  {
    "id": "buildingafuture",
    "name": "Building A Future",
    "availability": "15-29",
    "subpages": [
      "invest"
    ]
  },
  {
    "id": "ems",
    "name": "Eat My Shit",
    "availability": "15-29",
    "subpages": [
      "faq",
      "questions",
      "secret"
    ]
  },
  {
    "id": "overnightsuccess",
    "name": "Overnight Success",
    "availability": "15-29",
    "subpages": [
      "purchase"
    ]
  },
  {
    "id": "bizarrepropagation",
    "name": "Bizarre Propagation",
    "availability": "30-44",
    "subpages": []
  },
  {
    "id": "crystalguild",
    "name": "Crystal Guild",
    "availability": "30-44",
    "subpages": [
      "welcome"
    ]
  },
  {
    "id": "iamhere",
    "name": "I Am Here",
    "availability": "30-44",
    "subpages": []
  },
  {
    "id": "keepsake",
    "name": "Keep Sake",
    "availability": "30-44",
    "subpages": [
      "contact",
      "thesearch"
    ]
  },
  {
    "id": "shelter",
    "name": "Shelter",
    "availability": "30-44",
    "subpages": [
      "donate",
      "events"
    ]
  },
  {
    "id": "youthere",
    "name": "You There?",
    "availability": "30-44",
    "subpages": []
  },
  {
    "id": "chevron",
    "name": "Chevron",
    "availability": "30-59",
    "subpages": []
  },
  {
    "id": "finalstanding",
    "name": "finalStanding",
    "availability": "30-59",
    "subpages": []
  },
  {
    "id": "labmonkey",
    "name": "Lab Monkey",
    "availability": "30-59",
    "subpages": [
      "catalog",
      "error",
      "sign-in"
    ]
  },
  {
    "id": "TheGrey",
    "name": "The Grey",
    "availability": "30-59",
    "subpages": [
      "centrum",
      "deddd",
      "inanis",
      "interius",
      "latus"
    ]
  },
  {
    "id": "thehall",
    "name": "The Hall",
    "availability": "45-59",
    "subpages": []
  },
  {
    "id": "unavailable-abyssalchat",
    "name": "Abyssal Chat",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-backrooms",
    "name": "Backrooms",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-bathroomcams",
    "name": "Bathroom Cams",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-bonealtar",
    "name": "Bone Altar",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-carrionstage",
    "name": "Carrion Stage",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-corpsesforsale",
    "name": "Corpses For Sale",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-crimsonbazaar",
    "name": "Crimson Bazaar",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-crimsonrelay",
    "name": "Crimson Relay",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-crypticforge",
    "name": "Cryptic Forge",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-deepjournal",
    "name": "Deep Journal",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-dreadsignal",
    "name": "Dread Signal",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-dronespy",
    "name": "Drone Spy",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-duskhaven",
    "name": "Dusk Haven",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-echovault",
    "name": "Echo Vault",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-eternalloop",
    "name": "Eternal Loop",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-evidencelocker",
    "name": "Evidence Locker",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-fatherdonald",
    "name": "Father Donald",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-flickerstream",
    "name": "Flicker Stream",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-footdoctor",
    "name": "Foot Doctor",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-forgiveme",
    "name": "Forgive Me",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-ghostproxy",
    "name": "Ghost Proxy",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-gloomarchive",
    "name": "Gloom Archive",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-hollowkey",
    "name": "Hollow Key",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-ironledger",
    "name": "Iron Ledger",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-ironmask",
    "name": "Iron Mask",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-isevil",
    "name": "Is Evil",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-lostsignals",
    "name": "Lost Signals",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-murklair",
    "name": "Murk Lair",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-mutilation",
    "name": "Mutilation",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-mygut",
    "name": "My Gut",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-noirgallery",
    "name": "Noir Gallery",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-obsidiantrade",
    "name": "Obsidian Trade",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-palemarket",
    "name": "Pale Market",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-phantomlot",
    "name": "Phantom Lot",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-redveil",
    "name": "Red Veil",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-rosesdestruction",
    "name": "Roses Destruction",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-rustnetwork",
    "name": "Rust Network",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-securedrop",
    "name": "Secure Drop",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-shadebroker",
    "name": "Shade Broker",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-shadowcache",
    "name": "Shadow Cache",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-silentauction",
    "name": "Silent Auction",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-specterhub",
    "name": "Specter Hub",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-theblackwaves",
    "name": "The Black Waves",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-thebutcher",
    "name": "The Butcher",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-theendofny",
    "name": "The End Of NY",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-veiledeyes",
    "name": "Veiled Eyes",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-voidlibrary",
    "name": "Void Library",
    "availability": "unavailable",
    "subpages": []
  },
  {
    "id": "unavailable-wraithcam",
    "name": "Wraith Cam",
    "availability": "unavailable",
    "subpages": []
  }
];

export function normalizeSiteName(value: string) {
  return value
    .toLowerCase()
    .replace(/\\[censored\\]/g, "shit")
    .replace(/[^a-z0-9]/g, "");
}
