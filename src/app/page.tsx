'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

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
    <div className="min-h-screen bg-[var(--background)] flex items-center justify-center px-4">
      <motion.div
        className="max-w-2xl mx-auto text-center space-y-8"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.h1
          className="text-5xl md:text-6xl font-bold tracking-tight text-[var(--foreground)]"
          variants={item}
        >
          MindShelf
        </motion.h1>

        <motion.p
          className="text-lg text-[var(--muted)] max-w-md mx-auto"
          variants={item}
        >
          Transform your messy bookmarks into an AI-organized digital brain.
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center"
          variants={item}
        >
          <Link
            href="/login"
            className="px-8 py-3 rounded-full bg-[var(--foreground)] text-[var(--background)] font-medium hover:opacity-80"
          >
            Login
          </Link>
          <Link
            href="/dashboard"
            className="px-8 py-3 rounded-full border border-[var(--border)] text-[var(--foreground)] font-medium hover:bg-[var(--card)]"
          >
            My Shelf
          </Link>
        </motion.div>

        <motion.p
          className="text-sm text-[var(--muted)]"
          variants={item}
        >
          On mobile, use &quot;Share → MindShelf&quot; to add links.
        </motion.p>
      </motion.div>
    </div>
  );
}
