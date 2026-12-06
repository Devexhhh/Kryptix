import { useState } from "react";
import { AnimatePresence, MotionConfig } from "motion/react";
import { IconContext } from "@phosphor-icons/react";
import { PageTransition } from "./components/motion";
import { NavbarComponent, GITHUB_URL } from "./components/Navbar";
import { Logo } from "./components/Logo";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useHashRoute } from "./hooks/useHashRoute";
import { Landing } from "./pages/Landing";
import { Generator } from "./pages/Generator";
import { storageKeys, type ChainId } from "./lib/derive";

const clearWalletStorage = () => {
    (["solana", "ethereum"] as const).forEach((c) => {
        const k = storageKeys(c);
        localStorage.removeItem(k.wallets);
        localStorage.removeItem(k.index);
    });
};

export default function App() {
    const [route, navigate] = useHashRoute();
    const [storedChain, setChain, clearChain] = useLocalStorage<ChainId | null>("kryptix_chain", null);
    const [mnemonic, setMnemonicRaw, clearMnemonic] = useLocalStorage<string>("kryptix_mnemonic", "");
    // Bumped whenever the phrase changes so wallet lists remount and re-read storage.
    const [sessionKey, setSessionKey] = useState(0);
    const chain: ChainId = storedChain ?? "solana";

    /** Wallets belong to a phrase: a new phrase starts with an empty list. */
    const setMnemonic = (m: string) => {
        if (m === mnemonic) return;
        clearWalletStorage();
        setMnemonicRaw(m);
        setSessionKey((k) => k + 1);
    };

    const handleClearAll = () => {
        clearChain();
        clearMnemonic();
        clearWalletStorage();
        setSessionKey((k) => k + 1);
        navigate("home");
    };

    const openApp = (c?: ChainId) => {
        if (c) setChain(c);
        navigate("app");
    };

    const adoptPhrase = (phrase: string) => {
        if (mnemonic && mnemonic !== phrase) {
            const ok = window.confirm("This replaces your saved phrase and removes its wallets from this browser. Continue?");
            if (!ok) return;
        }
        setMnemonic(phrase);
        navigate("app");
    };

    return (
        <MotionConfig reducedMotion="user">
        <IconContext.Provider value={{ weight: "duotone" }}>
        <div className="min-h-screen flex flex-col bg-ink text-paper">
            <NavbarComponent route={route} navigate={navigate} onClearAll={handleClearAll} hasSavedData={!!mnemonic} />

            <div className="flex-1">
                <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0 })}>
                    <PageTransition key={route}>
                        {route === "home" ? (
                            <Landing hasSession={!!mnemonic} openApp={openApp} adoptPhrase={adoptPhrase} />
                        ) : (
                            <Generator chain={chain} setChain={setChain} mnemonic={mnemonic} setMnemonic={setMnemonic} sessionKey={sessionKey} />
                        )}
                    </PageTransition>
                </AnimatePresence>
            </div>

            <footer className="border-t border-line">
                <div className="rail px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
                    <div className="flex items-center gap-2.5">
                        <Logo size={20} />
                        <span>Kryptix, an open-source HD wallet generator</span>
                    </div>
                    <span>
                        Designed and built by{" "}
                        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-zinc-300 hover:text-white font-semibold transition-colors">
                            Devex
                        </a>
                    </span>
                </div>
            </footer>
        </div>
        </IconContext.Provider>
        </MotionConfig>
    );
}
