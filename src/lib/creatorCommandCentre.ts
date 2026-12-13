export const CREATOR_COMMAND_CENTRE = {
  id: "creator-command-centre",
  title: "Creator Command Centre",
  path: "/creator-command-centre",
  description:
    "A dark-mode Notion dashboard for video editors and creators to manage active edits, repurposing, client channels, tasks, and publishing in one place.",
  cardDescription: "A dark-mode Notion dashboard for video editors.",
  badge: "Free Notion Template",
  source: "creator-command-centre",
  storageKey: "mb_unlocked_creator_command_centre",
  notionUrl:
    "https://theotzusound.notion.site/Creator-Command-Centre-43587955ca088188b21ae036975a0cc8",
  image: "/images/creator-command-centre/hero.webp",
  imageAlt: "Creator Command Centre dark-mode Notion dashboard",
  note: "100% free. Unsubscribe anytime — only new free tools and templates.",
} as const;

export const CREATOR_COMMAND_CENTRE_VIEWS = [
  {
    id: "hero",
    label: "Hero",
    src: "/images/creator-command-centre/hero.webp",
    alt: "Creator Command Centre hero with Active Edits, Open Tasks, and the Channels and Clients gallery",
  },
  {
    id: "workspace",
    label: "Workspace",
    src: "/images/creator-command-centre/workspace.webp",
    alt: "Creator Command Centre workspace with Quick Links, Active Edits, Open Tasks, and Channels and Clients",
  },
  {
    id: "calendar",
    label: "Calendar",
    src: "/images/creator-command-centre/calendar.webp",
    alt: "Creator Command Centre full-width publishing calendar",
  },
] as const;
