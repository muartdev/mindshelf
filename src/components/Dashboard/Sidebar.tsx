'use client';

import { motion } from 'framer-motion';
import {
    Inbox,
    LayoutGrid,
    Trash2,
    Hash,
    Twitter,
    Youtube,
    Globe,
    Instagram,
    Plus
} from 'lucide-react';
import { Platform } from '@/types';

interface Props {
    activePlatform: Platform | 'all';
    setActivePlatform: (platform: Platform | 'all') => void;
}

export default function Sidebar({ activePlatform, setActivePlatform }: Props) {
    const menuItems = [
        { id: 'all', label: 'All Bookmarks', icon: <LayoutGrid size={18} /> },
        { id: 'unsorted', label: 'Unsorted', icon: <Inbox size={18} /> },
        { id: 'trash', label: 'Trash', icon: <Trash2 size={18} /> },
    ];

    const collections = [
        { id: 'twitter', label: 'Twitter', icon: <Twitter size={16} /> },
        { id: 'youtube', label: 'Youtube', icon: <Youtube size={16} /> },
        { id: 'instagram', label: 'Instagram', icon: <Instagram size={16} /> },
        { id: 'web', label: 'Web Pages', icon: <Globe size={16} /> },
    ];

    return (
        <aside className="w-64 h-[calc(100vh-60px)] border-r border-[var(--border)] bg-[var(--card)] flex flex-col sticky top-[60px]">
            <div className="p-4">
                <button className="w-full flex items-center justify-center gap-2 bg-[var(--foreground)] text-[var(--background)] py-2.5 rounded-lg font-medium hover:opacity-90 transition shadow-sm mb-6">
                    <Plus size={18} /> Add Bookmark
                </button>

                <div className="space-y-1">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActivePlatform(item.id === 'all' ? 'all' : 'all')} // Placeholder logic
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition ${activePlatform === item.id
                                    ? 'bg-[var(--border)] text-[var(--foreground)] font-medium'
                                    : 'text-[var(--muted)] hover:bg-[var(--background)] hover:text-[var(--foreground)]'
                                }`}
                        >
                            {item.icon}
                            {item.label}
                        </button>
                    ))}
                </div>

                <div className="mt-8">
                    <h3 className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider px-3 mb-2">Collections</h3>
                    <div className="space-y-1">
                        {collections.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActivePlatform(item.id as Platform)}
                                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition ${activePlatform === item.id
                                        ? 'bg-[var(--border)] text-[var(--foreground)] font-medium'
                                        : 'text-[var(--muted)] hover:bg-[var(--background)] hover:text-[var(--foreground)]'
                                    }`}
                            >
                                {item.icon}
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mt-8">
                    <h3 className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider px-3 mb-2">Tags</h3>
                    <div className="px-3">
                        <div className="flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer py-1">
                            <Hash size={14} /> design
                        </div>
                        <div className="flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer py-1">
                            <Hash size={14} /> inspiration
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-auto p-4 border-t border-[var(--border)]">
                <div className="text-xs text-[var(--muted)]">Storage used: 12%</div>
                <div className="w-full h-1 bg-[var(--border)] rounded-full mt-2">
                    <div className="w-[12%] h-full bg-[var(--foreground)] rounded-full"></div>
                </div>
            </div>
        </aside>
    );
}
