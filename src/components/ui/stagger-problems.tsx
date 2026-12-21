"use client";
​
import React, { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
​
const SQRT_5000 = Math.sqrt(5000);
​
export interface ProblemStatement {
  number: number;
  title: string;
  description: string;
  sponsor?: string;
}
​
interface InternalProblemItem extends ProblemStatement {
  tempId: number;
}
​
interface ProblemCardProps {
  position: number;
  problem: InternalProblemItem;
  handleMove: (steps: number) => void;
  cardSize: number;
}
​
const ProblemCard: React.FC<ProblemCardProps> = ({
  position,
  problem,
  handleMove,
  cardSize,
}) => {
  const isCenter = position === 0;
  const formattedNumber = String(problem.number).padStart(2, "0");
​
  return (
    <article
      role="button"
      tabIndex={isCenter ? 0 : -1}
      aria-label={`Problem ${formattedNumber}: ${problem.title}`}
      aria-current={isCenter ? "true" : undefined}
      onClick={() => {
        if (!isCenter) handleMove(position);
      }}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !isCenter) {
          e.preventDefault();
          handleMove(position);
        }
      }}
      className={cn(
        "absolute left-1/2 top-1/2 flex flex-col justify-between border-2 p-6 sm:p-8 select-none transition-all duration-500 ease-in-out",
        isCenter
          ? "z-10 cursor-default bg-[#d8ff3e] text-[#101010] border-[#d8ff3e]"
          : "z-0 cursor-pointer bg-[#1d1d1d] text-[#f6f6f4] border-white/15 hover:border-[#d8ff3e]/50 hover:bg-[#242424]"
      )}
      style={{
        width: cardSize,
        height: cardSize,
        clipPath:
          "polygon(50px 0%, calc(100% - 50px) 0%, 100% 50px, 100% 100%, calc(100% - 50px) 100%, 50px 100%, 0 100%, 0 0)",
        transform: `
          translate(-50%, -50%)
          translateX(${(cardSize / 1.48) * position}px)
          translateY(${isCenter ? -56 : position % 2 ? 16 : -16}px)
          rotate(${isCenter ? 0 : position % 2 ? 2.5 : -2.5}deg)
        `,
        boxShadow: isCenter
          ? "0px 8px 0px 4px rgba(216, 255, 62, 0.22)"
          : "0px 0px 0px 0px transparent",
      }}
    >
      {/* Chamfered top-right diagonal crease */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute block origin-top-right rotate-45",
          isCenter ? "bg-[#101010]/30" : "bg-white/15"
        )}
        style={{
          right: -2,
          top: 48,
          width: SQRT_5000,
          height: 2,
        }}
      />
​
      {/* Top row: Terminal icon + Problem kicker */}
      <div>
        <div className="mb-5 flex items-center justify-between pr-8">
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center border",
              isCenter
                ? "border-[#101010]/25 bg-[#101010] text-[#d8ff3e]"
                : "border-white/15 bg-[#141414] text-[#d8ff3e]"
            )}
            style={{
              boxShadow: isCenter
                ? "3px 3px 0px rgba(16, 16, 16, 0.25)"
                : "3px 3px 0px #141414",
            }}
          >
            <Terminal className="h-5 w-5" />
          </span>
​
          <span
            className={cn(
              "font-mono text-xs font-bold tracking-[0.12em] uppercase",
              isCenter ? "text-[#101010]/80" : "text-[#9a9a96]"
            )}
            style={{ fontFamily: "'Space Grotesk', monospace" }}
          >
            PROBLEM {formattedNumber}
          </span>
        </div>
​
        {/* Title */}
        <h3
          className={cn(
            "text-lg sm:text-[1.28rem] font-bold leading-snug tracking-[-0.025em]",
            isCenter ? "text-[#101010]" : "text-[#f6f6f4]"
          )}
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          {problem.title}
        </h3>
​
        {/* Description */}
        <p
          className={cn(
            "mt-3 text-xs sm:text-[0.9rem] leading-relaxed line-clamp-5",
            isCenter ? "text-[#101010]/85" : "text-[#9a9a96]"
          )}
        >
          {problem.description}
        </p>
      </div>
