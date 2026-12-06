import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, ExternalLink, Eye, EyeOff, QrCode, Trash2, Wallet as WalletIcon } from "lucide-react";
import type { ChainMeta, DerivedWallet } from "@/lib/derive";

interface WalletCardProps {
    wallet: DerivedWallet;
    position: number;
    chain: ChainMeta;
    onRemove: () => void;
}

export function WalletCard({ wallet, position, chain, onRemove }: WalletCardProps) {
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
        <article className="border border-line hover:border-white/15 transition-colors">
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
                        <QrCode className="w-4 h-4" />
                    </IconButton>
                    <a
                        href={chain.explorer(wallet.address)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-faint hover:text-zinc-200 transition-colors"
                        title={`Open in ${chain.name} explorer`}
                        aria-label={`Open in ${chain.name} explorer`}
                    >
                        <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                        onClick={remove}
                        className={`ml-1 flex items-center gap-1.5 p-1.5 text-xs transition-colors cursor-pointer ${confirmRemove ? "text-red-400" : "text-faint hover:text-red-400"}`}
                        title="Remove wallet"
                        aria-label="Remove wallet"
                    >
                        <Trash2 className="w-4 h-4" />
                        {confirmRemove && <span>Remove?</span>}
                    </button>
                </div>
            </header>

            <div className="flex">
                <div className="flex-1 min-w-0 divide-y divide-white/[0.06]">
                    <Field label="Address">
                        <span className="flex-1 font-mono text-xs sm:text-sm text-zinc-200 break-all">{wallet.address}</span>
                        <IconButton label="Copy address" onClick={() => copy(wallet.address, "address")}>
                            {copied === "address" ? <Check className="w-4 h-4 text-safe" /> : <Copy className="w-4 h-4" />}
                        </IconButton>
                    </Field>
                    <Field label="Private key">
                        <span
                            className={`flex-1 font-mono text-xs sm:text-sm min-w-0 ${revealed ? "text-zinc-200 break-all" : "text-faint tracking-[0.15em] truncate"}`}
                        >
                            {revealed ? wallet.privateKey : "•".repeat(32)}
                        </span>
                        <IconButton label={revealed ? "Hide private key" : "Reveal private key"} onClick={() => setRevealed((v) => !v)}>
                            {revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </IconButton>
                        <IconButton label="Copy private key" onClick={() => copy(wallet.privateKey, "key")}>
                            {copied === "key" ? <Check className="w-4 h-4 text-safe" /> : <Copy className="w-4 h-4" />}
                        </IconButton>
                    </Field>
                </div>

                {showQr && (
                    <div className="hidden sm:flex flex-col items-center justify-center gap-2 p-4 border-l border-line animate-fade-in-up">
                        <div className="bg-white p-2">
                            <QRCodeSVG value={wallet.address} size={104} level="M" />
                        </div>
                        <span className="text-[11px] text-faint">Scan to receive</span>
                    </div>
                )}
            </div>
            {showQr && (
                <div className="sm:hidden flex flex-col items-center gap-2 p-4 border-t border-line">
                    <div className="bg-white p-2">
                        <QRCodeSVG value={wallet.address} size={140} level="M" />
                    </div>
                    <span className="text-[11px] text-faint">Scan to receive</span>
                </div>
            )}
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
            className={`p-1.5 shrink-0 transition-colors cursor-pointer ${active ? "text-white" : "text-faint hover:text-zinc-200"}`}
        >
            {children}
        </button>
    );
}

export function EmptyState({ color, message }: { color: string; message: string }) {
    return (
        <div className="border border-dashed border-white/[0.08] py-12 sm:py-14 flex flex-col items-center justify-center gap-3">
            <span
                className="w-11 h-11 border flex items-center justify-center"
                style={{ borderColor: `${color}30`, backgroundColor: `${color}0a`, color }}
            >
                <WalletIcon className="w-5 h-5" strokeWidth={1.5} />
            </span>
            <p className="text-sm text-muted">{message}</p>
        </div>
    );
}
