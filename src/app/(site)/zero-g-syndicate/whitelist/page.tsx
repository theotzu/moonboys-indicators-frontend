import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { ZeroGWhitelist } from "@/components/ZeroGWhitelist";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd, graphLd } from "@/lib/schema";

const title = "Zero G Syndicate Whitelist | Moon Boys";
const description =
  "Join the Zero G Syndicate free-mint whitelist on Base. Connect a wallet or paste an address. Every mint phase is free, and joining does not reserve a piece.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/zero-g-syndicate/whitelist",
});

export default function ZeroGWhitelistPage() {
  return (
    <>
      <JsonLd
        data={graphLd([
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Zero G Syndicate whitelist", path: "/zero-g-syndicate/whitelist" },
          ]),
        ])}
      />
      <ZeroGWhitelist />
      <SiteFooter />
    </>
  );
}
