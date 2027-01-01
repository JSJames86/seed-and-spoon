import Link from "next/link";

export const metadata = {
  title: "Food Distribution Services in Essex County, NJ | Seed & Spoon",
  description:
    "How to find food distribution services in Essex County, NJ today, plus the weekend meal program Seed & Spoon is raising funds to launch and who will be eligible.",
  openGraph: {
    title: "Food Distribution Services in Essex County, NJ | Seed & Spoon",
    description:
      "How to find food in Essex County, NJ today, and what Seed & Spoon is working to launch.",
    url: "https://seedandspoon.org/resources/food-distribution-essex-county",
    images: ["/og-image.jpg"],
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Food Distribution Services in Essex County, NJ | Seed & Spoon",
    description:
      "How to find food in Essex County, NJ today.",
    images: ["/og-image.jpg"],
  },
};

export default function FoodDistributionEssexCountyPage() {
  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight text-black mb-6">
          Food Distribution Services in Essex County, NJ
        </h1>

        <p className="text-base text-black/70 leading-relaxed mb-4">
          Looking for food in Essex County today? Our{" "}
          <Link href="/get-help" className="text-green-700 underline underline-offset-2">
            Get Help
          </Link>{" "}
          page lists local pantries and meal sites, and you can call 2-1-1 any time. Seed & Spoon
          is a Newark nonprofit raising funds to launch its own weekend meal program for
          children. We are not distributing food yet.
        </p>

        <section>
          <h2 className="text-2xl font-semibold text-black mt-10 mb-4">
            What We&apos;re Working Toward
          </h2>
          <ul className="list-disc pl-6 text-base text-black/70 leading-relaxed mb-4 space-y-3">
            <li>
              <strong>
                <Link href="/causes/surplus-rescue" className="text-green-700 underline underline-offset-2">
                  Surplus Rescue
                </Link>
              </strong>{" "}
              — part of our plan. As stores, farms, and bakeries offer us surplus food, we plan to get
              it to families before it goes to waste.
            </li>
            <li>
              <strong>
                <Link href="/campaigns/five-loaves" className="text-green-700 underline underline-offset-2">
                  Full Spoons
                </Link>
              </strong>{" "}
              — launching first. Freshly prepared weekend meals, 10 meal-equivalents per child, for
              children in Essex County.
            </li>
            <li>
              <strong>
                <Link href="/causes/pantry-partners" className="text-green-700 underline underline-offset-2">
                  Pantry Partners
                </Link>
              </strong>{" "}
              — part of our plan. We&apos;re open to working with schools, churches, and pantries so
              families can pick up food where they already gather.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-black mt-10 mb-4">
            Who&apos;s Eligible
          </h2>
          <p className="text-base text-black/70 leading-relaxed mb-4">
            We never ask for proof of income. Families applying to Full Spoons attach a SNAP or WIC
            award letter, or a referral from a school administrator, parent advocate, or local
            church official. During enrollment we ask about household size and any dietary, allergen, or medical needs so
            we can pack food that actually fits your family — not to determine whether you
            qualify.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-black mt-10 mb-4">
            How to Get Food
          </h2>
          <p className="text-base text-black/70 leading-relaxed mb-4">
            Apply for Full Spoons or browse our live directory of food resources across
            Essex County — all run by other organizations — on
            our{" "}
            <Link href="/get-help" className="text-green-700 underline underline-offset-2">
              Get Help
            </Link>{" "}
            page. You can also call{" "}
            <a href="tel:211" className="text-green-700 underline underline-offset-2">2-1-1</a>{" "}
            at any time to find food distribution services near you anywhere in New Jersey, or
            search the{" "}
            <a
              href="https://www.feedingamerica.org/find-your-local-foodbank"
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-700 underline underline-offset-2"
            >
              Feeding America food bank locator
            </a>.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-black mt-10 mb-4">
            Food Allergies and Dietary Needs
          </h2>
          <p className="text-base text-black/70 leading-relaxed mb-4">
            If anyone in your household has a food allergy, see our{" "}
            <Link href="/resources/food-allergies" className="text-green-700 underline underline-offset-2">
              food allergy resources page
            </Link>{" "}
            for how we label allergens in meal boxes and where to find emergency help in NJ.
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
            to help us launch.
          </p>
        </section>
      </div>
    </div>
  );
}
