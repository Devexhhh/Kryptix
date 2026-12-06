import { useState } from "react";
import { generateMnemonic, validateMnemonic, wordlists } from "bip39";
import { AlertTriangle, Check, Copy, Eye, EyeOff, KeyRound, RefreshCw, Upload } from "lucide-react";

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
                            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${mode === m ? "bg-white text-black" : "text-muted hover:text-white"}`}
                        >
                            {m === "generate" ? <KeyRound className="w-3.5 h-3.5" /> : <Upload className="w-3.5 h-3.5" />}
                            {m === "generate" ? "Generate" : "Import"}
                        </button>
                    ))}
                </div>
            </div>

            {mode === "generate" && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex items-center gap-3 text-sm text-muted">
                        <span>Length</span>
                        <div className="flex border border-line">
                            {([12, 24] as const).map((n) => (
                                <button
                                    key={n}
                                    onClick={() => setWordCount(n)}
                                    aria-pressed={wordCount === n}
                                    className={`px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${wordCount === n ? "bg-white/10 text-white" : "hover:text-white"}`}
                                >
                                    {n} words
                                </button>
                            ))}
                        </div>
                    </div>
                    <button
                        onClick={generate}
                        className={`sm:ml-auto flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${confirmReplace ? "bg-red-500/15 text-red-300 border border-red-500/40" : "bg-white text-black hover:bg-zinc-200"}`}
                    >
                        <RefreshCw className="w-4 h-4" />
                        {confirmReplace ? "Replaces phrase and wallets. Click again" : mnemonic ? "Generate new phrase" : "Generate phrase"}
                    </button>
                </div>
            )}

            {mode === "import" && (
                <div className="space-y-3">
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
                        <p className="text-sm text-red-400 flex items-start gap-2" role="alert">
                            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                            {importError}
                        </p>
                    )}
                    <div className="flex justify-end">
                        <button
                            onClick={importPhrase}
                            disabled={!importText.trim()}
                            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${confirmReplace ? "bg-red-500/15 text-red-300 border border-red-500/40" : "bg-white text-black hover:bg-zinc-200"}`}
                        >
                            <Upload className="w-4 h-4" />
                            {confirmReplace ? "Replaces phrase and wallets. Click again" : "Import phrase"}
                        </button>
                    </div>
                </div>
            )}

            {mnemonic && (
                <div className="border border-line">
                    <div className="flex items-start sm:items-center gap-3 px-4 sm:px-5 py-3 border-b border-line bg-amber-500/[0.04]">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
                        <span className="text-sm text-amber-300/90">
                            Never paste this phrase into a website or share it in a message.
                        </span>
                    </div>

                    <div className="relative p-3 sm:p-5">
                        <ol
                            className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 sm:gap-2 transition-[filter] duration-300 ${!revealed ? "blur-md select-none pointer-events-none" : ""}`}
                            aria-hidden={!revealed}
                        >
                            {words.map((word, i) => (
                                <li key={i} className="flex items-center gap-3 border border-white/[0.07] bg-white/[0.02] px-3 sm:px-4 py-2.5">
                                    <span className="text-[11px] text-faint font-mono w-5 shrink-0 tabular-nums">{i + 1}</span>
                                    <span className="font-mono text-sm text-zinc-100">{word}</span>
                                </li>
                            ))}
                        </ol>

                        {!revealed && (
                            <button
                                className="absolute inset-0 flex items-center justify-center cursor-pointer group"
                                onClick={() => setRevealed(true)}
                            >
                                <span className="flex items-center gap-2.5 px-5 py-3 border border-white/20 bg-black/70 backdrop-blur-sm text-sm text-white group-hover:bg-white/10 transition-colors">
                                    <Eye className="w-4 h-4" />
                                    Reveal phrase
                                </span>
                            </button>
                        )}
                    </div>

                    {revealed && (
                        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-line">
                            <span className="text-xs text-faint font-mono">{words.length} words</span>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setRevealed(false)}
                                    className="flex items-center gap-1.5 text-sm text-muted hover:text-white transition-colors px-3 py-2 cursor-pointer"
                                >
                                    <EyeOff className="w-4 h-4" />
                                    Hide
                                </button>
                                <button
                                    onClick={copyPhrase}
                                    className="flex items-center gap-2 text-sm border border-white/15 px-4 py-2 text-zinc-300 hover:text-white hover:border-white/30 transition-colors cursor-pointer"
                                >
                                    {copied ? <Check className="w-4 h-4 text-safe" /> : <Copy className="w-4 h-4" />}
                                    {copied ? <span className="text-safe">Copied</span> : "Copy phrase"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
