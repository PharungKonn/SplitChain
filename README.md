# SplitChain Final V3.1

A presentation-ready redesign of SplitChain. The Solidity/Hardhat backend stays intentionally stable while the frontend has been rebuilt as a premium fintech-style DApp.

## What V3 adds

- Premium landing/connect screen
- Dashboard with group hero banner, stats, quick actions and recent activity
- Groups workspace with search, active/closed states and member management
- Local member nicknames (stored in browser localStorage; blockchain still uses wallet addresses)
- Equal split expense flow
- Exact-amount split flow with live validation
- Expense search and Equal/Exact filters
- Activity timeline with expense/settlement filters
- Suggested settlement UI
- Transaction progress modal (wallet approval → confirmation → refresh)
- Wallet/network diagnostics and copy buttons
- Responsive desktop/tablet/mobile layout
- Componentized React frontend rather than one giant App.jsx

## Stack

- Solidity 0.8.24
- Hardhat 2.29.0
- ethers.js 6
- React 18 + Vite
- lucide-react icons
- MetaMask

## First-time setup

Open the entire project folder in VS Code.

```bash
npm install
npm run frontend:install
npm run compile
npm test
```

You should get successful compilation and the existing SplitChain tests.

## Normal local workflow

Use three terminals.

### Terminal 1 — local Ethereum blockchain

```bash
npm run node
```

Keep this open. In MetaMask use the Hardhat Local network:

```text
RPC URL: http://127.0.0.1:8545
Chain ID: 31337
Currency: ETH
```

Import Hardhat test accounts only for local testing. Never send real ETH to these development accounts.

### Terminal 2 — deploy SplitChain

```bash
npm run deploy:local
```

The deploy script automatically writes the current contract address to:

```text
frontend/src/deployment.json
```

### Terminal 3 — premium frontend

```bash
npm run frontend:dev
```

Open the Vite URL, normally `http://localhost:5173`.

## Important when Hardhat restarts

Stopping `npm run node` destroys the local chain state. The next time you start the node, run `npm run deploy:local` again before using the frontend.

## Suggested demo

1. Account A creates `Phuket Trip`.
2. A adds Accounts B and C.
3. Give B and C nicknames in the Groups tab.
4. Add an equal split Hotel expense.
5. Add a second expense with Exact amounts.
6. Switch to B and open `Settle up`.
7. Pay A through MetaMask.
8. Open Activity to show the settlement on-chain.
9. Open Wallet to explain chain ID, contract address and wallet separation.
10. Settle all balances and let A close the group.

## Frontend architecture

```text
frontend/src/
├── components/
│   ├── ExpenseModal.jsx
│   ├── Logo.jsx
│   ├── MemberRow.jsx
│   ├── Modal.jsx
│   ├── SettlementModal.jsx
│   ├── Sidebar.jsx
│   ├── StatCard.jsx
│   ├── Topbar.jsx
│   └── TransactionModal.jsx
├── hooks/
│   ├── useNicknames.js
│   └── useSplitChain.js
├── pages/
│   ├── ActivityPage.jsx
│   ├── Dashboard.jsx
│   ├── Expenses.jsx
│   ├── Groups.jsx
│   └── WalletPage.jsx
├── utils/
│   └── format.js
├── App.jsx
├── contract.js
├── deployment.json
├── main.jsx
└── styles.css
```

The contract remains the source of truth for groups, expenses, balances and settlements. Search, filters, nicknames, visual summaries and navigation are frontend features.


## Final UI refinement

V3.1 is the presentation-ready build. The landing hero has tighter composition and larger typography, small text throughout the dashboard has been increased for readability, and the browser-style current-group select has been replaced with a custom group switcher showing member count, state, and your balance.
