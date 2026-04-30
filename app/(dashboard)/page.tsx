'use client';
import { CalendarCheck, FileText, MapPin, Megaphone } from 'lucide-react';
import { motion, Variants } from 'framer-motion';

const timeline = [
  {
    title: 'Registration window',
    detail: 'Confirm eligibility, apply for voter registration, and check that your name appears on the voter list.',
    icon: FileText,
    status: 'Prepare',
  },
  {
    title: 'Candidate and campaign period',
    detail: 'Review official candidate information and follow election authority updates about rules and deadlines.',
    icon: Megaphone,
    status: 'Follow',
  },
  {
    title: 'Polling day',
    detail: 'Go to your assigned polling station with accepted identification and follow the instructions from polling staff.',
    icon: MapPin,
    status: 'Vote',
  },
  {
    title: 'Counting and results',
    detail: 'Votes are counted by officials, reconciled, and announced through official channels.',
    icon: CalendarCheck,
    status: 'Track',
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

export default function HomeTimelinePage() {
  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-10 text-center"
      >
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-white drop-shadow-lg">Election Timeline</h1>
        <p className="text-purple-200 text-lg max-w-2xl mx-auto">A practical view of the main stages voters usually need to track.</p>
      </motion.div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid gap-5"
      >
        {timeline.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.article 
              variants={itemVariants}
              key={item.title} 
              className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row gap-5 items-start relative overflow-hidden group"
            >
              {/* Subtle hover background highlight */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="w-14 h-14 bg-white/10 border border-white/20 text-purple-300 rounded-xl flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-300">
                <Icon size={26} />
              </div>
              
              <div className="min-w-0 z-10">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-purple-300">Step {index + 1}</span>
                  <span className="text-xs rounded-full border border-white/20 bg-white/5 px-3 py-1 text-purple-100 backdrop-blur-sm">{item.status}</span>
                </div>
                <h2 className="text-xl font-bold text-white mb-2">{item.title}</h2>
                <p className="text-purple-100/80 leading-relaxed">{item.detail}</p>
              </div>
            </motion.article>
          );
        })}
      </motion.div>
    </div>
  );
}