​
      {/* Bottom meta / sponsor footer */}
      <div
        className={cn(
          "mt-4 pt-3 border-t flex items-center justify-between gap-2 text-xs",
          isCenter
            ? "border-[#101010]/15 text-[#101010]/80"
            : "border-white/10 text-[#9a9a96]"
        )}
      >
        {problem.sponsor ? (
          <>
            <span className="truncate">Sponsored by</span>
            <span
              className={cn(
                "shrink-0 rounded-full px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.06em]",
                isCenter
                  ? "bg-[#101010] text-[#d8ff3e]"
                  : "bg-[#d8ff3e]/15 text-[#d8ff3e] border border-[#d8ff3e]/35"
              )}
            >
              {problem.sponsor}
            </span>
          </>
        ) : (
          <span className="font-medium tracking-[0.06em] uppercase opacity-75">
            SynHack &apos;25 · Open Track
          </span>
        )}
      </div>
    </article>
  );
};
​
export interface StaggerProblemsProps {
  problems: ProblemStatement[];
  className?: string;
}
​
function buildInitialOrder(problems: ProblemStatement[]): InternalProblemItem[] {
  if (problems.length === 0) return [];
  const centerIdx = Math.floor(problems.length / 2);
  const split = problems.length - centerIdx;
  const rotated = [...problems.slice(split), ...problems.slice(0, split)];
  return rotated.map((item, idx) => ({
    ...item,
    tempId: idx,
  }));
}
​
export const StaggerProblems: React.FC<StaggerProblemsProps> = ({
  problems,
  className,
}) => {
  const [cardSize, setCardSize] = useState(380);
  const [problemsList, setProblemsList] = useState<InternalProblemItem[]>(() =>
    buildInitialOrder(problems)
  );
​
  useEffect(() => {
    setProblemsList(buildInitialOrder(problems));
  }, [problems]);
​
  const handleMove = useCallback((steps: number) => {
    if (steps === 0) return;
    setProblemsList((prev) => {
      if (prev.length <= 1) return prev;
      const newList = [...prev];
      if (steps > 0) {
        for (let i = steps; i > 0; i--) {
          const item = newList.shift();
          if (!item) return prev;
          newList.push({ ...item, tempId: Math.random() });
        }
      } else {
        for (let i = steps; i < 0; i++) {
          const item = newList.pop();
          if (!item) return prev;
          newList.unshift({ ...item, tempId: Math.random() });
        }
      }
      return newList;
    });
  }, []);
​
  useEffect(() => {
    const updateSize = () => {
      const { matches } = window.matchMedia("(min-width: 640px)");
      setCardSize(matches ? 380 : 300);
    };
​
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);
​
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handleMove(-1);
      if (e.key === "ArrowRight") handleMove(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleMove]);
​
  if (problemsList.length === 0) return null;
​
  const centerIdx = Math.floor(problemsList.length / 2);
  const activeProblem = problemsList[centerIdx];
​
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-[28px] border border-white/10 bg-[#141414]",
        className
      )}
      style={{ height: 610 }}
      aria-roledescription="carousel"
      aria-label="SynHack Problem Statements"
    >
      {/* Subtle ambient lime glow behind the active card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(216, 255, 62, 0.12), transparent 52%)",
        }}
      />
​
      {problemsList.map((problem, index) => {
        const position = index - centerIdx;
        return (
          <ProblemCard
            key={problem.tempId}
            problem={problem}
            handleMove={handleMove}
            position={position}
            cardSize={cardSize}
          />
        );
      })}
​
      {/* Bottom controls: Prev / Counter / Next */}
      <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3">
        <button
          type="button"
          onClick={() => handleMove(-1)}
          className={cn(
            "flex h-14 w-14 items-center justify-center border-2 transition-colors",
            "bg-[#1d1d1d] text-[#f6f6f4] border-white/15 hover:bg-[#d8ff3e] hover:text-[#101010] hover:border-[#d8ff3e]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8ff3e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414]"
          )}
          aria-label="Previous problem statement"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
​
        <span
          className="min-w-[74px] text-center text-xs font-bold tracking-[0.14em] text-[#9a9a96] tabular-nums"
          style={{ fontFamily: "'Space Grotesk', monospace" }}
          aria-live="polite"
        >
          {String(activeProblem.number).padStart(2, "0")} /{" "}
          {String(problemsList.length).padStart(2, "0")}
        </span>
​
        <button
          type="button"
          onClick={() => handleMove(1)}
          className={cn(
            "flex h-14 w-14 items-center justify-center border-2 transition-colors",
            "bg-[#1d1d1d] text-[#f6f6f4] border-white/15 hover:bg-[#d8ff3e] hover:text-[#101010] hover:border-[#d8ff3e]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8ff3e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414]"
          )}
          aria-label="Next problem statement"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};