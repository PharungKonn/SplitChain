import { LayoutDashboard, UsersRound, ReceiptText, Activity, WalletCards, Sparkles } from "lucide-react";
import Logo from "./Logo.jsx";

const items = [
  ["dashboard", LayoutDashboard, "Dashboard"],
  ["groups", UsersRound, "Groups"],
  ["expenses", ReceiptText, "Expenses"],
  ["activity", Activity, "Activity"],
  ["wallet", WalletCards, "Wallet"],
];

export default function Sidebar({ active, onChange }) {
  return <aside className="sidebar">
    <Logo />
    <nav className="navList">
      <div className="navLabel">Workspace</div>
      {items.map(([id, Icon, label]) => (
        <button key={id} className={active === id ? "navItem active" : "navItem"} onClick={() => onChange(id)}>
          <Icon size={18} strokeWidth={1.9} /><span>{label}</span>
        </button>
      ))}
    </nav>
    <div className="sidebarPromo">
      <div className="promoIcon"><Sparkles size={16}/></div>
      <strong>Built on Ethereum</strong>
      <p>Every balance update and settlement is backed by your smart contract.</p>
    </div>
  </aside>;
}
