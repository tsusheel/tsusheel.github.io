import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { portfolioData } from "../data/portfolio";
import { usePortfolioData } from "../utils/usePortfolioData";
import { Skeleton } from "../components/Skeleton";
import { downloadResume, openResume, RESUME_URL } from "../utils/resume";

export function HeroSection() {
  const { data, isLoading } = usePortfolioData();
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
  };

  return (
    <section id="home" className="py-20 lg:py-0 px-6 lg:px-12 xl:px-24">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col items-center lg:items-start text-center lg:text-left max-w-2xl mx-auto lg:mx-0"
      >
        <motion.div variants={itemVariants} className="mb-8">
          <div className="w-40 h-40 md:w-56 md:h-56 mx-auto lg:mx-0 rounded-full overflow-hidden border-4 border-white dark:border-[#0A0A0A] shadow-xl shadow-neutral-200/50 dark:shadow-none relative z-10 bg-white dark:bg-[#0A0A0A]">
            <img
              src={portfolioData.hero.avatar}
              alt="Sushil Thakur Portrait"
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>

        <motion.h1
          variants={itemVariants}
          className="text-5xl md:text-6xl xl:text-7xl font-extrabold tracking-tight text-neutral-900 dark:text-white mb-6 text-balance"
        >
          Hi, I'm <span className="md:whitespace-nowrap">{portfolioData.hero.name}</span>
        </motion.h1>

        {isLoading ? (
          <motion.div variants={itemVariants} className="mb-8 w-full max-w-xl space-y-2.5 flex flex-col items-center lg:items-start">
            <Skeleton className="h-5 md:h-6 w-11/12" />
            <Skeleton className="h-5 md:h-6 w-3/4" />
          </motion.div>
        ) : (
          <motion.p
            variants={itemVariants}
            className="text-lg md:text-xl text-neutral-600 dark:text-neutral-400 mb-8 max-w-xl text-balance"
          >
            {data.heroRole}
          </motion.p>
        )}

        <motion.div variants={itemVariants} className="flex flex-col items-center gap-3">
          <a
            href={RESUME_URL}
            onClick={(e) => {
              e.preventDefault();
              openResume();
            }}
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-3.5 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-full font-medium transition-all flex items-center gap-2 active:scale-95 shadow-md shadow-neutral-900/20 dark:shadow-none"
          >
            <FileText className="w-4 h-4" /> View Resume
          </a>

          <a
            href={RESUME_URL}
            onClick={(e) => {
              e.preventDefault();
              downloadResume();
            }}
            className="text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors px-2"
          >
            Download
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
