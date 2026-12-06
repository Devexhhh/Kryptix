import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, ArrowSquareOut, Eye, EyeSlash, QrCode, Trash, Wallet as WalletIcon } from "@phosphor-icons/react";
import type { ChainMeta, DerivedWallet } from "@/lib/derive";
import { EASE, ScrambleText, SwapIcon } from "./motion";

interface WalletCardProps {
    wallet: DerivedWallet;
    position: number;
    chain: ChainMeta;
    /** True for a wallet created during this visit: its address scrambles into place. */
    fresh?: boolean;
    onRemove: () => void;
}

export function WalletCard({ wallet, position, chain, fresh, onRemove }: WalletCardProps) {
    const [revealed, setRevealed] = useState(false);
    const [showQr, setShowQr] = useState(false);
    const [copied, setCopied] = useState<"address" | "key" | null>(null);
    const [confirmRemove, setConfirmRemove] = useState(false);

    const copy = (text: string, field: "address" | "key") => {
        navigator.clipboard.writeText(text);
        setCopied(field);
        setTimeout(() => setCopied(null), 1800);
    };

    const remove = () => {
        if (confirmRemove) return onRemove();
        setConfirmRemove(true);
        setTimeout(() => setConfirmRemove(false), 3000);
    };

    return (
        <article className="relative border border-line hover:border-white/15 transition-colors overflow-hidden">
            {fresh && (
                // One-time sweep of the chain colour across a newly derived wallet
                <motion.span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3"
                    style={{ background: `linear-gradient(90deg, transparent, ${chain.color}22, transparent)` }}
                    initial={{ x: "-100%" }}
                    animate={{ x: "400%" }}
                    transition={{ duration: 1.1, ease: EASE, delay: 0.1 }}
                />
            )}

            <header className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-white/[0.06] bg-white/[0.015]">
                <div className="flex items-center gap-3 min-w-0">
                    <span
                        className="w-7 h-7 flex items-center justify-center text-xs font-semibold border shrink-0 tabular-nums"
                        style={{ borderColor: `${chain.color}40`, color: chain.color, backgroundColor: `${chain.color}12` }}
                    >
                        {position}
                    </span>
                    <span className="text-sm sm:text-base font-semibold text-white">Wallet {position}</span>
                    <code className="hidden sm:block text-xs text-faint font-mono truncate">{wallet.path}</code>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                    <IconButton label={showQr ? "Hide QR code" : "Show address QR code"} onClick={() => setShowQr((v) => !v)} active={showQr}>
                        <QrCode className="w-[18px] h-[18px]" />
                    </IconButton>
                    <a
                        href={chain.explorer(wallet.address)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group p-1.5 text-faint hover:text-zinc-200"
                        title={`Open in ${chain.name} explorer`}
                        aria-label={`Open in ${chain.name} explorer`}
                    >
                        <ArrowSquareOut className="w-[18px] h-[18px] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                    <button
                        onClick={remove}
                        className={`ml-1 flex items-center gap-1.5 p-1.5 text-xs cursor-pointer ${confirmRemove ? "text-red-400" : "text-faint hover:text-red-400"}`}
                        title="Remove wallet"
                        aria-label="Remove wallet"
                    >
                        <motion.span
                            className="inline-flex"
                            animate={confirmRemove ? { rotate: [0, -14, 12, -8, 0] } : { rotate: 0 }}
                            transition={{ duration: 0.45 }}
                        >
                            <Trash weight={confirmRemove ? "fill" : "duotone"} className="w-[18px] h-[18px]" />
                        </motion.span>
                        <AnimatePresence>
                            {confirmRemove && (
                                <motion.span
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: "auto" }}
                                    exit={{ opacity: 0, width: 0 }}
                                    className="overflow-hidden whitespace-nowrap"
                                >
                                    Remove?
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>
                </div>
            </header>

            <div className="flex">
                <div className="flex-1 min-w-0 divide-y divide-white/[0.06]">
                    <Field label="Address">
                        {fresh ? (
                            <ScrambleText text={wallet.address} duration={650} className="flex-1 font-mono text-xs sm:text-sm text-zinc-200 break-all" />
                        ) : (
                            <span className="flex-1 font-mono text-xs sm:text-sm text-zinc-200 break-all">{wallet.address}</span>
                        )}
                        <IconButton label="Copy address" onClick={() => copy(wallet.address, "address")}>
                            <SwapIcon swapKey={copied === "address" ? "done" : "copy"}>
                                {copied === "address" ? <Check weight="bold" className="w-4 h-4 text-safe" /> : <Copy className="w-4 h-4" />}
                            </SwapIcon>
                        </IconButton>
                    </Field>
                    <Field label="Private key">
                        {revealed ? (
                            <ScrambleText text={wallet.privateKey} duration={480} className="flex-1 min-w-0 font-mono text-xs sm:text-sm text-zinc-200 break-all" />
                        ) : (
                            <span className="flex-1 min-w-0 font-mono text-xs sm:text-sm text-faint tracking-[0.15em] truncate">{"•".repeat(32)}</span>
                        )}
                        <IconButton label={revealed ? "Hide private key" : "Reveal private key"} onClick={() => setRevealed((v) => !v)}>
                            <SwapIcon swapKey={revealed ? "hide" : "show"}>
                                {revealed ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </SwapIcon>
                        </IconButton>
                        <IconButton label="Copy private key" onClick={() => copy(wallet.privateKey, "key")}>
                            <SwapIcon swapKey={copied === "key" ? "done" : "copy"}>
                                {copied === "key" ? <Check weight="bold" className="w-4 h-4 text-safe" /> : <Copy className="w-4 h-4" />}
                            </SwapIcon>
                        </IconButton>
                    </Field>
                </div>

                <AnimatePresence initial={false}>
                    {showQr && (
                        <motion.div
                            key="qr"
                            className="hidden sm:flex flex-col items-center justify-center gap-2 border-l border-line overflow-hidden"
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: 152, opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            transition={{ duration: 0.32, ease: EASE }}
                        >
                            <motion.div
                                className="bg-white p-2"
                                initial={{ scale: 0.6, rotate: -8 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.08 }}
                            >
                                <QRCodeSVG value={wallet.address} size={104} level="M" />
                            </motion.div>
                            <span className="text-[11px] text-faint whitespace-nowrap">Scan to receive</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <AnimatePresence initial={false}>
                {showQr && (
                    <motion.div
                        key="qr-mobile"
                        className="sm:hidden flex flex-col items-center gap-2 border-t border-line overflow-hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: EASE }}
                    >
                        <div className="bg-white p-2 mt-4">
                            <QRCodeSVG value={wallet.address} size={140} level="M" />
                        </div>
                        <span className="text-[11px] text-faint mb-4">Scan to receive</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </article>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex items-start sm:items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3">
            <span className="text-xs text-muted w-20 shrink-0 pt-0.5 sm:pt-0">{label}</span>
            {children}
        </div>
    );
}

function IconButton({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: React.ReactNode }) {
    return (
        <button
            onClick={onClick}
            title={label}
            aria-label={label}
            className={`p-1.5 shrink-0 cursor-pointer ${active ? "text-white" : "text-faint hover:text-zinc-200"}`}
        >
            {children}
        </button>
    );
}

export function EmptyState({ color, message }: { color: string; message: string }) {
    return (
        <motion.div
            className="border border-dashed border-white/[0.08] py-12 sm:py-14 flex flex-col items-center justify-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <motion.span
                className="w-12 h-12 border flex items-center justify-center"
                style={{ borderColor: `${color}30`, backgroundColor: `${color}0a`, color }}
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            >
                <WalletIcon className="w-6 h-6" />
            </motion.span>
            <p className="text-sm text-muted">{message}</p>
        </motion.div>
    );
}
