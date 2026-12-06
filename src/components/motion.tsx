import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Cross-fades between icons when `swapKey` changes (copy → check, eye → eye-slash).
 * The outgoing icon shrinks and turns away while the new one pops in.
 */
export function SwapIcon({ swapKey, children }: { swapKey: string; children: ReactNode }) {
    return (
        <span className="relative inline-flex items-center justify-center">
            <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                    key={swapKey}
                    className="inline-flex"
                    initial={{ opacity: 0, scale: 0.4, rotate: -45 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.4, rotate: 45 }}
                    transition={{ type: "spring", stiffness: 520, damping: 28 }}
                >
                    {children}
                </motion.span>
            </AnimatePresence>
        </span>
    );
}

/** Swaps text labels with a short vertical slide, e.g. "Copy phrase" → "Copied". */
export function SwapText({ swapKey, children }: { swapKey: string; children: ReactNode }) {
    return (
        <span className="relative inline-flex overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                    key={swapKey}
                    className="inline-block"
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-100%", opacity: 0 }}
                    transition={{ duration: 0.22, ease: EASE }}
                >
                    {children}
                </motion.span>
            </AnimatePresence>
        </span>
    );
}

/** Wraps a routed page. Pair with <AnimatePresence mode="wait"> keyed on the route. */
export function PageTransition({ children }: { children: ReactNode }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={{ duration: 0.38, ease: EASE }}
        >
            {children}
        </motion.div>
    );
}

const SCRAMBLE_POOL = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

/**
 * Renders `text`, briefly scrambling it into place on mount (or whenever `text` changes).
 * Unlike DecryptedText it renders a plain string, so long keys still wrap with `break-all`.
 */
export function ScrambleText({ text, duration = 420, className }: { text: string; duration?: number; className?: string }) {
    const [shown, setShown] = useState(text);
    const reduce = typeof window !== "undefined" && (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

    useEffect(() => {
        if (reduce) return;
        let frame = 0;
        const start = performance.now();
        const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const settled = Math.floor(progress * text.length);
            let out = text.slice(0, settled);
            for (let i = settled; i < text.length; i++) {
                out += SCRAMBLE_POOL[(Math.random() * SCRAMBLE_POOL.length) | 0];
            }
            setShown(out);
            if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [text, duration, reduce]);

    return <span className={className}>{reduce ? text : shown}</span>;
}
