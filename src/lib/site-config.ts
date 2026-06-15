export type SiteNavItem = {
  readonly label: string;
  readonly href: `/${string}`;
};

export type SiteSocial = {
  readonly handle: string;
  readonly url: string;
};

export type SiteShowreel = {
  readonly provider: "youtube" | "vimeo";
  readonly videoId: string;
  readonly title: string;
};

export type SiteConfig = {
  readonly name: string;
  readonly founderName: string;
  readonly role: string;
  readonly email: string;
  readonly social: {
    readonly instagram: SiteSocial;
    readonly vimeo: SiteSocial;
    readonly linkedin: SiteSocial;
  };
  readonly nav: ReadonlyArray<SiteNavItem>;
  readonly showreel: SiteShowreel;
};

export const SITE_CONFIG: SiteConfig = {
  name: "Oliver Visuals",
  founderName: "Luciano Oliver",
  role: "Diseñador Multimedia y Editor",
  email: "lucianooliver.fx@gmail.com",
  social: {
    instagram: {
      handle: "@lucianoliver",
      url: "https://instagram.com/lucianoliver",
    },
    vimeo: {
      handle: "lucianoliver",
      url: "https://vimeo.com/lucianoliver",
    },
    linkedin: {
      handle: "lucianoliver",
      url: "https://linkedin.com/in/lucianoliver",
    },
  },
  nav: [
    { label: "Trabajo", href: "/work" },
    { label: "Sobre mí", href: "/about" },
    { label: "Contacto", href: "/contact" },
  ],
  showreel: {
    provider: "youtube",
    videoId: "7e2t2yzacrI",
    title: "Moho Animation Reel",
  },
} as const;
