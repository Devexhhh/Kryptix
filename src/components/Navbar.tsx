import { useState } from "react";
import { List, Trash, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { EASE, SwapIcon } from "./motion";
import { Logo } from "./Logo";
import type { Route } from "@/hooks/useHashRoute";

export const GITHUB_URL = "https://github.com/Devexhhh";

const SECTIONS = [
    { id: "how", label: "How it works" },
    { id: "paths", label: "Derivation" },
    { id: "security", label: "Security" },
    { id: "faq", label: "FAQ" },
];

interface NavbarProps {
    route: Route;
    navigate: (to: Route) => void;
    onClearAll: () => void;
    hasSavedData: boolean;
}

export const NavbarComponent = ({ route, navigate, onClearAll, hasSavedData }: NavbarProps) => {
    const [showConfirm, setShowConfirm] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleClear = () => {
        if (showConfirm) {
            onClearAll();
            setShowConfirm(false);
            setMobileMenuOpen(false);
        } else {
            setShowConfirm(true);
            setTimeout(() => setShowConfirm(false), 3000);
        }
    };

    const goToSection = (id: string) => {
        setMobileMenuOpen(false);
        const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
        if (route !== "home") {
            navigate("home");
            setTimeout(scroll, 520); // after the page transition
        } else {
            scroll();
        }
    };

    const clearButton = hasSavedData && (
        <button
            onClick={handleClear}
            className={`flex items-center gap-2 text-xs px-3 py-1.5 border transition-colors cursor-pointer ${showConfirm
                ? "border-red-500/50 text-red-400 bg-red-500/10"
                : "border-line text-muted hover:border-red-500/30 hover:text-red-400"
                }`}
        >
            <Trash className="w-3.5 h-3.5" />
            {showConfirm ? "Click again to clear" : "Clear session"}
        </button>
    );

    return (
        <header className="border-b border-line bg-black/70 backdrop-blur-md sticky top-0 z-50">
            <div className="rail px-4 sm:px-8">
                <div className="flex items-center justify-between h-14">
                    <button onClick={() => navigate("home")} className="flex items-center gap-2.5 cursor-pointer" aria-label="Kryptix home">
                        <Logo />
                        <span className="text-[15px] font-semibold text-white tracking-tight">Kryptix</span>
                    </button>

                    <nav className="hidden md:flex items-center gap-7" aria-label="Sections">
                        {SECTIONS.map((s) => (
                            <button
                                key={s.id}
                                onClick={() => goToSection(s.id)}
                                className="text-sm text-muted hover:text-white transition-colors cursor-pointer"
                            >
                                {s.label}
                            </button>
                        ))}
                        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-sm text-muted hover:text-white transition-colors">
                            GitHub
                        </a>
                    </nav>

                    <div className="hidden md:flex items-center gap-3">
                        {route === "app" ? (
                            <>
                                <span className="flex items-center gap-2 text-xs text-muted">
                                    <span className="w-1.5 h-1.5 rounded-full bg-safe" />
                                    Offline-capable
                                </span>
                                {clearButton}
                            </>
                        ) : (
                            <button
                                onClick={() => navigate("app")}
                                className="text-sm font-medium bg-white text-black px-4 py-1.5 hover:bg-zinc-200 transition-colors cursor-pointer"
                            >
                                {hasSavedData ? "Resume session" : "Open generator"}
                            </button>
                        )}
                    </div>

                    <button
                        onClick={() => setMobileMenuOpen((v) => !v)}
                        className="md:hidden p-1.5 text-zinc-400 hover:text-white transition-colors"
                        aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={mobileMenuOpen}
                    >
                        <SwapIcon swapKey={mobileMenuOpen ? "close" : "open"}>
                            {mobileMenuOpen ? <X weight="bold" className="w-5 h-5" /> : <List weight="bold" className="w-5 h-5" />}
                        </SwapIcon>
                    </button>
                </div>
            </div>

            <AnimatePresence>
            {mobileMenuOpen && (
                <motion.div
                    className="md:hidden border-t border-line bg-black overflow-hidden"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: EASE }}
                >
                    <div className="px-4 py-3 flex flex-col">
                        {SECTIONS.map((s) => (
                            <button
                                key={s.id}
                                onClick={() => goToSection(s.id)}
                                className="text-left py-2.5 text-sm text-zinc-400 hover:text-white border-b border-white/[0.05]"
                            >
                                {s.label}
                            </button>
                        ))}
                        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="py-2.5 text-sm text-zinc-400 hover:text-white border-b border-white/[0.05]">
                            GitHub
                        </a>
                        {route === "home" ? (
                            <button
                                onClick={() => { setMobileMenuOpen(false); navigate("app"); }}
                                className="mt-3 text-sm font-medium bg-white text-black px-4 py-2.5"
                            >
                                {hasSavedData ? "Resume session" : "Open generator"}
                            </button>
                        ) : (
                            <div className="mt-3">{clearButton}</div>
                        )}
                    </div>
                </motion.div>
            )}
            </AnimatePresence>
        </header>
    );
};
