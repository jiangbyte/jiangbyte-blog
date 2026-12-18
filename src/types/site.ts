export type MenuIcon =
  | {
      type: 'iconpark';
      name: string;
    }
  | {
      type: 'file';
      path: string;
    };

export interface MenuItem {
  label: string;
  href?: string;
  icon?: MenuIcon;
  children?: MenuItem[];
}

export interface SiteConfig {
  name: string;
  englishName: string;
  description: string;
  url: string;
  defaultOgImage: string;
  keywords: string[];
  locale: string;
  timeZone: string;
  logo: {
    text: string;
    image: string;
    favicon: string;
  };
  author: {
    name: string;
    avatarText: string;
    avatarImage: string;
    bio: string;
  };
  contentLicense: {
    enabled: boolean;
    label: string;
    labelEn: string;
    text: string;
    textEn: string;
    name: string;
    url: string;
  };
  menu: MenuItem[];
  footer: {
    copyright: string;
    icp: {
      number: string;
      href: string;
    };
    police: {
      number: string;
      href: string;
      icon: string;
    };
  };
}
