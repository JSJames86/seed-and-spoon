import ImpactEngine from "@/components/ImpactEngine";
import { getGiftLedger, getNeedData, getOrgSnapshot } from "@/lib/impactEngine/data";

export const metadata = {
  title: "Mycelium: Our Impact Engine | Seed & Spoon",
  description:
    "Where New Jersey stands on childhood food insecurity, county by county; where Seed & Spoon is today; and what it would take, together, to reach every child.",
};

// Need data changes once a year; org totals change daily. Refresh hourly.
export const revalidate = 3600;

export default async function ImpactPage() {
  const [need, org, ledger] = await Promise.all([getNeedData(), getOrgSnapshot(), getGiftLedger()]);
  return <ImpactEngine need={need} org={org} ledger={ledger} />;
}
