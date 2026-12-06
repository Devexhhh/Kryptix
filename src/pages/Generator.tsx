import { ShieldCheck } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { EASE } from "@/components/motion";
import { SeedPhraseGenerator } from "@/components/SeedPhrase";
import { WalletList } from "@/components/WalletList";
import { ChainMark } from "@/components/Logo";
import { CHAINS, type ChainId } from "@/lib/derive";

interface GeneratorProps {
    chain: ChainId;
    setChain: (c: ChainId) => void;
    mnemonic: string;
    setMnemonic: (m: string) => void;
    sessionKey: number;
}

export function Generator({ chain, setChain, mnemonic, setMnemonic, sessionKey }: GeneratorProps) {
    return (
        <main>
            <div className="border-b border-line">
                <div className="rail px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
                    <div className="flex" role="tablist" aria-label="Blockchain">
                        {(Object.keys(CHAINS) as ChainId[]).map((id) => {
                            const active = id === chain;
                            return (
                                <button
                                    key={id}
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setChain(id)}
                                    className={`relative flex items-center gap-2 px-3 sm:px-4 py-2 text-sm transition-colors cursor-pointer ${active ? "text-white" : "text-muted hover:text-zinc-200"}`}
                                >
                                    <ChainMark chain={id} className="w-4 h-4" />
                                    {CHAINS[id].name}
                                    {active && (
                                        <motion.span
                                            layoutId="chain-underline"
                                            className="absolute left-3 right-3 -bottom-3 h-[2px]"
                                            style={{ background: CHAINS[id].color }}
                                            transition={{ type: "spring", stiffness: 480, damping: 36 }}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                    <span className="hidden sm:flex items-center gap-2 text-xs text-muted">
                        <ShieldCheck className="w-4 h-4 text-safe" />
                        Saved in this browser only
                    </span>
                </div>
            </div>

            <div className="rail">
                <Step n="01" title="Recovery phrase" body="One phrase is the master key for every wallet on both chains.">
                    <SeedPhraseGenerator mnemonic={mnemonic} setMnemonic={setMnemonic} />
                </Step>

                {mnemonic ? (
                    <Step n="02" title="Derived wallets" body={`Path ${CHAINS[chain].pathTemplate} on the ${CHAINS[chain].curve} curve.`} last>
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={`${chain}-${sessionKey}`}
                                initial={{ opacity: 0, x: 16 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -16 }}
                                transition={{ duration: 0.25, ease: EASE }}
                            >
                                <WalletList chain={chain} mnemonic={mnemonic} />
                            </motion.div>
                        </AnimatePresence>
                    </Step>
                ) : (
                    <Step n="02" title="Derived wallets" body="Available once you have a phrase." last muted>
                        <p className="text-sm text-faint py-2">Create or import a recovery phrase above to start deriving wallets.</p>
                    </Step>
                )}
            </div>
        </main>
    );
}

function Step({ n, title, body, children, last, muted }: {
    n: string; title: string; body: string; children: React.ReactNode; last?: boolean; muted?: boolean;
}) {
    return (
        <section className={`grid grid-cols-1 sm:grid-cols-12 ${last ? "" : "border-b border-line"} ${muted ? "opacity-60" : ""}`}>
            <div className="sm:col-span-3 sm:border-r border-line px-4 pt-7 sm:p-8">
                <p className="font-mono text-xs text-faint">Step {n}</p>
                <h3 className="text-base sm:text-lg font-semibold text-white mt-1.5 tracking-tight">{title}</h3>
                <p className="text-sm text-muted mt-1.5 leading-relaxed hidden sm:block">{body}</p>
            </div>
            <div className="sm:col-span-9 p-4 sm:p-8">{children}</div>
        </section>
    );
}
