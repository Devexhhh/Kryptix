import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { DownloadSimple, CircleNotch, PlusCircle, StackPlus } from "@phosphor-icons/react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { CHAINS, deriveWallet, storageKeys, type ChainId, type DerivedWallet } from "@/lib/derive";
import { WalletCard, EmptyState } from "./WalletCard";
import { EASE } from "./motion";

/** Derivation takes a few ms; holding the spinner briefly makes the work legible. */
const MIN_SPIN_MS = 380;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

type StoredWallet = Partial<DerivedWallet> & { publicKey?: string };

/** Wallets saved by older versions lack index/path and Solana used `publicKey`. */
const normalize = (chain: ChainId, list: StoredWallet[]): DerivedWallet[] =>
    list.map((w, i) => {
        const index = w.index ?? i;
        return {
            index,
            path: w.path ?? CHAINS[chain].pathFor(index),
            address: w.address ?? w.publicKey ?? "",
            privateKey: w.privateKey ?? "",
        };
    });

export const WalletList = ({ chain, mnemonic }: { chain: ChainId; mnemonic: string }) => {
    const meta = CHAINS[chain];
    const keys = storageKeys(chain);
    const [stored, setStored] = useLocalStorage<StoredWallet[]>(keys.wallets, []);
    const [nextIndex, setNextIndex] = useLocalStorage<number>(keys.index, 0);
    const [loading, setLoading] = useState<1 | 5 | null>(null);
    // Wallets derived during this visit (index → position in its batch), so only they get the entrance effect.
    const [fresh, setFresh] = useState<Map<number, number>>(() => new Map());

    const wallets = normalize(chain, stored);

    const addWallets = async (count: number) => {
        if (!mnemonic || loading) return;
        setLoading(count === 5 ? 5 : 1);
        try {
            const [added] = await Promise.all([
                Promise.all(Array.from({ length: count }, (_, k) => deriveWallet(chain, mnemonic, nextIndex + k))),
                wait(MIN_SPIN_MS),
            ]);
            setFresh((prev) => new Map([...prev, ...added.map((w, k) => [w.index, k] as const)]));
            setNextIndex(nextIndex + count);
            setStored([...wallets, ...added]);
        } finally {
            setLoading(null);
        }
    };

    const removeWallet = (index: number) => setStored(wallets.filter((w) => w.index !== index));

    // Public data only: private keys are never written to the export.
    const exportAddresses = () => {
        const payload = {
            chain: meta.name,
            exportedAt: new Date().toISOString(),
            wallets: wallets.map(({ index, path, address }) => ({ index, path, address })),
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `kryptix-${chain}-addresses.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight">{meta.name} wallets</h2>
                    <p className="text-sm text-muted mt-1">
                        {wallets.length === 0
                            ? "None yet. Each one comes from the next index on your phrase."
                            : `${wallets.length} wallet${wallets.length > 1 ? "s" : ""}, next index ${nextIndex}`}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {wallets.length > 0 && (
                        <button
                            onClick={exportAddresses}
                            className="group flex items-center gap-2 px-3.5 py-2.5 text-sm text-muted hover:text-white cursor-pointer"
                            title="Download addresses and paths as JSON. Private keys are not included."
                        >
                            <DownloadSimple className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                            Export addresses
                        </button>
                    )}
                    <button
                        onClick={() => addWallets(5)}
                        disabled={loading !== null}
                        className="flex items-center gap-2 px-3.5 py-2.5 border border-line text-sm text-zinc-300 hover:text-white hover:border-white/30 disabled:opacity-40 cursor-pointer"
                    >
                        {loading === 5 ? <CircleNotch weight="bold" className="w-4 h-4 animate-spin" /> : <StackPlus className="w-4 h-4" />}
                        Add 5
                    </button>
                    <button
                        onClick={() => addWallets(1)}
                        disabled={loading !== null}
                        className="group flex items-center justify-center gap-2 px-5 py-2.5 border border-white/20 text-sm font-medium text-white hover:bg-white/[0.06] disabled:opacity-40 cursor-pointer"
                    >
                        {loading === 1 ? (
                            <CircleNotch weight="bold" className="w-4 h-4 animate-spin" />
                        ) : (
                            <PlusCircle className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
                        )}
                        {loading === 1 ? "Deriving…" : "Add wallet"}
                    </button>
                </div>
            </div>

            <div className="flex flex-col">
                <AnimatePresence initial={false}>
                    {wallets.map((wallet, i) => {
                        const batchPos = fresh.get(wallet.index);
                        return (
                            <motion.div
                                key={`${wallet.index}-${wallet.address}`}
                                layout
                                initial={{ opacity: 0, y: 16, scale: 0.98, height: 0 }}
                                animate={{ opacity: 1, y: 0, scale: 1, height: "auto" }}
                                exit={{ opacity: 0, x: -24, height: 0, transition: { duration: 0.28, ease: EASE } }}
                                transition={{ duration: 0.4, ease: EASE, delay: (batchPos ?? 0) * 0.07 }}
                                className="overflow-hidden"
                            >
                                <div className="pb-3">
                                    <WalletCard
                                        wallet={wallet}
                                        position={i + 1}
                                        chain={meta}
                                        fresh={batchPos !== undefined}
                                        onRemove={() => removeWallet(wallet.index)}
                                    />
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>

            {wallets.length === 0 && <EmptyState color={meta.color} message={`Add your first ${meta.name} wallet`} />}
        </div>
    );
};
