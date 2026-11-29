import { motion } from "framer-motion";
import { usePortfolioData } from "../utils/usePortfolioData";
import { Skeleton } from "../components/Skeleton";
import { useIsMobile } from "../utils/useIsMobile";

export function AboutSection() {
  const isMobile = useIsMobile();
  const { data, isLoading } = usePortfolioData();

  return (
    <section id="about" className="py-20 lg:py-0 px-6 lg:px-12 xl:px-24 w-full">
      <div className="max-w-2xl mx-auto lg:mx-0 flex flex-col justify-center h-full">

        <div className="flex flex-col gap-12">
          {/* Bio */}
          {isLoading ? (
            <div className="space-y-6">
              <div className="space-y-2.5 flex flex-col items-center lg:items-start">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-11/12" />
                <Skeleton className="h-5 w-4/5" />
              </div>
              <div className="space-y-2.5 flex flex-col items-center lg:items-start">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-10/12" />
                <Skeleton className="h-5 w-3/4" />
              </div>
            </div>
          ) : (
            <motion.div
              initial={isMobile ? false : { opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.5 }}
              className="prose prose-neutral prose-lg max-w-none text-neutral-600 dark:text-neutral-400 text-center lg:text-left"
            >
              {data.about.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={index < data.about.paragraphs.length - 1 ? "mb-6" : undefined}
                >
                  {paragraph}
                </p>
              ))}
            </motion.div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            {isLoading
              ? Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="bg-white dark:bg-[#111111] p-6 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-sm dark:shadow-none flex flex-col items-center lg:items-start"
                  >
                    <Skeleton className="h-9 w-20 mb-2" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                ))
              : data.about.stats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={isMobile ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="bg-white dark:bg-[#111111] p-6 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-sm dark:shadow-none hover:shadow-md hover:border-teal-100 dark:hover:border-teal-900 transition-all group text-center lg:text-left"
                  >
                    <h4 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2 transition-colors">
                      {stat.value}
                    </h4>
                    <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{stat.label}</p>
                  </motion.div>
                ))}
          </div>
        </div>
      </div>
    </section>
  );
}
