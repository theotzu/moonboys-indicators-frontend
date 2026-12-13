// People on the show — hosts (recurring) and notable past guests.
// Edit handles, roles, photo paths, and episodeId as more details come in.

export interface Person {
  name: string;
  handle?: string;          // X handle without the @
  href?: string;            // override link (defaults to https://x.com/<handle>)
  role?: string;            // short role tag, e.g. "Host", "Producer"
  photo?: string;           // /public path, e.g. /cast/theotzu.jpg
  episodeId?: string;       // YouTube video ID for the guest's appearance
  episodeTitle?: string;    // short title shown above the embed (optional)
  episodePoster?: string;   // local still when the YouTube poster is cropped
}

export const HOSTS: Person[] = [
  { name: "Matt Smeed",     handle: "MattSmeed",    photo: "/cast/matt-smeed.jpg" },
  { name: "Coke",           handle: "withthecoke",  photo: "/cast/coke.jpg" },
  { name: "Theo Tzu",       handle: "theotzu_",     photo: "/cast/theo-tzu.jpg" },
  { name: "Imagine Aksel",  handle: "imagineaksel", photo: "/cast/imagine-aksel.jpg" },
  { name: "Bad Religion",   handle: "punktaveira",  photo: "/cast/bad-religion.png" },
];

export const GUESTS: Person[] = [
  {
    name: "Pio Vincenzo",
    handle: "piovincenzo_",
    photo: "/cast/pio-vincenzo.jpg",
    episodeId: "_nAUIIC_Rko",
    episodeTitle: "Options & Yield: Strategy₿, Tesla, and Bitcoin",
  },
  {
    name: "Pwnsauce",
    handle: "STAKINGSEUSS",
    photo: "/cast/pwnsauce.jpg",
    episodeId: "LdKJyUc98mg",
    episodeTitle: "Is This the Amazon of Crypto? Bitcoin ETF Flows, ThorChain Deep Dive & Altcoin Survival",
  },
  {
    name: "DurkeyTurkey",
    handle: "DurkeyTurkey_",
    photo: "/cast/durkeyturkey.jpg",
    episodeId: "OAgMA4svtBo",
    episodeTitle: "Meme Coins, ThorChain, PulseChain & Chaos",
  },
  {
    name: "FreeAdviceGuy",
    handle: "FreeAdviceGuy",
    photo: "/cast/freeadviceguy.jpg",
    episodeId: "WE_Shqt9M9k",
    episodeTitle: "Cash, Gold, Bitcoin or ETFs? Free Advice Guy Breaks It Down",
  },
  {
    name: "Nickoo7",
    photo: "/cast/nickoo7.webp",
    episodeId: "5yqh6216uh0",
    episodeTitle: "Robinhood Broke a Stock?! AMC’s 50x Depeg | Moon Boys",
    // Only verified Nickoo7 episode. Cropped off the left, where RomReactor is.
    episodePoster: "/cast/episodes/nickoo7.webp",
  },
  {
    name: "Peter Pisarz",
    photo: "/cast/peter-pisarz.webp",
    episodeId: "5yqh6216uh0",
    episodeTitle: "Robinhood Broke a Stock?! AMC’s 50x Depeg | Moon Boys",
    // Final episode. Cropped so RomReactor's headphones are out of frame.
    episodePoster: "/cast/episodes/peter-pisarz.webp",
  },
];
