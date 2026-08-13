import { ArrowRight, HandCoins, Plus, ReceiptText, TrendingDown, TrendingUp, UsersRound, WalletCards } from "lucide-react";
import StatCard from "../components/StatCard.jsx";
import MemberRow from "../components/MemberRow.jsx";
import { dateTime, eth, shortAddress, signedEth } from "../utils/format.js";

export default function Dashboard({ data, displayName, setNickname, openExpense, openSettle, goGroups, goActivity }) {
  const { selectedGroup:g, members, balances, expenses, settlements, account, myBalance, creditors } = data;
  if (!g) return <div className="emptyPage"><div className="emptyOrb">S</div><h2>Create your first group</h2><p>Groups keep expenses, balances and settlements organized on-chain.</p><button className="primaryButton" onClick={goGroups}>Go to Groups</button></div>;
  const totalSpent = expenses.reduce((s,e)=>s+BigInt(e.amount),0n);
  const owe = myBalance < 0n ? -myBalance : 0n;
  const owed = myBalance > 0n ? myBalance : 0n;
  const activity = [...expenses.map(e=>({type:'expense',timestamp:Number(e.timestamp),data:e})), ...settlements.map(s=>({type:'settlement',timestamp:Number(s.timestamp),data:s}))].sort((a,b)=>b.timestamp-a.timestamp).slice(0,5);
  return <>
    <section className="heroBanner">
      <div className="heroGlow one"></div><div className="heroGlow two"></div>
      <div className="heroCopy"><div className="heroKicker"><span className="liveDot"></span>{g.active ? "ACTIVE GROUP" : "CLOSED GROUP"}</div><h1>{g.name}</h1><p>Everything your group owes, spends and settles — transparent and synced to Ethereum.</p><div className="heroMeta"><span><UsersRound size={15}/>{members.length} members</span><span><ReceiptText size={15}/>{expenses.length} expenses</span><span><WalletCards size={15}/>{eth(totalSpent)} total</span></div></div>
      <div className="heroActions"><button className="lightButton" onClick={openExpense}><Plus size={17}/> Add expense</button><button className="glassButton" onClick={openSettle}><HandCoins size={17}/> Settle up</button></div>
    </section>
    <section className="statsGrid"><StatCard label="Total spent" value={eth(totalSpent)} hint={`${expenses.length} recorded expenses`} icon={ReceiptText}/><StatCard label="You owe" value={eth(owe)} hint={owe ? "Ready to settle" : "Nothing due"} tone="coral" icon={TrendingDown}/><StatCard label="You are owed" value={eth(owed)} hint={owed ? `${creditors.length || 1} balance to receive` : "No money to collect"} tone="mint" icon={TrendingUp}/><StatCard label="Members" value={members.length} hint="Wallets in this group" tone="blue" icon={UsersRound}/></section>
    <section className="dashboardGrid">
      <div className="panel span7"><div className="panelHeader"><div><span className="eyebrow">People</span><h3>Balances</h3></div><button className="textAction" onClick={goGroups}>Manage group <ArrowRight size={15}/></button></div><div className="memberRows">{members.slice(0,5).map(m=><MemberRow key={m} address={m} balance={balances[m.toLowerCase()]??0n} creator={g.creator} account={account} displayName={displayName} setNickname={setNickname}/>)}</div></div>
      <div className="panel span5"><div className="panelHeader"><div><span className="eyebrow">Quick settle</span><h3>{myBalance < 0n ? "Payments to make" : "You’re balanced"}</h3></div></div>{myBalance < 0n ? <div className="suggestionList">{creditors.slice(0,4).map(m=><button key={m} className="suggestion" onClick={openSettle}><div className="miniAvatar">{displayName(m).slice(0,1).toUpperCase()}</div><div><strong>Pay {displayName(m)}</strong><small>{shortAddress(m)}</small></div><span>{signedEth(balances[m.toLowerCase()])}</span></button>)}</div> : <div className="calmState"><div className="checkOrb">✓</div><strong>No payments needed</strong><p>Your net balance is {signedEth(myBalance)}.</p></div>}</div>
      <div className="panel span12"><div className="panelHeader"><div><span className="eyebrow">Latest</span><h3>Recent activity</h3></div><button className="textAction" onClick={goActivity}>View all <ArrowRight size={15}/></button></div><div className="activityTable">{activity.length ? activity.map((item,i)=>item.type==='expense'?<div className="activityRow" key={`e${item.data.id}`}><div className="activityIcon expense"><ReceiptText size={17}/></div><div><strong>{item.data.title}</strong><small>Paid by {displayName(item.data.paidBy)} · {item.data.splitType===0n?'Equal split':'Exact split'}</small></div><span>{dateTime(item.timestamp)}</span><b>{eth(item.data.amount)}</b></div>:<div className="activityRow" key={`s${i}`}><div className="activityIcon settle"><HandCoins size={17}/></div><div><strong>{displayName(item.data.from)} paid {displayName(item.data.to)}</strong><small>{shortAddress(item.data.from)} → {shortAddress(item.data.to)}</small></div><span>{dateTime(item.timestamp)}</span><b>{eth(item.data.amount)}</b></div>) : <div className="inlineEmpty">No activity yet. Add your first expense.</div>}</div></div>
    </section>
  </>;
}
