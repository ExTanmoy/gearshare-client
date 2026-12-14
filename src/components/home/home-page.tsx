"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Camera,
  CarFront,
  Check,
  Construction,
  Leaf,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
  Wrench,
} from "lucide-react";
import {
  EquipmentCard,
  type EquipmentItem,
} from "@/components/equipment/equipment-card";
import { apiFetch } from "@/lib/api";

const categories = [
  {
    name: "Construction",
    icon: Construction,
    count: "Build with confidence",
    slug: "Construction Equipment",
  },
  {
    name: "Photography",
    icon: Camera,
    count: "Capture the moment",
    slug: "Photography Equipment",
  },
  {
    name: "Transport",
    icon: Truck,
    count: "Move what matters",
    slug: "Vehicles & Transportation",
  },
  {
    name: "Agriculture",
    icon: Leaf,
    count: "Grow something good",
    slug: "Agriculture Equipment",
  },
  {
    name: "Electronics",
    icon: Sparkles,
    count: "Power your ideas",
    slug: "Electronics",
  },
  {
    name: "Event gear",
    icon: Package,
    count: "Make it memorable",
    slug: "Event Equipment",
  },
];

const reviews = [
  {
    name: "Nadia Rahman",
    role: "Independent filmmaker",
    quote:
      "Found a cinema lens for a weekend shoot without blowing the production budget. The owner was brilliant.",
    initials: "NR",
  },
  {
    name: "Arif Hossain",
    role: "Small business owner",
    quote:
      "My tools were sitting idle. Now they help someone else finish a project and earn on the side.",
    initials: "AH",
  },
  {
    name: "Sadia Karim",
    role: "Event planner",
    quote:
      "The process feels clear from browsing to booking. It made a last-minute setup much less stressful.",
    initials: "SK",
  },
  {
    name: "Rafi Hasan",
    role: "Landscape designer",
    quote:
      "I only needed a machine for a few days. Renting locally made far more sense than buying one.",
    initials: "RH",
  },
];

