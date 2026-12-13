import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { ZeroGSyndicate } from "@/components/ZeroGSyndicate";
import { breadcrumbLd, graphLd } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { ZERO_G_DESCRIPTION, ZERO_G_FOUNDER, ZERO_G_PATH, ZERO_G_TITLE } from "@/lib/zeroGSyndicate";

export const metadata: Metadata = pageMetadata({
  title: ZERO_G_TITLE,
  description: ZERO_G_DESCRIPTION,
  path: ZERO_G_PATH,
  image: ZERO_G_FOUNDER.src,
  imageAlt: ZERO_G_FOUNDER.alt,
  imageWidth: 1024,
  imageHeight: 1024,
});

export default function ZeroGSyndicatePage() {
  return (
    <>
      <JsonLd
        data={graphLd([
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Zero G Syndicate", path: ZERO_G_PATH },
          ]),
        ])}
      />
      <ZeroGSyndicate heading="h1" />
      <SiteFooter />
    </>
  );
}
