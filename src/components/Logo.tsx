export function Logo({ size = 28 }: { size?: number }) {
    return (
        <span
            className="inline-flex items-center justify-center bg-white shrink-0"
            style={{ width: size, height: size }}
            aria-hidden
        >
            <svg viewBox="0 0 24 24" style={{ width: size * 0.58, height: size * 0.58 }} fill="none" stroke="#000" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
        </span>
    );
}

export function SolanaMark({ className = "w-9 h-9" }: { className?: string }) {
    return (
        <svg viewBox="0 0 397.7 311.7" className={className} aria-hidden>
            <path d="M64.6 237.9a8.7 8.7 0 016.1-2.5h317.4a4.35 4.35 0 013.1 7.4l-51.3 51.3a8.7 8.7 0 01-6.1 2.5H16.4a4.35 4.35 0 01-3.1-7.4l51.3-51.3z" fill="#9945ff" />
            <path d="M64.6 3.4A8.92 8.92 0 0170.7.9h317.4a4.35 4.35 0 013.1 7.4L340 59.6a8.7 8.7 0 01-6.1 2.5H16.4a4.35 4.35 0 01-3.1-7.4L64.6 3.4z" fill="#03e1ff" />
            <path d="M333.1 120.1a8.7 8.7 0 00-6.1-2.5H9.6a4.35 4.35 0 00-3.1 7.4l51.3 51.3a8.7 8.7 0 006.1 2.5h317.4a4.35 4.35 0 003.1-7.4l-51.3-51.3z" fill="#00ffa3" />
        </svg>
    );
}

export function EthereumMark({ className = "w-9 h-9" }: { className?: string }) {
    return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden>
            <g fill="#627EEA">
                <path fillOpacity=".6" d="M16 4l-8 14 8-4 8 4z" />
                <path d="M8 18l8 10 8-10-8 4z" />
                <path fillOpacity=".6" d="M8 18l8-4 8 4-8-10z" />
                <path fillOpacity=".2" d="M16 14l-8 4 8-14z" />
                <path fillOpacity=".6" d="M16 14l8 4-8-14z" />
            </g>
        </svg>
    );
}

export const ChainMark = ({ chain, className }: { chain: "solana" | "ethereum"; className?: string }) =>
    chain === "solana" ? <SolanaMark className={className} /> : <EthereumMark className={className} />;