export function HomePage() {
  const [featured, setFeatured] = useState<EquipmentItem[]>([]);
  useEffect(() => {
    apiFetch<{ items: EquipmentItem[] }>("/api/equipment/featured", {
      authenticated: false,
    })
      .then((result) => setFeatured(result.items || []))
      .catch(() => setFeatured([]));
  }, []);

  return (
    <>
      <section className="hero-section relative overflow-hidden bg-paper">
        <div className="hero-grid-pattern pointer-events-none absolute inset-0 opacity-50" />
        <div className="container-shell relative grid min-h-[650px] items-center gap-12 py-14 lg:grid-cols-[0.95fr_1.05fr] lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative z-10 max-w-xl"
          >
            <p className="eyebrow mb-7 flex items-center gap-2 text-olive">
              <span className="size-2 rounded-full bg-lime" /> The smarter way
              to get equipped
            </p>
            <h1 className="display-heading">
              Make room for{" "}
              <span className="relative inline-block">
                better work
                <span className="scribble-line" />
              </span>
              <span className="text-olive">.</span>
            </h1>
            <p className="mt-7 max-w-md text-base leading-8 text-muted-foreground">
              The right gear changes everything. Find quality equipment near
              you, rent it for the time you need, and keep good things in
              motion.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/equipment"
                className="btn-dark inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-bold"
              >
                Explore equipment <ArrowUpRight size={17} />
              </Link>
              <Link
                href="/register"
                className="inline-flex h-12 items-center rounded-full border border-ink/15 px-7 text-sm font-bold text-ink transition-colors hover:bg-ink/5"
              >
                List your equipment
              </Link>
            </div>
            <div className="mt-12 flex items-center gap-5 border-t border-ink/10 pt-6">
              <div className="flex -space-x-3">
                {[
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces",
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces",
                  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=96&h=96&fit=crop&crop=faces",
                ].map((src) => (
                  <span
                    key={src}
                    className="relative size-9 overflow-hidden rounded-full border-2 border-paper"
                  >
                    <Image
                      src={src}
                      alt="Gearshare community member"
                      fill
                      sizes="36px"
                      className="object-cover"
                    />
                  </span>
                ))}
              </div>
              <div>
                <p className="text-xs font-extrabold text-ink">
                  A community that gets things done
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Local gear. Real people. More possibilities.
                </p>
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.96, rotate: 1.5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.12 }}
            className="relative mx-auto w-full max-w-[650px]"
          >
            <div className="relative aspect-[1.06/1] overflow-hidden rounded-[34px] bg-[#d7ded3]">
              <Image
                src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=1400&q=90&fit=crop"
                alt="Technician working with professional equipment"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-forest/45 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                <div>
                  <p className="eyebrow text-lime">Gear in good hands</p>
                  <p className="mt-2 max-w-xs font-heading text-2xl font-extrabold tracking-[-0.04em]">
                    Good tools. Better projects.
                  </p>
                </div>
                <span className="grid size-12 place-items-center rounded-full bg-lime text-forest">
                  <ArrowDownRight size={21} />
                </span>
              </div>
            </div>
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-5 top-12 hidden w-48 rounded-2xl border border-ink/5 bg-white p-4 shadow-card sm:block lg:-left-12"
            >
              <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-lime/40 text-forest">
                <ShieldCheck size={18} />
              </div>
              <p className="text-sm font-extrabold text-ink">
                Clear & considered
              </p>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                Every listing reviewed before it goes live.
              </p>
            </motion.div>
            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{
                duration: 4.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute -bottom-5 right-5 rounded-2xl bg-forest px-5 py-4 text-white shadow-card sm:-right-6"
            >
              <p className="eyebrow text-lime">Your next project</p>
              <p className="mt-1 font-heading text-xl font-extrabold">
                Starts here <ArrowUpRight className="ml-1 inline" size={16} />
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="bg-forest py-5 text-white">
        <div className="container-shell flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/65 sm:justify-between">
          <span className="flex items-center gap-2">
            <Check size={14} className="text-lime" /> Quality-first listings
          </span>
          <span className="flex items-center gap-2">
            <Check size={14} className="text-lime" /> Flexible rental periods
          </span>
          <span className="flex items-center gap-2">
            <Check size={14} className="text-lime" /> Local equipment owners
          </span>
          <span className="flex items-center gap-2">
            <Check size={14} className="text-lime" /> Straightforward booking
          </span>
        </div>
      </section>

      <section className="section-space">
        <div className="container-shell">
          <div className="section-heading-row mb-10">
            <div>
              <p className="eyebrow text-olive">Find your fit</p>
              <h2 className="section-heading mt-3">
                A better way to{" "}
                <span className="text-olive">get equipped.</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground">
                From the jobsite to the studio, find the tools and equipment
                that move your work forward.
              </p>
            </div>
            <Link
              href="/equipment"
              className="hidden items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-forest sm:inline-flex"
            >
              Browse all gear <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.06 }}
                >
                  <Link
                    href={`/equipment?category=${encodeURIComponent(category.slug)}`}
                    className="category-tile group flex min-h-[156px] flex-col justify-between rounded-2xl border border-ink/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-olive/30 hover:shadow-card"
                  >
                    <div className="flex items-start justify-between">
                      <span className="grid size-11 place-items-center rounded-xl bg-sand text-forest transition-colors group-hover:bg-lime">
                        <Icon size={21} />
                      </span>
                      <ArrowUpRight
                        size={18}
                        className="text-ink/30 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-forest"
                      />
                    </div>
                    <div>
                      <h3 className="font-heading text-lg font-extrabold tracking-[-0.04em]">
                        {category.name}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {category.count}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-sand/70 py-20 sm:py-24">
        <div className="container-shell">
          <div className="section-heading-row mb-10">
            <div>
              <p className="eyebrow text-olive">The good finds</p>
              <h2 className="section-heading mt-3">
                Equipment worth{" "}
                <span className="text-olive">a closer look.</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground">
                Explore recently approved gear from owners in the Gearshare
                community.
              </p>
            </div>
            <Link
              href="/equipment"
              className="hidden items-center gap-2 rounded-full border border-ink/15 px-5 py-3 text-xs font-bold text-ink sm:inline-flex"
            >
              See all equipment <ArrowRight size={16} />
            </Link>
          </div>

          {featured.length ? (
            <motion.div
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              initial="hidden"
              whileInView="visible"
              viewport={{
                once: true,
                amount: 0.15,
              }}
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.1,
                  },
                },
              }}
            >
              {featured.slice(0, 6).map((item, index) => (
                <motion.div
                  key={item.id}
                  variants={{
                    hidden: {
                      opacity: 0,
                      y: 24,
                    },
                    visible: {
                      opacity: 1,
                      y: 0,
                    },
                  }}
                  transition={{
                    duration: 0.45,
                    ease: "easeOut",
                  }}
                >
                  <EquipmentCard item={item} index={index} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/20 bg-white/70 px-6 py-12 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-lime/50 text-forest">
                <Wrench size={22} />
              </span>
              <h3 className="mt-4 font-heading text-xl font-extrabold">
                The first good find is just around the corner.
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                Approved listings will appear here as equipment owners add their
                gear.
              </p>
              <Link
                href="/register"
                className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-forest"
              >
                Become an equipment owner <ArrowUpRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="section-space">
        <div className="container-shell grid items-center gap-14 lg:grid-cols-2">
          <div className="relative order-2 lg:order-1">
            <div className="relative aspect-[1.12/1] overflow-hidden rounded-[30px] bg-[#d7ded3]">
              <Image
                src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=90&fit=crop"
                alt="Construction worker using professional machinery"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-4 max-w-[220px] rounded-2xl bg-lime p-5 text-forest shadow-card sm:-right-8">
              <p className="font-heading text-3xl font-extrabold tracking-[-0.06em]">
                Use more.
              </p>
              <p className="mt-1 text-xs font-semibold leading-5 text-forest/70">
                Buy less. Make better use of what already exists.
              </p>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="eyebrow text-olive">Why Gearshare</p>
            <h2 className="section-heading mt-3">
              Less buying.
              <br />
              <span className="text-olive">More doing.</span>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-muted-foreground">
              The best equipment is the equipment that gets used. Gearshare
              makes it easier to find dependable gear nearby, while helping
              owners earn from what they already have.
            </p>
            <div className="mt-8 space-y-5">
              {[
                [
                  ShieldCheck,
                  "Thoughtful listings",
                  "Equipment goes through an approval step before customers see it.",
                ],
                [
                  Wrench,
                  "Made for real work",
                  "Daily, weekly and monthly rental options fit the job, not the other way around.",
                ],
                [
                  CarFront,
                  "Closer to what you need",
                  "Discover equipment from local owners and spend less time searching.",
                ],
              ].map(([Icon, title, body]) => {
                const FeatureIcon = Icon as typeof ShieldCheck;
                return (
                  <div key={title as string} className="flex gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sand text-forest">
                      <FeatureIcon size={20} />
                    </span>
                    <div>
                      <h3 className="text-sm font-extrabold">
                        {title as string}
                      </h3>
                      <p className="mt-1 text-xs leading-6 text-muted-foreground">
                        {body as string}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-forest py-20 text-white sm:py-24">
        <div className="container-shell">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-lime">Straightforward by design</p>
              <h2 className="section-heading mt-3 max-w-xl text-white">
                From looking to <span className="text-lime">doing.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-7 text-white/60">
              A simple process makes more room for the part that matters:
              getting the work done.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              [
                "01",
                "Find the right gear",
                "Search equipment by category, location and rental price.",
              ],
              [
                "02",
                "Send a rental request",
                "Choose your dates, quantity and delivery details.",
              ],
              [
                "03",
                "Get to work",
                "Coordinate with the owner and make your project happen.",
              ],
            ].map(([number, title, body], index) => (
              <motion.div
                key={number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="rounded-2xl border border-white/10 bg-white/[0.045] p-7"
              >
                <span className="font-heading text-4xl font-extrabold tracking-[-0.08em] text-lime/80">
                  {number}
                </span>
                <h3 className="mt-10 font-heading text-xl font-extrabold">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-white/55">{body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-paper">
        <div className="container-shell">
          <div className="mb-10 text-center">
            <p className="eyebrow text-olive">
              Community notes · sample content
            </p>
            <h2 className="section-heading mt-3">
              Made for people <span className="text-olive">who make.</span>
            </h2>
            <p className="mt-3 text-xs text-muted-foreground">
              Illustrative testimonials for the preview — replace with verified
              customer reviews as they are collected.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {reviews.map((review, index) => (
              <motion.article
                key={review.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="flex min-h-[235px] flex-col rounded-2xl border border-ink/10 bg-white p-6"
              >
                <div className="mb-5 text-xs tracking-[0.2em] text-olive">
                  ★★★★★
                </div>
                <p className="flex-1 text-sm leading-7 text-ink/75">
                  “{review.quote}”
                </p>
                <div className="mt-7 flex items-center gap-3 border-t border-ink/10 pt-5">
                  <span className="grid size-9 place-items-center rounded-full bg-lime/50 text-[10px] font-extrabold text-forest">
                    {review.initials}
                  </span>
                  <div>
                    <p className="text-xs font-extrabold">{review.name}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {review.role}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20 sm:pb-24">
        <div className="container-shell">
          <div className="relative overflow-hidden rounded-[30px] bg-lime px-7 py-12 text-forest sm:px-12 sm:py-16">
            <div className="absolute -right-12 -top-28 size-80 rounded-full border-[48px] border-forest/5" />
            <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div>
                <p className="eyebrow text-forest/65">
                  Have gear? Have a good idea?
                </p>
                <h2 className="mt-3 max-w-xl font-heading text-4xl font-extrabold leading-[1.04] tracking-[-0.065em] sm:text-5xl">
                  Put your equipment to work.
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-7 text-forest/70">
                  Share your listing with a community that values good tools and
                  the work they make possible.
                </p>
              </div>
              <Link
                href="/register"
                className="btn-dark inline-flex h-12 shrink-0 items-center gap-2 rounded-full px-7 text-sm font-bold"
              >
                List your equipment <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
