import { useState } from "react";
import { Download, Loader2, Plus } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { CHAINS, deriveWallet, storageKeys, type ChainId, type DerivedWallet } from "@/lib/derive";
import { WalletCard, EmptyState } from "./WalletCard";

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
    const [loading, setLoading] = useState(false);

    const wallets = normalize(chain, stored);

    const addWallets = async (count: number) => {
        if (!mnemonic || loading) return;
        setLoading(true);
        try {
            const fresh = await Promise.all(
                Array.from({ length: count }, (_, k) => deriveWallet(chain, mnemonic, nextIndex + k)),
            );
            setNextIndex(nextIndex + count);
            setStored([...wallets, ...fresh]);
        } finally {
            setLoading(false);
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
                            className="flex items-center gap-2 px-3.5 py-2.5 text-sm text-muted hover:text-white transition-colors cursor-pointer"
                            title="Download addresses and paths as JSON. Private keys are not included."
                        >
                            <Download className="w-4 h-4" />
                            Export addresses
                        </button>
                    )}
                    <button
                        onClick={() => addWallets(5)}
                        disabled={loading}
                        className="px-3.5 py-2.5 border border-line text-sm text-zinc-300 hover:text-white hover:border-white/30 transition-colors disabled:opacity-40 cursor-pointer"
                    >
                        Add 5
                    </button>
                    <button
                        onClick={() => addWallets(1)}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 px-5 py-2.5 border border-white/20 text-sm font-medium text-white hover:bg-white/[0.06] transition-colors disabled:opacity-40 cursor-pointer"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                        Add wallet
                    </button>
                </div>
            </div>

            <div className="space-y-3">
                {wallets.map((wallet, i) => (
                    <WalletCard
                        key={`${wallet.index}-${wallet.address}`}
                        wallet={wallet}
                        position={i + 1}
                        chain={meta}
                        onRemove={() => removeWallet(wallet.index)}
                    />
                ))}
            </div>

            {wallets.length === 0 && <EmptyState color={meta.color} message={`Add your first ${meta.name} wallet`} />}
        </div>
    );
};
