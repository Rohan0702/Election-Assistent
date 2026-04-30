'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const terms = [
  ['Electoral Roll', 'The official list of people registered to vote in a specific area.'],
  ['Polling Station', 'The place assigned to voters for casting their ballots.'],
  ['Constituency', 'An electoral area represented by one or more elected officials.'],
  ['Model Code of Conduct', 'Guidelines for candidates and parties during an election period.'],
  ['Postal Ballot', 'A ballot sent and returned by mail where the law allows it.'],
  ['Counting Center', 'A secured place where ballots or vote records are counted.'],
  ['Voter ID', 'A document accepted by officials to confirm a voter identity.'],
  ['Election Commission', 'The public authority responsible for running and supervising elections.'],
];

export default function GlossaryPage() {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return terms;
    return terms.filter(([term, definition]) => `${term} ${definition}`.toLowerCase().includes(needle));
  }, [query]);

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 text-center"
      >
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-white drop-shadow-lg">Election Glossary</h1>
        <p className="text-purple-200 text-lg">Search common election terms and process words.</p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-panel rounded-2xl p-6 md:p-8"
      >
        <label className="relative block mb-8 max-w-2xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-300" size={20} />
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search terms..."
            className="glass-input pl-12 pr-4 py-4 rounded-xl w-full text-base font-medium"
          />
        </label>

        <motion.div 
          layout
          className="grid gap-5 md:grid-cols-2"
        >
          <AnimatePresence>
            {filtered.map(([term, definition], i) => (
              <motion.article 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                key={term} 
                className="p-5 glass-card rounded-xl group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <h2 className="font-bold text-xl text-white mb-2">{term}</h2>
                <p className="text-purple-100/80 leading-relaxed">{definition}</p>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-16 text-center text-purple-300 text-lg font-medium"
          >
            No matching terms found for "<span className="text-white">{query}</span>".
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
