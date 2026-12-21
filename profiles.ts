type Profile = {
  url: string;
  username: string;
  updated: string;
  stats: Record<string, number | string | null>;
};
export const profiles: Record<string, Profile> = {
  TryHackMe: {
    url: "",
    username: "",
    updated: "",
    stats: { Rank: null, "Completed rooms": null, Badges: null },
  },
  "Hack The Box": {
    url: "",
    username: "",
    updated: "",
    stats: {
      Rank: null,
      "Completed machines": null,
      "Completed challenges": null,
    },
  },
  Chess: {
    url: "",
    username: "",
    updated: "",
    stats: { Rapid: null, Blitz: null, Bullet: null },
  },
};
export const github = "https://github.com/KatlegoMunisola";
export const linkedin = "https://www.linkedin.com/in/katlegomunisola/";
