'use client';

import { motion } from 'framer-motion';
import { Twitter, Youtube, MessageCircle } from 'lucide-react';

export default function Footer() {
    return (
        <motion.footer
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-auto border-t border-[var(--border)] bg-[var(--background)]"
        >
            <div className="max-w-6xl mx-auto px-6 py-8">
                {/* Social Links */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-[var(--muted)]">Follow Us:</span>
                        <a
                            href="#"
                            className="w-10 h-10 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--foreground)] transition"
                        >
                            <Twitter size={18} />
                        </a>
                        <a
                            href="#"
                            className="w-10 h-10 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--foreground)] transition"
                        >
                            <Youtube size={18} />
                        </a>
                        <a
                            href="#"
                            className="w-10 h-10 rounded-full border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--foreground)] transition"
                        >
                            <MessageCircle size={18} />
                        </a>
                    </div>
                    <button className="px-4 py-2 rounded-full border border-[var(--border)] text-sm text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--foreground)] transition">
                        Contact Us
                    </button>
                </div>

                {/* Disclaimer */}
                <p className="text-xs text-center text-[var(--muted)]">
                    MindShelf is an AI-powered bookmark organizer. Content is provided as-is without any guarantees.
                </p>
            </div>
        </motion.footer>
    );
}
