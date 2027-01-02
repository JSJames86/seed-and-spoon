import Image from "next/image";
import Button from "./Button";

export default function Hero() {
  return (
    <section className="relative w-full overflow-hidden bg-[#F8F6F0]">
      {/* Sentinel observed by Header to detect when hero is in view */}
      <div id="hero-sentinel" className="absolute bottom-0 h-px w-full pointer-events-none" />
      {/* Background Image Layer */}
      <div className="absolute inset-0">
        <Image
          src="/media/hero/hero-bg.jpg"
          alt="Seed & Spoon community"
          fill
          className="object-cover"
          priority
          fetchPriority="high"
          quality={85}
          sizes="(max-width: 768px) 100vw, 100vw"
        />
      </div>

      {/* Overlay for readability */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Foreground Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 md:px-6 py-16 md:py-24 text-center space-y-4">
        {/* Main Heading */}
        <h1 className="heading-hero hero-text-shadow text-white text-3xl sm:text-4xl md:text-5xl mb-6">
          Every child is a seed.
          <br />
          We&apos;re the spoon.
        </h1>

        {/* Subtext */}
        <p className="hero-text-shadow body-lg text-white/90 mt-4 mb-10">
          We&apos;re a Newark nonprofit working to understand and solve childhood food insecurity. We&apos;re raising funds to launch Full Spoons, weekend meals for children in Essex County.
        </p>

        {/* Call to Action Buttons */}
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center sm:gap-6">
          <Button variant="primary" href="/get-help">
            I need help
          </Button>
          <Button variant="secondary" href="/donate">
            I want to donate
          </Button>
          <Button variant="outlineLight" href="/volunteer">
            I want to volunteer
          </Button>
        </div>
      </div>
    </section>
  );
}

