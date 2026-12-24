export const metadata = {
  title: "Surplus Rescue | Seed & Spoon NJ – Fighting Food Waste, Feeding Families",
  description:
    "Surplus rescue is part of Seed & Spoon NJ's plan. As stores, farms, and bakeries offer surplus food, we plan to get it to New Jersey families instead of letting it go to waste.",
  openGraph: {
    title: "Surplus Rescue | Seed & Spoon NJ",
    description:
      "How Seed & Spoon NJ plans to rescue surplus food and get it to families, and how your business can be part of it.",
    url: "https://seedandspoon.org/causes/surplus-rescue",
    images: ["/og-surplus-rescue.jpg"], // optional for later
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Surplus Rescue | Seed & Spoon NJ",
    description:
      "Our plan to rescue surplus food, reduce waste, and feed New Jersey families with dignity.",
    images: ["/og-surplus-rescue.jpg"],
  },
};

import Link from "next/link";
import PlannedNotice from "@/components/causes/PlannedNotice";


export default function SurplusRescuePage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="border-b border-neutral-100 bg-neutral-50/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-emerald-700 mb-3">
            Cause
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 mb-4">
            Surplus Rescue
          </h1>
          <p className="text-base sm:text-lg text-neutral-800 max-w-2xl mb-4">
            Saving good food. Feeding our neighbors. Respecting the planet.
          </p>
          <p className="text-sm sm:text-base text-neutral-700 max-w-2xl mb-8">
            Every day, perfectly good food gets tossed—not because it&apos;s unsafe, but because it&apos;s
            extra. We plan to step in before that
            happens: collecting surplus from grocery stores, bakeries, and local partners as they
            offer it, and getting it to families.
          </p>

          <div className="flex flex-wrap gap-3 mb-8">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
              Become a Surplus Partner
            </Link>
            <Link
              href="/donate"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-neutral-200 bg-white text-sm font-medium text-neutral-800 hover:border-neutral-900 hover:text-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
              Donate
            </Link>
          </div>

          {/* Hero Image: volunteers */}
          <div className="overflow-hidden rounded-2xl border border-neutral-100">
            <img
              src="/images/causes/surplus-rescue/surplus-rescue-volunteers.png"
              alt="A volunteer loading crates of fresh produce from a Seed & Spoon van"
              className="w-full h-[260px] sm:h-[320px] object-cover"
            />
          </div>
          <p className="mt-2 text-sm text-neutral-700">A picture of what we&apos;re working toward.</p>
        </div>
      </section>

      <PlannedNotice>
        We haven&apos;t started rescuing surplus food. We&apos;ll begin as partners offer it to us.
      </PlannedNotice>

      {/* What is Surplus Rescue */}
      <section className="bg-white border-b border-neutral-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 mb-4">
            What is Surplus Rescue?
          </h2>
          <p className="text-sm sm:text-base text-neutral-700 mb-3">
            Instead of letting good food go to waste, we want to redirect it back into our community.
          </p>
          <p className="text-sm sm:text-base text-neutral-700 mb-3">
            We plan to partner with businesses that have unsold, safe food: produce, bread, pantry
            items, and more. Our team will pick it up, sort it, and share it with families.
          </p>
          <p className="text-sm sm:text-base text-neutral-700">
            Surplus rescue will let us feed more families while reducing food waste and environmental harm.
          </p>
        </div>
      </section>

      {/* Split section with second image */}
      <section className="bg-white border-b border-neutral-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="grid gap-6 sm:grid-cols-[1.1fr,1fr] items-center">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 mb-4">
                From Back Room to Family Table
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 mb-3">
                Once surplus reaches us, it shouldn&apos;t sit. Volunteers will move quickly to sort,
                label, and pack it.
              </p>
              <p className="text-sm sm:text-base text-neutral-700 mb-3">
                The goal is boxes built with care, balancing fresh produce, pantry staples, and proteins so
                families can stretch what they receive into several days of meals.
              </p>
              <p className="text-sm sm:text-base text-neutral-700">
                Every box can be more than food. It can be proof that what others were ready to throw away
                can become stability, dignity, and relief for a neighbor.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-neutral-100">
              <img
                src="/images/causes/surplus-rescue/surplus-rescue-food-boxes.jpg"
                alt="Boxes of fresh and shelf-stable food"
                className="w-full h-[220px] sm:h-[260px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Where the food comes from */}
      <section className="bg-white border-b border-neutral-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 mb-4">
            Where the Food Could Come From
          </h2>
          <p className="text-sm sm:text-base text-neutral-700 mb-4">
            We hope to hear from local partners who care about reducing waste and feeding their
            neighbors:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-neutral-700">
            <li>Grocery stores and supermarkets</li>
            <li>Bakeries and cafés</li>
            <li>Food banks and pantries with overflow</li>
            <li>Restaurants, caterers, and event venues</li>
            <li>Seasonal donation drives and community collections</li>
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-neutral-50 border-b border-neutral-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 mb-6">
            How Surplus Rescue Will Work
          </h2>

          <ol className="space-y-5">
            <li>
              <h3 className="text-sm font-semibold text-neutral-900 mb-1">1. Partners notify us</h3>
              <p className="text-sm sm:text-base text-neutral-700">
                Stores or organizations will contact us when they have safe, unsold food approaching its
                sell-by date or left over from service.
              </p>
            </li>

            <li>
              <h3 className="text-sm font-semibold text-neutral-900 mb-1">2. Pickup &amp; safe transport</h3>
              <p className="text-sm sm:text-base text-neutral-700">
                Trained volunteers will pick up surplus items using food-safe handling, proper storage,
                and temperature control from door to door.
              </p>
            </li>

            <li>
              <h3 className="text-sm font-semibold text-neutral-900 mb-1">
                3. Sorting &amp; quality checks
              </h3>
              <p className="text-sm sm:text-base text-neutral-700">
                Everything will be inspected, sorted, and labeled by type and date. Items that don&apos;t
                meet our standards will be composted whenever possible instead of landfilled.
              </p>
            </li>

            <li>
              <h3 className="text-sm font-semibold text-neutral-900 mb-1">
                4. Shared with families
              </h3>
              <p className="text-sm sm:text-base text-neutral-700">
                Safe surplus will go to families in Essex County, starting with those referred by schools
                and community partners.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* Why it matters */}
      <section className="bg-white border-b border-neutral-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 mb-6">
            Why Surplus Rescue Matters
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900 mb-2">For families</h3>
              <p className="text-sm sm:text-base text-neutral-700">
                Fresh, nutritious food at no cost—reducing stress and stretching tight budgets with
                dignity, not judgment.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-neutral-900 mb-2">For partners</h3>
              <p className="text-sm sm:text-base text-neutral-700">
                Turn what would be waste into local impact. Lower disposal costs, support neighbors,
                and show your values in action.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-neutral-900 mb-2">For the planet</h3>
              <p className="text-sm sm:text-base text-neutral-700">
                Food waste is a major driver of emissions. Rescuing surplus keeps good food out of
                landfills and helps build a more sustainable New Jersey.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-neutral-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 mb-3">
            Help Us Start Surplus Rescue
          </h2>
          <p className="text-sm sm:text-base text-neutral-700 mb-6 max-w-2xl">
            Whether you donate food, time, or resources, you can help Seed &amp; Spoon NJ
            transform surplus into nourishment—and waste into hope.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/donate"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
            >
              Donate
            </Link>

            <Link
              href="/volunteer"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-neutral-200 bg-white text-sm font-medium text-neutral-800 hover:border-neutral-900 hover:text-neutral-900"
            >
              Sign Up to Volunteer
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-neutral-200 bg-white text-sm font-medium text-neutral-800 hover:border-neutral-900 hover:text-neutral-900"
            >
              Become a Surplus Partner
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
