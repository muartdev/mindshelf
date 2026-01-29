'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function HomePage() {
  return (
    <div className="min-h-[80vh] bg-[var(--background)] flex items-center justify-center px-4">
      <motion.div
        className="max-w-3xl mx-auto text-center space-y-8"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* Logo Icon */}
        <motion.div variants={item} className="flex justify-center">
          <div className="w-20 h-20 bg-[var(--foreground)] rounded-full flex items-center justify-center shadow-lg">
            <BookOpen className="w-10 h-10 text-[var(--background)]" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--foreground)]"
          variants={item}
        >
          Organize Your Bookmarks
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="text-lg text-[var(--muted)] max-w-lg mx-auto"
          variants={item}
        >
          Transform your messy bookmarks into an AI-organized digital brain. Save links, let MindShelf do the rest.
        </motion.p>

        {/* CTA Button */}
        <motion.div variants={item}>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-4 bg-[var(--foreground)] text-[var(--background)] rounded-full text-lg font-medium hover:opacity-80 transition"
          >
            Start Organizing Now
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
