import { Check, LoaderCircle, ShieldCheck, TriangleAlert, WalletCards } from "lucide-react";
import Modal from "./Modal.jsx";

export default function TransactionModal({ tx, setTx }) {
  const close = () => { if (tx.status !== "confirm" && tx.status !== "pending") setTx({ ...tx, open: false }); };
  const icon = tx.status === "success" ? <Check size={26}/> : tx.status === "error" ? <TriangleAlert size={25}/> : tx.status === "confirm" ? <WalletCards size={25}/> : <LoaderCircle className="spin" size={25}/>;
  const copy = async () => { if (tx.hash) await navigator.clipboard.writeText(tx.hash); };
  return <Modal open={tx.open} onClose={close} title={tx.title} subtitle="Protected by your wallet and the SplitChain contract.">
    <div className={`txHero ${tx.status}`}><div className="txIcon">{icon}</div>
      <div><strong>{tx.status === "confirm" ? "Confirm in MetaMask" : tx.status === "pending" ? "Transaction submitted" : tx.status === "success" ? "Confirmed on-chain" : "Transaction failed"}</strong>
      <p>{tx.status === "confirm" ? "Review the transaction details in MetaMask." : tx.status === "pending" ? "Waiting for the local blockchain to confirm it." : tx.status === "success" ? "Your app data has been refreshed." : tx.error}</p></div>
    </div>
    <div className="txSteps">
      {["Wallet approval", "Blockchain confirmation", "App refresh"].map((label, i) => {
        const done = tx.status === "success" || (tx.status === "pending" && i === 0);
        return <div className={done ? "txStep done" : "txStep"} key={label}><span>{done ? <Check size={13}/> : i + 1}</span>{label}</div>;
      })}
    </div>
    {tx.hash && <button className="hashButton" onClick={copy}><ShieldCheck size={16}/><span>{tx.hash.slice(0,14)}…{tx.hash.slice(-10)}</span><span>Copy</span></button>}
    {(tx.status === "success" || tx.status === "error") && <button className="primaryButton full" onClick={close}>Done</button>}
  </Modal>;
}
