import type { Metadata } from "next";
import Link from "next/link";
import { AdminPanel } from "@/components/AdminPanel";
import { AdminSignIn } from "@/components/AdminSignIn";
import { isAdminEmail } from "@/lib/admin";
import { parseFlags, parseOverrides } from "@/lib/deskFlags";
import { pageMetadata } from "@/lib/seo";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Admin — Moon Boys",
    description: "Moon Boys Desk section controls.",
    path: "/admin",
  }),
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;

  if (!user) return <AdminSignIn />;

  if (!isAdminEmail(user.email)) {
    return (
      <section className="mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-lg items-center px-6 py-16">
        <div className="rounded-2xl border border-line bg-surface p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-btc">Moon Boys Desk</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">Admin access only</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            This panel is limited to the Moon Boys admin account.
            {user.email ? (
              <>
                {" "}
                Signed in as <span className="text-foreground">{user.email}</span>.
              </>
            ) : null}
          </p>
          <Link
            href="/desk"
            className="mt-6 inline-flex text-sm font-medium text-btc transition-colors hover:text-btc-hover"
          >
            Back to Desk
          </Link>
        </div>
      </section>
    );
  }

  const [flagsResult, overridesResult] = await Promise.all([
    supabase
      .from("desk_feature_flags")
      .select("feature_key, label, description, category, enabled_globally, sort_order")
      .order("sort_order", { ascending: true }),
    supabase
      .from("desk_user_feature_overrides")
      .select("id, email, feature_key, enabled, note")
      .order("email", { ascending: true }),
  ]);

  const loadError = flagsResult.error?.message || overridesResult.error?.message;
  if (loadError) {
    return (
      <section className="mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-lg items-center px-6 py-16">
        <div className="rounded-2xl border border-line bg-surface p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Desk controls didn&apos;t load</h1>
          <p className="mt-3 text-sm leading-relaxed text-rose-200" role="alert">
            {loadError}
          </p>
        </div>
      </section>
    );
  }

  return (
    <AdminPanel initialFlags={parseFlags(flagsResult.data)} initialOverrides={parseOverrides(overridesResult.data)} />
  );
}
