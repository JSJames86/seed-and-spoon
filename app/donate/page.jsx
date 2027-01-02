export const metadata = {
  title: "Donate to Seed & Spoon NJ | Support Hunger Relief & Food Justice",
  description:
    "Your donation helps Seed & Spoon launch Full Spoons, weekend meals for children in Essex County, NJ. $5 covers the food for one meal-equivalent.",
  openGraph: {
    title: "Donate | Seed & Spoon NJ - Every Dollar Feeds Families",
    description:
      "Your tax-deductible donation helps launch weekend meals for children in Essex County, NJ.",
    url: "https://seedandspoon.org/donate",
    images: ["/og-image.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Donate | Seed & Spoon NJ - Every Dollar Feeds Families",
    description:
      "Help us launch weekend meals for children in Essex County, NJ.",
    images: ["/og-image.jpg"],
  },
};

import DonatePageClient from "@/components/donate/DonatePageClient";

export default function DonatePage() {
  // Show the NJ disclosure placeholder on Vercel previews and local dev, never
  // on production. Once lib/org.ts has the real wording this has no effect.
  const showDisclosurePlaceholder = process.env.VERCEL_ENV
    ? process.env.VERCEL_ENV !== 'production'
    : process.env.NODE_ENV !== 'production';
  return <DonatePageClient showDisclosurePlaceholder={showDisclosurePlaceholder} />;
}
