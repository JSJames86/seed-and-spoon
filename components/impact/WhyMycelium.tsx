/**
 * Mycelium (the Impact Engine): "Why Mycelium?" — explains the name.
 * Approved copy, Dec 2026.
 */
import { BRAND, card, grid, SectionHeader } from "./ui";

const POINTS = [
  {
    title: "It connects the numbers.",
    body: "Mycelium calculates what it would truly take to make sure every child has consistent access to nutritious food, every week of the year and not just during one program cycle.",
  },
  {
    title: "It connects the work.",
    body: "As our pilot launches, every meal kit will be tracked from our kitchen to the family’s door. If a meal is damaged, spoiled, or missing, Mycelium records it and explains it, so our supporters can see exactly where their gifts go.",
  },
  {
    title: "It connects the people.",
    body: "Ending childhood food insecurity takes parents, partners, schools, and policymakers working together. Mycelium is built to share what we learn, so others can use the same tools to care for their own communities.",
  },
];

export default function WhyMycelium() {
  return (
    <section aria-labelledby="why-mycelium" style={{ marginBottom: 32 }}>
      <SectionHeader
        id="why-mycelium"
        eyebrow="About the name"
        title="Why Mycelium?"
        intro={
          <>
            Beneath every healthy forest is a network most people never see. Mycelium is a living web of fungal
            threads that connects the roots of separate trees and plants. It carries water and nutrients to wherever
            they&apos;re needed most, and it sends signals across the whole system. No single tree could thrive alone.
            Mycelium is what keeps them connected.
          </>
        }
      />
      <p style={{ margin: "0 0 12px", fontSize: 15, color: BRAND.dark, lineHeight: 1.6 }}>
        We named our impact engine after it because it does the same work for childhood food security.
      </p>
      <div style={grid(240)}>
        {POINTS.map((p) => (
          <div key={p.title} style={{ ...card, borderTop: `4px solid ${BRAND.greenLight}` }}>
            <h3 style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 800, color: BRAND.green }}>{p.title}</h3>
            <p style={{ margin: 0, fontSize: 14, color: BRAND.dark, lineHeight: 1.6 }}>{p.body}</p>
          </div>
        ))}
      </div>
      <p style={{ margin: "14px 0 0", fontSize: 15, color: BRAND.dark, lineHeight: 1.6, fontStyle: "italic" }}>
        Seed &amp; Spoon plants the seed. Mycelium helps it grow into something bigger than any one organization.
      </p>
    </section>
  );
}
