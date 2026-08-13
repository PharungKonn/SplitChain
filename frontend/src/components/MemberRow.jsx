import { Pencil, Check, X } from "lucide-react";
import { useState } from "react";
import { balanceTone, shortAddress, signedEth } from "../utils/format.js";
export default function MemberRow({ address, balance, creator, account, displayName, setNickname }) {
  const [edit, setEdit] = useState(false); const [name, setName] = useState(displayName(address));
  function save() { setNickname(address, name === shortAddress(address) ? "" : name); setEdit(false); }
  return <div className="memberRow"><div className="memberIdentity"><div className="memberAvatar">{displayName(address).slice(0,1).toUpperCase()}</div><div>{edit ? <div className="inlineEdit"><input value={name} onChange={e=>setName(e.target.value)} autoFocus/><button onClick={save}><Check size={14}/></button><button onClick={()=>setEdit(false)}><X size={14}/></button></div> : <div className="memberNameLine"><strong>{displayName(address)}</strong><button className="tinyIcon" onClick={()=>{setName(displayName(address));setEdit(true)}}><Pencil size={12}/></button></div>}<small>{shortAddress(address)} {address.toLowerCase()===creator?.toLowerCase()?"· Creator":""} {address.toLowerCase()===account?.toLowerCase()?"· You":""}</small></div></div><span className={`balanceBadge ${balanceTone(balance)}`}>{signedEth(balance)}</span></div>;
}
