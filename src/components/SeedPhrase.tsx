import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EASE, ScrambleText, SwapIcon, SwapText } from "./motion";
import { generateMnemonic, validateMnemonic, wordlists } from "bip39";
import { Warning, Check, Copy, Eye, EyeSlash, Key, ArrowsClockwise, TrayArrowUp } from "@phosphor-icons/react";

interface SeedPhraseGeneratorProps {
    mnemonic: string;
    setMnemonic: (m: string) => void;
}

type Mode = "generate" | "import";
const STRENGTH = { 12: 128, 24: 256 } as const;

export const SeedPhraseGenerator = ({ mnemonic, setMnemonic }: SeedPhraseGeneratorProps) => {
    const [revealed, setRevealed] = useState(false);
    const [copied, setCopied] = useState(false);
    const [mode, setMode] = useState<Mode>("generate");
    const [wordCount, setWordCount] = useState<12 | 24>(12);
    const [importText, setImportText] = useState("");
    const [importError, setImportError] = useState<string | null>(null);
    const [confirmReplace, setConfirmReplace] = useState(false);
    const [spins, setSpins] = useState(0);

    const words = mnemonic ? mnemonic.split(" ") : [];

    // Replacing a phrase wipes its derived wallets, so ask twice.
    const guard = (fn: () => void) => {
        if (mnemonic && !confirmReplace) {
            setConfirmReplace(true);
            setTimeout(() => setConfirmReplace(false), 3500);
            return;
        }
        setConfirmReplace(false);
        fn();
    };

    const generate = () =>
        guard(() => {
            setMnemonic(generateMnemonic(STRENGTH[wordCount]));
            setSpins((n) => n + 1);
            setRevealed(false);
        });

    const importPhrase = () => {
        const cleaned = importText.trim().toLowerCase().split(/\s+/).join(" ");
        const count = cleaned ? cleaned.split(" ").length : 0;
        if (![12, 15, 18, 21, 24].includes(count)) {
            setImportError(`A recovery phrase has 12 or 24 words. You entered ${count}.`);
            return;
        }
        const unknown = cleaned.split(" ").find((w) => !wordlists.english.includes(w));
        if (unknown) {
            setImportError(`"${unknown}" isn't in the BIP-39 English word list. Check the spelling.`);
            return;
        }
        if (!validateMnemonic(cleaned)) {
            setImportError("The checksum doesn't match. One of the words is probably wrong or out of order.");
            return;
        }
        guard(() => {
            setMnemonic(cleaned);
            setImportText("");
            setImportError(null);
            setRevealed(false);
            setMode("generate");
        });
    };

    const copyPhrase = () => {
        navigator.clipboard.writeText(mnemonic);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                    <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight">
                        {mnemonic ? "Your recovery phrase" : "Create or import a phrase"}
                    </h2>
                    <p className="text-sm text-muted mt-1 max-w-md">
                        {mnemonic
                            ? "Write it down on paper and keep it offline. Anyone who sees it controls every wallet below."
                            : "Generate a new BIP-39 phrase, or bring one you already have."}
                    </p>
                </div>

                <div className="flex border border-line shrink-0 self-start" role="tablist" aria-label="Phrase source">
                    {(["generate", "import"] as const).map((m) => (
                        <button
                            key={m}
                            role="tab"
                            aria-selected={mode === m}
                            onClick={() => { setMode(m); setImportError(null); }}
                            className={`relative flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium cursor-pointer ${mode === m ? "text-black" : "text-muted hover:text-white"}`}
                        >
                            {mode === m && (
                                <motion.span layoutId="phrase-mode" className="absolute inset-0 bg-white" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
                            )}
                            <span className="relative flex items-center gap-1.5">
                                {m === "generate" ? <Key className="w-3.5 h-3.5" /> : <TrayArrowUp className="w-3.5 h-3.5" />}
                                {m === "generate" ? "Generate" : "Import"}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
            {mode === "generate" && (
                <motion.div
                    key="generate"
                    className="flex flex-col sm:flex-row sm:items-center gap-3"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE }}
                >
                    <div className="flex items-center gap-3 text-sm text-muted">
                        <span>Length</span>
                        <div className="flex border border-line">
                            {([12, 24] as const).map((n) => (
                                <button
                                    key={n}
                                    onClick={() => setWordCount(n)}
                                    aria-pressed={wordCount === n}
                                    className={`relative px-3 py-1.5 font-mono text-xs cursor-pointer ${wordCount === n ? "text-white" : "hover:text-white"}`}
                                >
                                    {wordCount === n && (
                                        <motion.span layoutId="phrase-length" className="absolute inset-0 bg-white/10" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
                                    )}
                                    <span className="relative">{n} words</span>
                                </button>
                            ))}
                        </div>
                    </div>
                    <button
                        onClick={generate}
                        className={`sm:ml-auto flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold cursor-pointer ${confirmReplace ? "bg-red-500/15 text-red-300 border border-red-500/40" : "bg-white text-black hover:bg-zinc-200"}`}
                    >
                        <motion.span
                            className="inline-flex"
                            animate={{ rotate: spins * 360 }}
                            transition={{ type: "spring", stiffness: 140, damping: 16 }}
                        >
                            <ArrowsClockwise weight="bold" className="w-4 h-4" />
                        </motion.span>
                        <SwapText swapKey={confirmReplace ? "confirm" : mnemonic ? "new" : "first"}>
                            {confirmReplace ? "Replaces phrase and wallets. Click again" : mnemonic ? "Generate new phrase" : "Generate phrase"}
                        </SwapText>
                    </button>
                </motion.div>
            )}

            {mode === "import" && (
                <motion.div
                    key="import"
                    className="space-y-3"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE }}
                >
                    <label htmlFor="import-phrase" className="text-sm text-muted">
                        Paste or type your 12 or 24 words, separated by spaces
                    </label>
                    <textarea
                        id="import-phrase"
                        value={importText}
                        onChange={(e) => { setImportText(e.target.value); setImportError(null); }}
                        rows={3}
                        spellCheck={false}
                        autoComplete="off"
                        className="w-full bg-white/[0.02] border border-line focus:border-white/30 outline-none p-3.5 font-mono text-sm text-zinc-200 resize-none placeholder:text-faint"
                        placeholder="word1 word2 word3 …"
                    />
                    {importError && (
                        <motion.p
                            key={importError}
                            className="text-sm text-red-400 flex items-start gap-2"
                            role="alert"
                            initial={{ opacity: 0, x: 0 }}
                            animate={{ opacity: 1, x: [0, -6, 5, -3, 0] }}
                            transition={{ duration: 0.4 }}
                        >
                            <Warning weight="fill" className="w-4 h-4 mt-0.5 shrink-0" />
                            {importError}
                        </motion.p>
                    )}
                    <div className="flex justify-end">
                        <button
                            onClick={importPhrase}
                            disabled={!importText.trim()}
                            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${confirmReplace ? "bg-red-500/15 text-red-300 border border-red-500/40" : "bg-white text-black hover:bg-zinc-200"}`}
                        >
                            <TrayArrowUp className="w-4 h-4" />
                            <SwapText swapKey={confirmReplace ? "confirm" : "import"}>
                                {confirmReplace ? "Replaces phrase and wallets. Click again" : "Import phrase"}
                            </SwapText>
                        </button>
                    </div>
                </motion.div>
            )}
            </AnimatePresence>

            {mnemonic && (
                <motion.div
                    className="border border-line"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                >
                    <div className="flex items-start sm:items-center gap-3 px-4 sm:px-5 py-3 border-b border-line bg-amber-500/[0.04]">
                        <Warning className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
                        <span className="text-sm text-amber-300/90">
                            Never paste this phrase into a website or share it in a message.
                        </span>
                    </div>

                    <div className="relative p-3 sm:p-5">
                        <ol
                            key={mnemonic}
                            className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 sm:gap-2 transition-[filter] duration-300 ${!revealed ? "blur-md select-none pointer-events-none" : ""}`}
                            aria-hidden={!revealed}
                        >
                            {words.map((word, i) => (
                                // Each new phrase deals its words in, one after another
                                <motion.li
                                    key={i}
                                    className="flex items-center gap-3 border border-white/[0.07] bg-white/[0.02] px-3 sm:px-4 py-2.5"
                                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ delay: i * 0.03, duration: 0.32, ease: EASE }}
                                >
                                    <span className="text-[11px] text-faint font-mono w-5 shrink-0 tabular-nums">{i + 1}</span>
                                    {revealed ? (
                                        <ScrambleText text={word} duration={260 + i * 22} className="font-mono text-sm text-zinc-100" />
                                    ) : (
                                        <span className="font-mono text-sm text-zinc-100">{word}</span>
                                    )}
                                </motion.li>
                            ))}
                        </ol>

                        <AnimatePresence>
                            {!revealed && (
                                <motion.button
                                    data-no-press
                                    className="absolute inset-0 flex items-center justify-center cursor-pointer group"
                                    onClick={() => setRevealed(true)}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0, scale: 1.04 }}
                                    transition={{ duration: 0.25 }}
                                >
                                    <span className="flex items-center gap-2.5 px-5 py-3 border border-white/20 bg-black/70 backdrop-blur-sm text-sm text-white group-hover:bg-white/10 group-active:scale-95 transition">
                                        <Eye className="w-[18px] h-[18px] transition-transform duration-300 group-hover:scale-110" />
                                        Reveal phrase
                                    </span>
                                </motion.button>
                            )}
                        </AnimatePresence>
                    </div>

                    <AnimatePresence initial={false}>
                    {revealed && (
                        <motion.div
                            className="flex items-center justify-between gap-2 px-4 sm:px-5 border-t border-line overflow-hidden"
                            initial={{ height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0 }}
                            animate={{ height: "auto", opacity: 1, paddingTop: 12, paddingBottom: 12 }}
                            exit={{ height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0 }}
                            transition={{ duration: 0.28, ease: EASE }}
                        >
                            <span className="text-xs text-faint font-mono">{words.length} words</span>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setRevealed(false)}
                                    className="flex items-center gap-1.5 text-sm text-muted hover:text-white px-3 py-2 cursor-pointer"
                                >
                                    <EyeSlash className="w-4 h-4" />
                                    Hide
                                </button>
                                <button
                                    onClick={copyPhrase}
                                    className="flex items-center gap-2 text-sm border border-white/15 px-4 py-2 text-zinc-300 hover:text-white hover:border-white/30 cursor-pointer"
                                >
                                    <SwapIcon swapKey={copied ? "done" : "copy"}>
                                        {copied ? <Check weight="bold" className="w-4 h-4 text-safe" /> : <Copy className="w-4 h-4" />}
                                    </SwapIcon>
                                    <SwapText swapKey={copied ? "done" : "copy"}>
                                        {copied ? <span className="text-safe">Copied</span> : "Copy phrase"}
                                    </SwapText>
                                </button>
                            </div>
                        </motion.div>
                    )}
                    </AnimatePresence>
                </motion.div>
            )}
        </div>
    );
};
