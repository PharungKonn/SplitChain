import deployment from "./deployment.json";

export const CONTRACT_ADDRESS = deployment.address;
export const EXPECTED_CHAIN_ID = BigInt(deployment.chainId || "31337");

export const ABI = [
  "function groupCount() view returns (uint256)",
  "function groups(uint256) view returns (uint256 id, string name, address creator, bool active, uint256 createdAt)",
  "function isMember(uint256,address) view returns (bool)",
  "function createGroup(string name) returns (uint256)",
  "function addMember(uint256 groupId,address member)",
  "function addEqualExpense(uint256 groupId,string title,uint256 amount,address paidBy,address[] participants)",
  "function addExactExpense(uint256 groupId,string title,uint256 amount,address paidBy,address[] participants,uint256[] shares)",
  "function settleDebt(uint256 groupId,address creditor) payable",
  "function closeGroup(uint256 groupId)",
  "function getGroupMembers(uint256 groupId) view returns (address[])",
  "function getUserGroups(address user) view returns (uint256[])",
  "function getBalance(uint256 groupId,address user) view returns (int256)",
  "function getExpenses(uint256 groupId) view returns ((uint256 id,string title,uint256 amount,address paidBy,uint256 timestamp,uint8 splitType)[])",
  "function getSettlements(uint256 groupId) view returns ((address from,address to,uint256 amount,uint256 timestamp)[])",
  "event GroupCreated(uint256 indexed groupId,string name,address indexed creator)",
  "event MemberAdded(uint256 indexed groupId,address indexed member)",
  "event ExpenseAdded(uint256 indexed groupId,uint256 indexed expenseId,string title,uint256 amount,address indexed paidBy,uint8 splitType)",
  "event DebtSettled(uint256 indexed groupId,address indexed from,address indexed to,uint256 amount)",
  "event GroupClosed(uint256 indexed groupId)"
];
