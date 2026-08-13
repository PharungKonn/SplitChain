import { formatEther } from "ethers";

export function shortAddress(address = "") {
  return address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "";
}

export function eth(value, max = 6) {
  try {
    const raw = formatEther(BigInt(value ?? 0));
    const n = Number(raw);
    if (!Number.isFinite(n)) return `${raw} ETH`;
    return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: max }).format(n)} ETH`;
  } catch {
    return "0 ETH";
  }
}

export function signedEth(value) {
  const n = BigInt(value ?? 0);
  if (n === 0n) return "0 ETH";
  return `${n > 0n ? "+" : "−"}${eth(n > 0n ? n : -n)}`;
}

export function dateTime(timestamp) {
  return new Date(Number(timestamp) * 1000).toLocaleString([], {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
  });
}

export function relativeDate(timestamp) {
  const ms = Number(timestamp) * 1000;
  const diff = Date.now() - ms;
  const day = 86400000;
  if (diff < day && diff >= 0) return "Today";
  if (diff < day * 2 && diff >= 0) return "Yesterday";
  return new Date(ms).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

export function balanceTone(value) {
  const n = BigInt(value ?? 0);
  return n > 0n ? "positive" : n < 0n ? "negative" : "neutral";
}

export function safeLower(value = "") { return value.toLowerCase(); }
