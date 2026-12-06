import { mnemonicToSeed } from "bip39";
import { Keypair } from "@solana/web3.js";
import { derivePath } from "ed25519-hd-key";
import { HDNodeWallet } from "ethers";
import nacl from "tweetnacl";
import bs58 from "bs58";

export type ChainId = "solana" | "ethereum";

export interface DerivedWallet {
    index: number;
    path: string;
    address: string;
    privateKey: string;
}

export interface ChainMeta {
    id: ChainId;
    name: string;
    ticker: string;
    color: string;
    curve: string;
    coinType: number;
    explorer: (address: string) => string;
    pathFor: (index: number) => string;
    pathTemplate: string;
    /** Labels for each path segment after "m", used by the path explorer. */
    segments: (index: number) => { value: string; label: string; hint: string }[];
}

export const CHAINS: Record<ChainId, ChainMeta> = {
    solana: {
        id: "solana",
        name: "Solana",
        ticker: "SOL",
        color: "#9945FF",
        curve: "ed25519",
        coinType: 501,
        explorer: (a) => `https://explorer.solana.com/address/${a}`,
        pathFor: (i) => `m/44'/501'/${i}'/0'`,
        pathTemplate: "m/44'/501'/n'/0'",
        segments: (i) => [
            { value: "44'", label: "Purpose", hint: "BIP-44 multi-account hierarchy" },
            { value: "501'", label: "Coin type", hint: "SLIP-44 registered number for SOL" },
            { value: `${i}'`, label: "Account", hint: "Each wallet you add bumps this index" },
            { value: "0'", label: "Change", hint: "Hardened, as ed25519 requires" },
        ],
    },
    ethereum: {
        id: "ethereum",
        name: "Ethereum",
        ticker: "ETH",
        color: "#627EEA",
        curve: "secp256k1",
        coinType: 60,
        explorer: (a) => `https://etherscan.io/address/${a}`,
        pathFor: (i) => `m/44'/60'/0'/0/${i}`,
        pathTemplate: "m/44'/60'/0'/0/n",
        segments: (i) => [
            { value: "44'", label: "Purpose", hint: "BIP-44 multi-account hierarchy" },
            { value: "60'", label: "Coin type", hint: "SLIP-44 registered number for ETH" },
            { value: "0'", label: "Account", hint: "Fixed at 0, like MetaMask" },
            { value: "0", label: "Change", hint: "0 for receiving addresses" },
            { value: `${i}`, label: "Address index", hint: "Each wallet you add bumps this index" },
        ],
    },
};

export async function deriveWallet(chain: ChainId, mnemonic: string, index: number): Promise<DerivedWallet> {
    const seed = await mnemonicToSeed(mnemonic);
    const path = CHAINS[chain].pathFor(index);

    if (chain === "solana") {
        const derived = derivePath(path, seed.toString("hex")).key;
        const secret = nacl.sign.keyPair.fromSeed(derived).secretKey;
        const keypair = Keypair.fromSecretKey(secret);
        return { index, path, address: keypair.publicKey.toBase58(), privateKey: bs58.encode(keypair.secretKey) };
    }

    const child = HDNodeWallet.fromSeed(seed).derivePath(path);
    return { index, path, address: child.address, privateKey: child.privateKey };
}

/** Public BIP-39 test vector. Known to everyone — used only for the landing-page demo. */
export const DEMO_MNEMONIC =
    "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const storageKeys = (chain: ChainId) => {
    const prefix = chain === "solana" ? "sol" : "eth";
    return { wallets: `kryptix_${prefix}_wallets`, index: `kryptix_${prefix}_index` };
};
