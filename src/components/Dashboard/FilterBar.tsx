import { Platform } from '@/types';

interface Props {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activePlatform: Platform | 'all';
  setActivePlatform: (platform: Platform | 'all') => void;
}

/**
 * FilterBar provides search input and platform-based toggle buttons.
 */
export default function FilterBar({
  searchQuery,
  setSearchQuery,
  activePlatform,
  setActivePlatform,
}: Props) {
  const platforms: (Platform | 'all')[] = ['all', 'twitter', 'youtube', 'instagram', 'web'];

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-8 items-center justify-between">
      {/* Search Input */}
      <div className="relative w-full md:w-1/3">
        <input
          type="text"
          placeholder="Search in your shelf..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full p-2 pl-10 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-black"
        />
        <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
      </div>

      {/* Platform Tabs */}
      <div className="flex gap-2 bg-gray-100 p-1 rounded-lg overflow-x-auto w-full md:w-auto">
        {platforms.map((p) => (
          <button
            key={p}
            onClick={() => setActivePlatform(p)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
              activePlatform === p ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}

