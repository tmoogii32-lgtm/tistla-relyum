export type NavLink = { href: string; label: string };
export type NavGroup = { label: string; links: NavLink[] };

export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Нүүр" },
  { href: "/hotsrogdol-gej-yu", label: "Хоцрогдол" },
  { href: "/onol", label: "Онол" },
  { href: "/tomyo", label: "Томьёо" },
  { href: "/angi", label: "Анги, сорил" },
  { href: "/soril", label: "Оношлох" },
  { href: "/daalgavar", label: "Даалгавар" },
  { href: "/interaktiv", label: "Интерактив" },
];

/** Багшид зориулсан хэрэгслүүд — дэлгэц дээр "Багшид" доош унжих цэс, гар утсанд жагсаалтын төгсгөлд */
export const NAV_TEACHER: NavGroup = {
  label: "Багшид",
  links: [
    { href: "/matematik", label: "Математик 7 · хөтөлбөр" },
    { href: "/hotsrogdol", label: "Хоцрогдлыг тооцох" },
    { href: "/hamtyn-sambar", label: "Хамтын самбар" },
    { href: "/material", label: "Материалын сан" },
    { href: "/onol-6", label: "6-р ангийн онол" },
    { href: "/#tuvshin", label: "Ялгаатай даалгавар" },
    { href: "/#courses", label: "Сургалтууд" },
  ],
};

export const SOCIAL_LINKS = [
  { label: "Facebook", icon: "/assets/facebook.svg", href: "#" },
  { label: "Instagram", icon: "/assets/instagram.svg", href: "#" },
  { label: "X", icon: "/assets/x.svg", href: "#" },
  { label: "LinkedIn", icon: "/assets/linkedin.svg", href: "#" },
  { label: "YouTube", icon: "/assets/youtube.svg", href: "#" },
];
