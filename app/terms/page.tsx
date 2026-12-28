import Link from "next/link";

const sections = [
  {
    title: "1. Marketplace Accounts",
    body: "You must provide accurate information when creating a GearShare account. Owners must submit business details and verification documents before publishing listings. Admin accounts are strictly internal.",
  },
  {
    title: "2. Listing Moderation",
    body: "All listings enter a pending state upon creation and become visible only after admin approval. Listings must accurately describe condition, price, location, and include genuine photos.",
  },
  {
    title: "3. Orders & Payments",
    body: "Payments are processed securely via Stripe Checkout. Single-item listings are automatically marked as sold once payment is confirmed. Order status transitions follow verified fulfillment steps.",
  },
  {
    title: "4. Reviews & Community Conduct",
    body: "Only buyers with delivered orders can submit a review, and duplicate reviews are prohibited. Fraudulent listings, abusive conduct, or circumvention of platform rules may result in account suspension.",
  },
  {
    title: "5. Historical Order Records",
    body: "Deleting a listing with existing historical orders archives the listing rather than destroying transaction history, ensuring accurate records for buyers, sellers, and administrators.",
  },
];

export default function TermsPage() {
  return (
    <div className="bg-paper pb-24">
      <section className="bg-forest py-16 text-white sm:py-20">
        <div className="container-shell">
          <p className="eyebrow text-lime">Legal</p>
          <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl">
            Terms of Service<span className="text-lime">.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/65">
            Clear guidelines that keep buying and selling safe across GearShare.
          </p>
        </div>
      </section>

      <section className="container-shell max-w-4xl space-y-6 pt-14">
        {sections.map((section) => (
          <div
            key={section.title}
            className="rounded-2xl border border-ink/10 bg-white p-7"
          >
            <h2 className="font-heading text-xl font-extrabold text-ink">
              {section.title}
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {section.body}
            </p>
          </div>
        ))}
        <p className="pt-4 text-xs text-muted-foreground">
          Questions about these terms?{" "}
          <Link href="/contact" className="font-bold text-forest hover:underline">
            Contact our team
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
