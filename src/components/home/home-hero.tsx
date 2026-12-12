"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Check, ShieldCheck } from "lucide-react";

export function HomeHero() {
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
              <span className="size-2 rounded-full bg-lime" />
              The smarter way to get equipped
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
    </>
  );
}
