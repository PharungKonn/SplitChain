import { useEffect, useMemo, useState } from "react";
import { Check, Equal, ListChecks, ReceiptText } from "lucide-react";
import Modal from "./Modal.jsx";
import { shortAddress } from "../utils/format.js";

export default function ExpenseModal({ open, onClose, members, account, displayName, onEqual, onExact }) {
  const [mode, setMode] = useState("equal");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(account || "");
  const [selected, setSelected] = useState([]);
  const [shares, setShares] = useState({});

  useEffect(() => {
    if (open) { setTitle(""); setAmount(""); setPaidBy(account || members[0] || ""); setSelected([...members]); setShares({}); setMode("equal"); }
  }, [open, account, members]);

  const assigned = useMemo(() => selected.reduce((sum, m) => sum + Number(shares[m] || 0), 0), [selected, shares]);
  const total = Number(amount || 0);
  const exactValid = mode === "exact" && total > 0 && selected.length > 0 && Math.abs(assigned - total) < 1e-10 && selected.every(m => Number(shares[m] || 0) > 0);
  const equalShare = selected.length && total ? total / selected.length : 0;

  function toggle(member) {
    setSelected((current) => current.includes(member) ? current.filter(x => x !== member) : [...current, member]);
  }

  async function submit(e) {
    e.preventDefault();
    if (!title.trim() || !amount || !paidBy || !selected.length) return;
    let result;
    if (mode === "equal") result = await onEqual({ title, amount, paidBy, participants: selected });
    else if (exactValid) result = await onExact({ title, amount, paidBy, participants: selected, shares: selected.map(m => String(shares[m])) });
    if (result?.ok) onClose();
  }

  return <Modal open={open} onClose={onClose} title="Add an expense" subtitle="Record who paid and how the cost should be split." wide>
    <div className="segmented"><button className={mode === "equal" ? "active" : ""} onClick={() => setMode("equal")}><Equal size={16}/> Equal split</button><button className={mode === "exact" ? "active" : ""} onClick={() => setMode("exact")}><ListChecks size={16}/> Exact amounts</button></div>
    <form onSubmit={submit} className="modalForm">
      <div className="formGrid two"><label><span>Expense name</span><div className="inputWithIcon"><ReceiptText size={16}/><input value={title} onChange={e => setTitle(e.target.value)} placeholder="Dinner, hotel, taxi…" autoFocus /></div></label><label><span>Total amount</span><div className="amountInput"><input type="number" step="0.000001" min="0" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.000"/><b>ETH</b></div></label></div>
      <label><span>Paid by</span><select value={paidBy} onChange={e => setPaidBy(e.target.value)}>{members.map(m => <option key={m} value={m}>{displayName(m)} · {shortAddress(m)}</option>)}</select></label>
      <div><div className="fieldHead"><span>Split between</span><small>{selected.length} selected</small></div><div className="participantList">{members.map(m => <div className={selected.includes(m) ? "participantRow selected" : "participantRow"} key={m}><button type="button" className="participantIdentity" onClick={() => toggle(m)}><span className="checkboxFake">{selected.includes(m) && <Check size={13}/>}</span><span className="miniAvatar">{displayName(m).slice(0,1).toUpperCase()}</span><span><strong>{displayName(m)}</strong><small>{shortAddress(m)}</small></span></button>{mode === "exact" && selected.includes(m) ? <div className="shareInput"><input type="number" step="0.000001" min="0" value={shares[m] || ""} onChange={e => setShares(s => ({...s, [m]: e.target.value}))} placeholder="0.000"/><span>ETH</span></div> : mode === "equal" && selected.includes(m) ? <span className="equalPreview">{equalShare ? equalShare.toFixed(6).replace(/0+$/,'').replace(/\.$/,'') : "0"} ETH</span> : null}</div>)}</div></div>
      {mode === "exact" && <div className={exactValid ? "splitCheck valid" : "splitCheck"}><div><span>Assigned</span><strong>{assigned.toFixed(6)} / {total.toFixed(6)} ETH</strong></div><div className="progressTrack"><span style={{width: `${Math.min(100, total ? (assigned/total)*100 : 0)}%`}} /></div><small>{exactValid ? "Exact split is balanced." : total ? `${Math.abs(total-assigned).toFixed(6)} ETH ${assigned < total ? "remaining" : "over"}.` : "Enter the total and each member share."}</small></div>}
      <div className="modalActions"><button type="button" className="secondaryButton" onClick={onClose}>Cancel</button><button className="primaryButton" disabled={mode === "exact" ? !exactValid || !title.trim() : !title.trim() || !amount || !selected.length}>Add expense</button></div>
    </form>
  </Modal>;
}
