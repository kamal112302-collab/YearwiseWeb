import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight, MessageSquareText, Snowflake } from "lucide-react";
import { cn } from "~/lib/utils";

export type SeasonPackageCardProps = {
  title: string;
  subtitle: string;
  priceLabel: string;
  priceNote?: string;
  imageUrl: string;
  href?: string;
  ctaLabel?: string;
  featured?: boolean;
  active?: boolean;
  custom?: boolean;
  highlights?: string[];
  onActivate?: () => void;
  className?: string;
};

export function SeasonPackageCard({
  title,
  subtitle,
  priceLabel,
  priceNote = "+ tax / season",
  imageUrl,
  href = "/contact",
  ctaLabel = "Book plan",
  featured = false,
  active,
  custom = false,
  highlights,
  onActivate,
  className,
}: SeasonPackageCardProps) {
  const isActive = active ?? featured;
  const CtaIcon = custom ? MessageSquareText : Snowflake;

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      onHoverStart={onActivate}
      onFocus={onActivate}
      className={cn(
        "relative isolate flex h-72 w-full items-end overflow-hidden rounded-2xl p-5 text-white transition-[box-shadow,transform] duration-300 sm:p-6",
        isActive ? "scale-[1.02] ring-2 ring-brand-mint ring-offset-2 ring-offset-brand-navy" : "ring-1 ring-white/10",
        custom && !isActive && "ring-white/25",
        className,
      )}
    >
      <div className="absolute inset-0 -z-10">
        <img
          src={imageUrl}
          alt={`${title} snow removal package`}
          width={900}
          height={600}
          className={cn("h-full w-full object-cover transition-transform duration-500", isActive && "scale-105")}
          loading="lazy"
        />
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-300",
            "bg-gradient-to-t from-brand-navy via-brand-navy/80 to-brand-navy/40",
            isActive ? "opacity-0" : "opacity-100",
          )}
        />
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-300",
            "bg-gradient-to-t from-brand-navy via-brand-navy/75 to-brand-green/35",
            isActive ? "opacity-100" : "opacity-0",
          )}
        />
      </div>

      <div className="flex w-full flex-col">
        <motion.p
          variants={itemVariants}
          className={cn(
            "text-xs font-semibold tracking-wide transition-colors duration-300",
            isActive ? "text-brand-mint" : "text-white/70",
          )}
        >
          {subtitle}
        </motion.p>
        <motion.h3 variants={itemVariants} className="mt-1.5 text-lg font-semibold leading-tight sm:text-xl">
          {title}
        </motion.h3>

        {custom ? (
          <motion.div variants={itemVariants} className="mt-3">
            <p className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              {priceLabel}
            </p>
            {highlights?.length ? (
              <p className="mt-1 text-xs font-medium leading-snug text-white/80">{highlights.join(", ")}</p>
            ) : (
              <p className="mt-1 text-xs font-medium text-white/75">{priceNote}</p>
            )}
          </motion.div>
        ) : (
          <motion.div variants={itemVariants} className="mt-3 flex flex-wrap items-baseline gap-x-2">
            <p className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">{priceLabel}</p>
            <p className="whitespace-nowrap text-xs font-medium text-white/75">{priceNote}</p>
          </motion.div>
        )}

        <motion.div variants={itemVariants} className="mt-4">
          <Link
            to={href}
            className={cn(
              "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
              isActive
                ? "bg-brand-mint text-brand-navy hover:bg-white"
                : "bg-white/20 text-white backdrop-blur-sm hover:bg-white/30",
            )}
          >
            <CtaIcon className="size-4" aria-hidden />
            {ctaLabel}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
}
