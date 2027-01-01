// app/page.jsx
import Hero from "@/components/Hero";
import BelowFold from "@/components/BelowFold";

export const metadata = {
  title: "Seed & Spoon NJ | Fighting Youth Hunger in Newark, NJ",
  description:
    "Seed & Spoon is a Newark nonprofit working to understand and solve childhood food insecurity. We're raising funds to launch Full Spoons, weekend meals for children in Essex County.",
  openGraph: {
    title: "Seed & Spoon NJ | Fighting Youth Hunger in Newark, NJ",
    description:
      "Seed & Spoon is a Newark nonprofit working to understand and solve childhood food insecurity. We're raising funds to launch Full Spoons, weekend meals for children in Essex County.",
    url: "https://seedandspoon.org",
    images: ["/media/hero/hero-bg.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Seed & Spoon NJ | Fighting Youth Hunger in Newark, NJ",
    description:
      "Seed & Spoon is a Newark nonprofit working to understand and solve childhood food insecurity. We're raising funds to launch Full Spoons, weekend meals for children in Essex County.",
    images: ["/media/hero/hero-bg.jpg"],
  },
};

export default function Home() {
  return (
    <>
      <Hero />
      <BelowFold />
    </>
  );
}
