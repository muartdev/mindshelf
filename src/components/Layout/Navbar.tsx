'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';

export default function Navbar() {
    return (
        <motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="sticky top-0 z-50 bg-[var(--background)] border-b border-[var(--border)]"
        >
            <div className="max-w-[1920px] mx-auto px-6 py-3 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-3">
                    <Image src="/logo.png" alt="MindShelf Logo" width={32} height={32} />
                    <span className="font-semibold text-xl text-[var(--foreground)] tracking-tight">MindShelf</span>
                </Link>

                {/* Right Side */}
                <div className="flex items-center gap-4">
                    <Link
                        href="/login"
                        className="text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] transition"
                    >
                        Sign In
                    </Link>
                    <Link
                        href="/dashboard"
                        className="px-4 py-2 bg-[var(--foreground)] text-[var(--background)] rounded-lg text-sm font-medium hover:opacity-90 transition"
                    >
                        Go to App
                    </Link>
                </div>
            </div>
        </motion.nav>
    );
}
