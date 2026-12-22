import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { ZeroGSyndicate } from "@/components/ZeroGSyndicate";
import { breadcrumbLd, graphLd } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const title = "Zero G Syndicate Free Mint | Moon Boys";
const description =
  "Mint Zero G Syndicate on Base for 0 ETH. 444 pieces, traits matched to the artwork, 0% royalty, up to 2 per wallet.";
const image =
  "https://ipfs.filebase.io/ipfs/bafybeihvk6nzs7awkjavvti7bxflyhec3f4v7oay7vynsu3kdviuil2puu/30.png";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/mint",
  image,
  imageAlt: "Zero G Syndicate #30, THE FOUNDER",
  imageWidth: 512,
  imageHeight: 512,
});

export default function MintPage() {
  return (
    <>
      <JsonLd
        data={graphLd([
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Mint", path: "/mint" },
          ]),
        ])}
      />
      <ZeroGSyndicate heading="h1" />
      <SiteFooter />
    </>
  );
}
