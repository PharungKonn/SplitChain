import { useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import ExpenseModal from "./components/ExpenseModal.jsx";
import SettlementModal from "./components/SettlementModal.jsx";
import TransactionModal from "./components/TransactionModal.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Groups from "./pages/Groups.jsx";
import Expenses from "./pages/Expenses.jsx";
import ActivityPage from "./pages/ActivityPage.jsx";
import WalletPage from "./pages/WalletPage.jsx";
import { useSplitChain } from "./hooks/useSplitChain.js";
import { useNicknames } from "./hooks/useNicknames.js";

export default function App() {
  const data = useSplitChain();
  const names = useNicknames();
  const [tab, setTab] = useState("dashboard");
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [settleOpen, setSettleOpen] = useState(false);

  if (!data.account) {
    return (
      <div className="landing">
        <div className="landingGlow a"></div>
        <div className="landingGlow b"></div>

        <div className="landingNav">
          <div className="landingLogo">
            <div className="landingMark"><span></span><span></span></div>
            <strong>SplitChain</strong>
          </div>
          <span>Hardhat · Ethereum · MetaMask</span>
        </div>

        <main className="landingMain">
          <section className="landingCopy">
            <div className="landingBadge">A better way to split</div>
            <h1>
              Shared expenses.<br />
              <em>Zero awkward math.</em>
            </h1>
            <p>
              Keep group spending clear, calculate balances automatically, and settle with ETH — all in one polished on-chain workspace.
            </p>

            <div className="landingActions">
              <button className="landingPrimary" onClick={data.connect}>
                Connect MetaMask <span>→</span>
              </button>
              <div className="landingTrust">
                <span>✓ Local Hardhat ready</span>
                <span>✓ No real ETH required</span>
              </div>
            </div>

            <div className="landingHighlights">
              <div><strong>Equal + exact</strong><span>Flexible expense splits</span></div>
              <div><strong>On-chain</strong><span>Transparent settlements</span></div>
              <div><strong>Multi-wallet</strong><span>Built for real groups</span></div>
            </div>
          </section>

          <section className="landingVisual">
            <div className="previewCaption">LIVE GROUP PREVIEW</div>
            <div className="landingPreview">
              <div className="previewTop">
                <div>
                  <span>Phuket Trip</span>
                  <small>3 members · 4 expenses</small>
                </div>
                <b>Active</b>
              </div>
              <div className="previewStats">
                <div><span>You owe</span><strong>0.003 ETH</strong></div>
                <div><span>You are owed</span><strong>0.006 ETH</strong></div>
                <div><span>Total spent</span><strong>0.027 ETH</strong></div>
              </div>
              <div className="previewRows">
                <div><i>A</i><span>Alice paid for Hotel</span><b>0.009 ETH</b></div>
                <div><i className="mint">B</i><span>Bob settled Alice</span><b>0.003 ETH</b></div>
                <div><i className="blue">C</i><span>Charlie paid for Dinner</span><b>0.015 ETH</b></div>
              </div>
            </div>
            <div className="floatingNote noteOne"><span>✓</span> Balances updated</div>
            <div className="floatingNote noteTwo"><span>↗</span> Settlement confirmed</div>
          </section>
        </main>

        {data.message && <div className="landingError">{data.message}</div>}
      </div>
    );
  }

  const pages = {
    dashboard: (
      <Dashboard
        data={data}
        {...names}
        openExpense={() => setExpenseOpen(true)}
        openSettle={() => setSettleOpen(true)}
        goGroups={() => setTab("groups")}
        goActivity={() => setTab("activity")}
      />
    ),
    groups: <Groups data={data} {...names} />,
    expenses: <Expenses data={data} displayName={names.displayName} openExpense={() => setExpenseOpen(true)} />,
    activity: <ActivityPage data={data} displayName={names.displayName} />,
    wallet: <WalletPage data={data} displayName={names.displayName} />,
  };

  return (
    <div className="appShell">
      <Sidebar active={tab} onChange={setTab} />
      <div className="appMain">
        <Topbar
          account={data.account}
          chainId={data.chainId}
          selectedGroup={data.selectedGroup}
          groups={data.groups}
          selectedGroupId={data.selectedGroupId}
          setSelectedGroupId={data.setSelectedGroupId}
          onConnect={data.connect}
          onRefresh={data.refreshAll}
          displayName={names.displayName}
        />
        {data.message && <div className="globalNotice">{data.message}</div>}
        <main className="content">{pages[tab]}</main>
      </div>

      <ExpenseModal
        open={expenseOpen}
        onClose={() => setExpenseOpen(false)}
        members={data.members}
        account={data.account}
        displayName={names.displayName}
        onEqual={data.addEqualExpense}
        onExact={data.addExactExpense}
      />
      <SettlementModal
        open={settleOpen}
        onClose={() => setSettleOpen(false)}
        myBalance={data.myBalance}
        creditors={data.creditors}
        balances={data.balances}
        displayName={names.displayName}
        onSettle={data.settleDebt}
      />
      <TransactionModal tx={data.tx} setTx={data.setTx} />
    </div>
  );
}
