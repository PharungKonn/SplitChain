import { useEffect, useMemo, useState } from "react";
import Modal from "./Modal.jsx";
import { eth, shortAddress } from "../utils/format.js";

export default function SettlementModal({ open, onClose, myBalance, creditors, balances, displayName, onSettle }) {
  const [creditor, setCreditor] = useState("");
  const [amount, setAmount] = useState("");
  useEffect(() => { if (open) { const first = creditors[0] || ""; setCreditor(first); setAmount(first ? suggested(first) : ""); } }, [open, creditors]);
  function suggested(address) {
    const owed = myBalance < 0n ? -myBalance : 0n;
    const receivable = address ? (balances[address.toLowerCase()] ?? 0n) : 0n;
    const value = owed < receivable ? owed : receivable;
    return Number(value) ? (Number(value) / 1e18).toString() : "";
  }
  const max = useMemo(() => creditor ? suggested(creditor) : "", [creditor, myBalance, balances]);
  async function submit(e) { e.preventDefault(); const result = await onSettle(creditor, amount); if (result?.ok) onClose(); }
  return <Modal open={open} onClose={onClose} title="Settle up" subtitle="Pay a member who is currently owed money.">
    {myBalance >= 0n ? <div className="successEmpty"><strong>You’re all settled.</strong><p>Your balance is not negative in this group.</p></div> : <form onSubmit={submit} className="modalForm"><div className="settlementSummary"><span>You currently owe</span><strong>{eth(-myBalance)}</strong></div><label><span>Pay to</span><select value={creditor} onChange={e => { setCreditor(e.target.value); setAmount(suggested(e.target.value)); }}><option value="">Choose a member</option>{creditors.map(m => <option key={m} value={m}>{displayName(m)} · owed {eth(balances[m.toLowerCase()])}</option>)}</select></label><label><div className="fieldHead"><span>Amount</span><button type="button" className="textButton" onClick={() => setAmount(max)}>Use suggested</button></div><div className="amountInput"><input
  type="number"
  step="any"
  min="0"
  inputMode="decimal"
  value={amount}
  onChange={(e) => setAmount(e.target.value)}
  placeholder="0.000"
/><b>ETH</b></div></label>{creditor && <div className="payPreview"><div className="miniAvatar large">{displayName(creditor).slice(0,1).toUpperCase()}</div><div><span>Recipient</span><strong>{displayName(creditor)}</strong><small>{shortAddress(creditor)}</small></div><div className="payAmount">{amount || "0"} ETH</div></div>}<div className="modalActions"><button type="button" className="secondaryButton" onClick={onClose}>Cancel</button><button className="primaryButton" disabled={!creditor || !amount || Number(amount) <= 0}>Confirm with MetaMask</button></div></form>}
  </Modal>;
}
