import Link from "next/link";

export const metadata = {
  title: "Food Pantries Near Newark, NJ | Seed & Spoon",
  description:
    "Find food pantries near Newark, NJ. Search Seed & Spoon's live directory of local food resources, call 2-1-1, and learn about the weekend meal program we're raising funds to launch.",
  openGraph: {
    title: "Food Pantries Near Newark, NJ | Seed & Spoon",
    description:
      "How to find food pantries near Newark, NJ today, using our live directory and 2-1-1.",
    url: "https://seedandspoon.org/resources/food-pantries-newark",
    images: ["/og-image.jpg"],
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Food Pantries Near Newark, NJ | Seed & Spoon",
    description: "Find food pantries near Newark, NJ with Seed & Spoon.",
    images: ["/og-image.jpg"],
  },
};

export default function FoodPantriesNewarkPage() {
  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight text-black mb-6">
          Food Pantries Near Newark, NJ
        </h1>

        <p className="text-base text-black/70 leading-relaxed mb-4">
          Looking for a food pantry near Newark, NJ? Seed & Spoon doesn&apos;t run a pantry, but
          we keep a directory of local ones so families can find food today.
        </p>

        <section>
          <h2 className="text-2xl font-semibold text-black mt-10 mb-4">
            Find a Pantry Near You
          </h2>
          <p className="text-base text-black/70 leading-relaxed mb-4">
            The fastest way to find current pantry hours and locations near Newark is our live{" "}
            <Link href="/get-help" className="text-green-700 underline underline-offset-2">
              Get Help
            </Link>{" "}
            directory, which lists food resources by New Jersey county and is kept up to date as
            providers change. You can also:
          </p>
          <ul className="list-disc pl-6 text-base text-black/70 leading-relaxed mb-4 space-y-2">
            <li>Call <a href="tel:211" className="text-green-700 underline underline-offset-2">2-1-1</a> — free, 24/7 referrals to food pantries and meal sites near Newark</li>
            <li>Search the <a href="https://www.feedingamerica.org/find-your-local-foodbank" target="_blank" rel="noopener noreferrer" className="text-green-700 underline underline-offset-2">Feeding America food bank locator</a></li>
            <li>Ask your child&apos;s school, place of worship, or community center — many host pantries or know which nearby ones are active this week</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-black mt-10 mb-4">
            How Seed & Spoon Fits In
          </h2>
          <p className="text-base text-black/70 leading-relaxed mb-4">
            We&apos;re raising funds to launch{" "}
            <Link href="/campaigns/five-loaves" className="text-green-700 underline underline-offset-2">
              Full Spoons
            </Link>
            , weekend meals for children in Essex County. Working with community pantries is part of
            our plan too. If your organization sees families struggling with food access,{" "}
            <Link href="/causes/pantry-partners" className="text-green-700 underline underline-offset-2">
              we&apos;d like to hear from you
            </Link>
            .
          </p>
          <p className="text-base text-black/70 leading-relaxed mb-4">
            Families can apply for Full Spoons now through{" "}
            <Link href="/get-help" className="text-green-700 underline underline-offset-2">
              Get Help
            </Link>{" "}
            for when it begins. We never ask for proof of income. If you need food now, please use
            the directory or call 2-1-1.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-black mt-10 mb-4">
            What to Bring / What to Expect
          </h2>
          <p className="text-base text-black/70 leading-relaxed mb-4">
            Requirements vary by pantry, since each is independently run. Many Newark-area pantries
            ask for photo ID and proof of address, though some require nothing at all — the
            directory and 2-1-1 can tell you what a specific location needs before you go. If
            anyone in your household has a food allergy, let us know at enrollment; see our{" "}
            <Link href="/resources/food-allergies" className="text-green-700 underline underline-offset-2">
              food allergy resources page
            </Link>{" "}
            for how we handle allergen labeling.
          </p>
        </section>

        <section className="mt-10 p-6 bg-gray-50 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold text-black mb-3">
            Want to Help Instead?
          </h2>
          <p className="text-base text-black/70 leading-relaxed">
            Seed & Spoon runs on volunteers and donations. Visit{" "}
            <Link href="/volunteer" className="text-green-700 underline underline-offset-2">Volunteer</Link>{" "}
            to sign up, or{" "}
            <Link href="/donate" className="text-green-700 underline underline-offset-2">Donate</Link>{" "}
            to help us launch weekend meals for children.
          </p>
        </section>
      </div>
    </div>
  );
}
