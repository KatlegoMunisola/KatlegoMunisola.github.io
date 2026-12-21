type Profile = {
  url: string;
  username: string;
  updated: string;
  stats: Record<string, number | string | null>;
};
export const profiles: Record<string, Profile> = {
  TryHackMe: {
    url: "https://tryhackme.com/p/altjouska",
    username: "altjouska",
    updated: "",
    stats: { Rank: null, "Completed rooms": null, Badges: null, Streak: null },
  },
  "Hack The Box": {
    url: "https://profile.hackthebox.com/profile/01a17927-771d-73e9-875a-40a3f2a2f92e",
    username: "altjouska",
    updated: "",
    stats: {
      Rank: null,
      "Completed machines": null,
      "Completed challenges": null,
      Sherlocks: null,
    },
  },
  Chess: {
    url: "https://www.chess.com/member/katlego_munisola",
    username: "katlego_munisola",
    updated: "2026-12-21",
    stats: { Rapid: 1469, Blitz: 1399, Bullet: 899 },
  },
};
export const github = "https://github.com/KatlegoMunisola";
export const linkedin = "https://www.linkedin.com/in/katlegomunisola/";
