'use client';

import { useMemo, useState } from 'react';
import { CheckCircle, CircleAlert, ClipboardCheck } from 'lucide-react';
import { motion, AnimatePresence, Variants } from 'framer-motion';

const questions = [
  { key: 'age', label: 'Are you 18 years or older on election day?' },
  { key: 'citizen', label: 'Are you a citizen eligible to vote in this election?' },
  { key: 'resident', label: 'Do you currently live in the constituency or voting area?' },
  { key: 'registered', label: 'Is your name already on the voter list?' },
] as const;

type Answer = 'yes' | 'no' | '';
type Answers = Record<(typeof questions)[number]['key'], Answer>;

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 }
};

export default function EligibilityPage() {
  const [answers, setAnswers] = useState<Answers>({ age: '', citizen: '', resident: '', registered: '' });

  const result = useMemo(() => {
    if (Object.values(answers).some(answer => !answer)) {
      return { title: 'Answer the questions to see your status', tone: 'neutral', steps: ['Your result will appear here as you complete the checker.'] };
    }

    if (answers.age === 'no' || answers.citizen === 'no') {
      return {
        title: 'You may not be eligible for this election yet',
        tone: 'warning',
        steps: ['Check the exact age and citizenship rules on the official election website.', 'Keep your identity documents ready for future registration.'],
      };
    }

    if (answers.resident === 'no') {
      return {
        title: 'Confirm your voting area before registration',
        tone: 'warning',
        steps: ['Find the constituency linked to your current address.', 'Update your address with the election authority if needed.'],
      };
    }

    if (answers.registered === 'no') {
      return {
        title: 'You look eligible, but still need to register',
        tone: 'action',
        steps: ['Apply for voter registration before the deadline.', 'Track the application and confirm your name appears on the voter list.'],
      };
    }

    return {
      title: 'You look ready to vote',
      tone: 'success',
      steps: ['Confirm your polling station before election day.', 'Carry the ID accepted by your local election authority.'],
    };
  }, [answers]);

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h1 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight text-white drop-shadow-md">Voting Eligibility Checker</h1>
        <p className="text-purple-200">Check the basic steps most voters need before polling day.</p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(18rem,2fr)]">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="glass-panel border-white/20 rounded-2xl p-6 space-y-5 min-w-0"
        >
          {questions.map((question, i) => (
            <motion.div variants={itemVariants} key={question.key} className="flex flex-col gap-3 border-b border-white/10 last:border-b-0 pb-5 last:pb-0">
              <div className="font-medium text-white text-lg">{i + 1}. {question.label}</div>
              <div className="flex gap-3">
                {(['yes', 'no'] as const).map(value => {
                  const isSelected = answers[question.key] === value;
                  return (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      key={value}
                      onClick={() => setAnswers(prev => ({ ...prev, [question.key]: value }))}
                      className={`px-6 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-300 ${
                        isSelected 
                          ? 'bg-purple-600 text-white border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.5)]' 
                          : 'bg-white/5 text-purple-100 hover:bg-white/10 border-white/20'
                      }`}
                    >
                      {value === 'yes' ? 'Yes' : 'No'}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.aside 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card border-white/20 rounded-2xl p-6 h-fit min-w-0 lg:sticky lg:top-6"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={result.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-3 mb-5"
            >
              {result.tone === 'success' ? (
                <CheckCircle className="text-emerald-400 shrink-0" size={28} />
              ) : result.tone === 'neutral' ? (
                <ClipboardCheck className="text-purple-300 shrink-0" size={28} />
              ) : (
                <CircleAlert className="text-amber-400 shrink-0" size={28} />
              )}
              <h2 className="text-xl font-bold text-white leading-tight">{result.title}</h2>
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div 
              key={result.title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {result.steps.map((step, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={step} 
                  className="flex gap-3 text-purple-100/90"
                >
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-purple-400 shrink-0 shadow-[0_0_8px_rgba(192,132,252,0.8)]" />
                  <span className="leading-relaxed">{step}</span>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </motion.aside>
      </div>
    </div>
  );
}
