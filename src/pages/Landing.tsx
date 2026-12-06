import { useEffect, useState } from "react";
import { generateMnemonic } from "bip39";
import { ArrowRight, CaretDown, GithubLogo, Minus, Plus, ArrowsClockwise, WifiSlash, HardDrives, EyeClosed, CodeBlock, DiceFive, TreeStructure, Export, type Icon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import DotGrid from "@/components/reactbits/DotGrid";
import DecryptedText from "@/components/reactbits/DecryptedText";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import ShinyText from "@/components/reactbits/ShinyText";
import Magnet from "@/components/reactbits/Magnet";
import { ChainMark } from "@/components/Logo";
import { GITHUB_URL } from "@/components/Navbar";
import { CHAINS, DEMO_MNEMONIC, deriveWallet, type ChainId } from "@/lib/derive";

interface LandingProps {
    hasSession: boolean;
    openApp: (chain?: ChainId) => void;
    adoptPhrase: (phrase: string) => void;
}

export function Landing({ hasSession, openApp, adoptPhrase }: LandingProps) {
    return (
        <main>
            <Hero hasSession={hasSession} openApp={openApp} adoptPhrase={adoptPhrase} />
            <HowItWorks />
            <PathExplorer />
            <Chains openApp={openApp} />
            <Security />
            <Faq />
            <ClosingCta hasSession={hasSession} openApp={openApp} />
        </main>
    );
}

/* ── Hero ─────────────────────────────────────────────────────────────────── */

function Hero({ hasSession, openApp, adoptPhrase }: LandingProps) {
    const [phrase, setPhrase] = useState(() => generateMnemonic());
    const [round, setRound] = useState(0);

    const reroll = () => {
        setPhrase(generateMnemonic());
        setRound((r) => r + 1);
    };

    return (
        <section className="relative border-b border-line overflow-hidden">
            <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_70%_40%,#000_30%,transparent_100%)]" aria-hidden>
                <DotGrid dotSize={3} gap={22} baseColor="#1f2126" activeColor="#d4d4d8" proximity={130} shockRadius={260} shockStrength={4} glow={0.35} />
            </div>

            <div className="rail relative grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 px-4 sm:px-8 pt-16 sm:pt-24 pb-16 sm:pb-24">
                <div className="lg:col-span-6 flex flex-col justify-center">
                    <p className="text-sm text-muted flex items-center gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-safe" />
                        <ShinyText text="Runs entirely in your browser" color="#8a8f98" shineColor="#ffffff" speed={3.5} />
                    </p>

                    <h1 className="mt-6 text-[2.6rem] leading-[1.04] sm:text-6xl lg:text-[4.25rem] font-semibold tracking-[-0.035em] text-white">
                        Every wallet you need, from twelve words.
                    </h1>

                    <p className="mt-6 text-base sm:text-lg text-muted leading-relaxed max-w-[34rem]">
                        Kryptix creates a recovery phrase and derives Solana and Ethereum wallets from it,
                        right in this tab. No account, no server, nothing sent anywhere.
                    </p>

                    <div className="mt-9 flex flex-wrap items-center gap-3">
                        <Magnet padding={60} magnetStrength={3} maxOffset={10}>
                            <button
                                onClick={() => openApp()}
                                className="group flex items-center gap-2 bg-white text-black text-sm font-semibold px-6 py-3 hover:bg-zinc-200 transition-colors cursor-pointer"
                            >
                                {hasSession ? "Resume your session" : "Open the generator"}
                                <ArrowRight weight="bold" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                            </button>
                        </Magnet>
                        <a
                            href={GITHUB_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center gap-2 border border-white/15 text-sm text-zinc-200 px-5 py-3 hover:border-white/35 hover:text-white transition-colors"
                        >
                            <GithubLogo className="w-4 h-4 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
                            Read the source
                        </a>
                    </div>
                </div>

                {/* The signature: a real phrase, decrypting into place */}
                <div className="lg:col-span-6 lg:pl-8 flex items-center">
                    <div className="w-full border border-white/12 bg-black/75 backdrop-blur-md">
                        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-line">
                            <span className="text-sm text-zinc-300">A phrase made just now, on your device</span>
                            <button
                                onClick={reroll}
                                className="flex items-center gap-1.5 text-xs text-muted hover:text-white transition-colors cursor-pointer"
                                aria-label="Generate another example phrase"
                            >
                                <motion.span
                                    className="inline-flex"
                                    animate={{ rotate: round * 360 }}
                                    transition={{ type: "spring", stiffness: 180, damping: 18 }}
                                >
                                    <ArrowsClockwise weight="bold" className="w-3.5 h-3.5" />
                                </motion.span>
                                Another
                            </button>
                        </div>
                        <ol className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-line" key={round}>
                            {phrase.split(" ").map((word, i) => (
                                <motion.li
                                    key={i}
                                    className="flex items-baseline gap-3 bg-black px-4 sm:px-5 py-3.5"
                                    initial={round === 0 ? false : { opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.035, duration: 0.3 }}
                                >
                                    <span className="font-mono text-[11px] text-faint w-4 tabular-nums">{i + 1}</span>
                                    <DecryptedText
                                        text={word}
                                        animateOn="view"
                                        sequential
                                        speed={38}
                                        maxIterations={14}
                                        characters="abcdefghijklmnopqrstuvwxyz"
                                        className="font-mono text-[15px] text-white"
                                        encryptedClassName="font-mono text-[15px] text-faint"
                                    />
                                </motion.li>
                            ))}
                        </ol>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-t border-line">
                            <p className="text-xs text-muted leading-relaxed max-w-xs">
                                Not saved anywhere. Keep it by opening it in the generator, or roll another.
                            </p>
                            <button
                                onClick={() => adoptPhrase(phrase)}
                                className="flex items-center gap-1.5 text-sm text-white border border-white/20 px-4 py-2 hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
                            >
                                Use this phrase
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ── How it works ─────────────────────────────────────────────────────────── */

const STEPS: { icon: Icon; title: string; body: string }[] = [
    {
        icon: DiceFive,
        title: "Create a recovery phrase",
        body: "128 or 256 bits of randomness from your browser's crypto API become 12 or 24 BIP-39 words. You can also import a phrase you already own.",
    },
    {
        icon: TreeStructure,
        title: "Derive wallets from it",
        body: "Each wallet sits at its own BIP-44 path, so the same phrase always rebuilds the same addresses in any compatible wallet.",
    },
    {
        icon: Export,
        title: "Copy, scan or export",
        body: "Copy an address, show its QR code, open it in an explorer, or export every address as JSON. Private keys stay hidden until you ask.",
    },
];

function HowItWorks() {
    return (
        <section id="how" className="border-b border-line scroll-mt-14">
            <div className="rail px-4 sm:px-8 py-20 sm:py-28">
                <SectionHeading title="How it works" lede="Three steps, all of them local." />
                <ol className="mt-12 grid grid-cols-1 md:grid-cols-3 border-t border-line">
                    {STEPS.map((s, i) => (
                        <li key={s.title} className="pt-6 pb-2 md:pr-8 md:[&:not(:first-child)]:pl-8 md:[&:not(:first-child)]:border-l border-line max-md:border-b max-md:pb-8 max-md:last:border-b-0">
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-sm text-faint">{i + 1}</span>
                                <s.icon className="w-7 h-7 text-zinc-300" />
                            </div>
                            <h3 className="mt-3 text-lg font-semibold text-white tracking-tight">{s.title}</h3>
                            <p className="mt-2 text-[15px] text-muted leading-relaxed">{s.body}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}

/* ── Derivation path explorer ─────────────────────────────────────────────── */

function PathExplorer() {
    const [chain, setChain] = useState<ChainId>("ethereum");
    const [index, setIndex] = useState(0);
    const [address, setAddress] = useState<string | null>(null);
    const meta = CHAINS[chain];

    useEffect(() => {
        let live = true;
        deriveWallet(chain, DEMO_MNEMONIC, index).then((w) => {
            if (live) setAddress(w.address);
        });
        return () => {
            live = false;
        };
    }, [chain, index]);

    return (
        <section id="paths" className="border-b border-line scroll-mt-14">
            <div className="rail px-4 sm:px-8 py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-4">
                    <SectionHeading
                        title="One phrase, endless addresses"
                        lede="A derivation path tells the wallet which branch of the key tree to walk. Change the index and watch the address change with it."
                    />
                    <p className="mt-6 text-sm text-faint leading-relaxed">
                        This demo uses the public BIP-39 test phrase “abandon … about”. Everyone knows it, so never send funds to these addresses.
                    </p>
                </div>

                <div className="lg:col-span-8 border border-line">
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-line">
                        <div className="flex border border-line" role="tablist" aria-label="Chain">
                            {(Object.keys(CHAINS) as ChainId[]).map((id) => (
                                <button
                                    key={id}
                                    role="tab"
                                    aria-selected={chain === id}
                                    onClick={() => setChain(id)}
                                    className={`flex items-center gap-2 px-3.5 py-1.5 text-sm transition-colors cursor-pointer ${chain === id ? "bg-white/10 text-white" : "text-muted hover:text-white"}`}
                                >
                                    <ChainMark chain={id} className="w-3.5 h-3.5" />
                                    {CHAINS[id].name}
                                </button>
                            ))}
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted">Index</span>
                            <div className="flex items-center border border-line">
                                <button onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0} className="p-2 text-muted hover:text-white disabled:opacity-30 cursor-pointer" aria-label="Previous index">
                                    <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="font-mono text-sm text-white w-8 text-center tabular-nums" aria-live="polite">{index}</span>
                                <button onClick={() => setIndex((i) => Math.min(99, i + 1))} className="p-2 text-muted hover:text-white cursor-pointer" aria-label="Next index">
                                    <Plus className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="px-4 sm:px-6 py-8">
                        <div className="flex flex-wrap items-stretch gap-y-4 font-mono">
                            <PathSegment value="m" label="Master" hint="Root key from the seed" color={meta.color} />
                            {meta.segments(index).map((s) => (
                                <div key={s.label} className="flex items-stretch">
                                    <span className="px-1.5 sm:px-2 pt-2.5 text-faint text-lg">/</span>
                                    <PathSegment {...s} color={meta.color} highlight={s.hint.startsWith("Each wallet")} />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="border-t border-line px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                        <span className="text-sm text-muted shrink-0">Derived address</span>
                        <code className="font-mono text-sm break-all" style={{ color: address ? "#ededef" : "#52565e" }}>
                            {address ?? "Deriving…"}
                        </code>
                    </div>
                </div>
            </div>
        </section>
    );
}

function PathSegment({ value, label, hint, color, highlight }: { value: string; label: string; hint: string; color: string; highlight?: boolean }) {
    return (
        <div className="flex flex-col gap-1.5 min-w-0" title={hint}>
            <span
                className="px-3 py-2 border text-base sm:text-lg text-center transition-colors"
                style={highlight ? { borderColor: `${color}80`, color: "#fff", background: `${color}18` } : { borderColor: "rgb(255 255 255 / 0.1)", color: "#d4d4d8" }}
            >
                {value}
            </span>
            <span className="font-sans text-[11px] text-muted text-center whitespace-nowrap">{label}</span>
        </div>
    );
}

/* ── Chains ───────────────────────────────────────────────────────────────── */

const CHAIN_COPY: Record<ChainId, { body: string; facts: [string, string][] }> = {
    solana: {
        body: "Fast, low-fee L1. Keys use the ed25519 curve and are exported in the base58 format Phantom and Solflare accept.",
        facts: [["Curve", "ed25519"], ["Path", CHAINS.solana.pathTemplate], ["Address", "base58, 32–44 chars"]],
    },
    ethereum: {
        body: "The EVM home chain. The same address also works on Base, Arbitrum, Optimism, Polygon and other EVM networks.",
        facts: [["Curve", "secp256k1"], ["Path", CHAINS.ethereum.pathTemplate], ["Address", "0x + 40 hex, checksummed"]],
    },
};

function Chains({ openApp }: { openApp: (chain?: ChainId) => void }) {
    return (
        <section className="border-b border-line">
            <div className="rail px-4 sm:px-8 py-20 sm:py-28">
                <SectionHeading title="Two chains, one phrase" lede="Switch between them at any time. Both draw from the same recovery phrase." />
                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(Object.keys(CHAINS) as ChainId[]).map((id) => {
                        const meta = CHAINS[id];
                        return (
                            <SpotlightCard
                                key={id}
                                spotlightColor={`${meta.color}55`}
                                className="!rounded-none !p-0 border border-line"
                                style={{ ["--spotlight-card-surface" as string]: "#050506" }}
                            >
                                <div className="p-6 sm:p-8 flex flex-col h-full">
                                    <div className="flex items-center gap-3">
                                        <ChainMark chain={id} className="w-8 h-8" />
                                        <h3 className="text-xl font-semibold text-white tracking-tight">{meta.name}</h3>
                                        <span className="font-mono text-xs text-faint">{meta.ticker}</span>
                                    </div>
                                    <p className="mt-4 text-[15px] text-muted leading-relaxed max-w-md">{CHAIN_COPY[id].body}</p>
                                    <dl className="mt-6 border-t border-line">
                                        {CHAIN_COPY[id].facts.map(([k, v]) => (
                                            <div key={k} className="flex justify-between gap-4 py-2.5 border-b border-line text-sm">
                                                <dt className="text-muted">{k}</dt>
                                                <dd className="font-mono text-zinc-200 text-right">{v}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                    <button
                                        onClick={() => openApp(id)}
                                        className="mt-7 self-start flex items-center gap-2 text-sm font-medium cursor-pointer group"
                                        style={{ color: meta.color }}
                                    >
                                        Generate {meta.name} wallets
                                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                    </button>
                                </div>
                            </SpotlightCard>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

/* ── Security ─────────────────────────────────────────────────────────────── */

const GUARANTEES: [Icon, string, string][] = [
    [WifiSlash, "No network calls for keys", "Phrases and keys are made with the Web Crypto API inside this tab. There is no backend to send them to."],
    [HardDrives, "Stored only on this device", "Your session lives in this browser's local storage so a refresh doesn't lose it. Clear session wipes it."],
    [EyeClosed, "Hidden until you ask", "The phrase is blurred and private keys are masked until you reveal them. Exports contain addresses only."],
    [CodeBlock, "Open source", "Every line that touches a key is public, so you can read it, build it and run it yourself."],
];

function Security() {
    return (
        <section id="security" className="border-b border-line scroll-mt-14">
            <div className="rail px-4 sm:px-8 py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-4">
                    <SectionHeading title="Built so your keys stay yours" lede="Kryptix has nothing to hack because it never holds anything." />
                </div>
                <div className="lg:col-span-8">
                    <ul className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-line">
                        {GUARANTEES.map(([GIcon, title, body]) => (
                            <li key={title} className="p-6 border-r border-b border-line">
                                <GIcon className="w-6 h-6 text-safe" />
                                <h3 className="mt-4 text-base font-semibold text-white">{title}</h3>
                                <p className="mt-1.5 text-sm text-muted leading-relaxed">{body}</p>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-6 text-sm text-faint leading-relaxed max-w-2xl">
                        Kryptix is a generator, not a vault. Browser storage can be read by extensions or anyone using this
                        computer. For real savings, write the phrase on paper and consider a hardware wallet.
                    </p>
                </div>
            </div>
        </section>
    );
}

/* ── FAQ ──────────────────────────────────────────────────────────────────── */

const FAQS = [
    ["Can I import these wallets into Phantom or MetaMask?", "Yes. Import the recovery phrase and both apps walk the same BIP-44 paths, so the same addresses appear. You can also import a single wallet with its private key."],
    ["What happens if I generate a new phrase?", "The old phrase and every wallet derived from it are removed from this browser. Kryptix asks you to confirm first. Save the old phrase if you still need it."],
    ["Does Kryptix show balances or send transactions?", "No. It only creates keys and addresses. Open an address in the explorer to see its balance, and use a full wallet app to send funds."],
    ["Why 12 or 24 words?", "12 words carry 128 bits of entropy, which is already beyond brute force. 24 words carry 256 bits for those who want extra margin."],
    ["Does it work offline?", "Once the page has loaded, generating phrases and deriving wallets needs no connection. For the most caution, load it, then disconnect."],
];

function Faq() {
    return (
        <section id="faq" className="border-b border-line scroll-mt-14">
            <div className="rail px-4 sm:px-8 py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-4">
                    <SectionHeading title="Questions" lede="The short answers to what people ask most." />
                </div>
                <div className="lg:col-span-8 border-t border-line">
                    {FAQS.map(([q, a]) => (
                        <details key={q} className="group border-b border-line">
                            <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer text-base text-zinc-100 hover:text-white">
                                {q}
                                <CaretDown className="w-4 h-4 text-muted shrink-0 transition-transform group-open:rotate-180" />
                            </summary>
                            <p className="pb-6 -mt-1 text-[15px] text-muted leading-relaxed max-w-2xl">{a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ── Closing CTA ──────────────────────────────────────────────────────────── */

function ClosingCta({ hasSession, openApp }: { hasSession: boolean; openApp: (c?: ChainId) => void }) {
    return (
        <section>
            <div className="rail px-4 sm:px-8 py-20 sm:py-24 flex flex-col md:flex-row md:items-end justify-between gap-8">
                <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-white max-w-xl leading-[1.08]">
                    Your keys, made where you can see them.
                </h2>
                <button
                    onClick={() => openApp()}
                    className="group self-start md:self-auto flex items-center gap-2 bg-white text-black text-sm font-semibold px-6 py-3 hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                    {hasSession ? "Resume your session" : "Open the generator"}
                    <ArrowRight weight="bold" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
            </div>
        </section>
    );
}

function SectionHeading({ title, lede }: { title: string; lede: string }) {
    return (
        <div className="max-w-xl">
            <h2 className="text-2xl sm:text-[2rem] font-semibold tracking-[-0.025em] text-white leading-tight">{title}</h2>
            <p className="mt-3 text-base text-muted leading-relaxed">{lede}</p>
        </div>
    );
}
