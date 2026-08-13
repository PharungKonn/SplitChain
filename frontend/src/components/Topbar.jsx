import { Circle, Copy, RefreshCw } from "lucide-react";
import { shortAddress } from "../utils/format.js";
import GroupSwitcher from "./GroupSwitcher.jsx";

export default function Topbar({ account, chainId, groups, selectedGroupId, setSelectedGroupId, onConnect, onRefresh, displayName }) {
  async function copy() {
    if (account) await navigator.clipboard.writeText(account);
  }

  return (
    <header className="topbar">
      <div className="groupSelectWrap">
        {groups.length ? (
          <GroupSwitcher groups={groups} selectedGroupId={selectedGroupId} setSelectedGroupId={setSelectedGroupId} />
        ) : (
          <div className="emptyWorkspaceLabel">
            <span className="topbarLabel">Workspace</span>
            <strong>No group selected</strong>
          </div>
        )}
      </div>

      <div className="topActions">
        <button className="iconButton" onClick={onRefresh} title="Refresh">
          <RefreshCw size={18} />
        </button>
        <div className="networkPill">
          <Circle size={8} fill="currentColor" /> Hardhat · {chainId ? chainId.toString() : "—"}
        </div>
        <button className="walletPill" onClick={account ? copy : onConnect}>
          <div className="walletAvatar">{account ? displayName(account).slice(0, 1).toUpperCase() : "W"}</div>
          <div>
            <strong>{account ? displayName(account) : "Connect wallet"}</strong>
            <small>{account ? shortAddress(account) : "MetaMask"}</small>
          </div>
          {account && <Copy size={15} />}
        </button>
      </div>
    </header>
  );
}
