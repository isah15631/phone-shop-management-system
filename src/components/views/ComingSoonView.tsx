import React from 'react';
import { motion } from 'motion/react';

export const ComingSoonView: React.FC = () => {
  return (
    <div id="blank-coming-soon-container" className="min-h-[60vh] flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="text-center space-y-2"
      >
        <p className="text-zinc-500 font-medium text-sm tracking-widest uppercase">
          Coming Soon
        </p>
      </motion.div>
    </div>
  );
};
