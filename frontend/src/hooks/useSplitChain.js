import { useCallback, useEffect, useMemo, useState } from "react";
import { BrowserProvider, Contract, formatEther, parseEther } from "ethers";
import { ABI, CONTRACT_ADDRESS, EXPECTED_CHAIN_ID } from "../contract.js";

export function useSplitChain() {
  const [provider, setProvider] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState(0n);
  const [walletBalance, setWalletBalance] = useState("0");
  const [message, setMessage] = useState("");
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [balances, setBalances] = useState({});
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tx, setTx] = useState({ open: false, title: "", status: "idle", hash: "", error: "" });

  const selectedId = useMemo(() => selectedGroupId ? BigInt(selectedGroupId) : null, [selectedGroupId]);

  const refreshWallet = useCallback(async (p = provider, address = account) => {
    if (!p || !address) return;
    const [network, balance] = await Promise.all([p.getNetwork(), p.getBalance(address)]);
    setChainId(network.chainId);
    setWalletBalance(formatEther(balance));
  }, [provider, account]);

  const loadGroups = useCallback(async (instance = contract, address = account) => {
    if (!instance || !address) return [];
    const ids = await instance.getUserGroups(address);
    const cards = await Promise.all(ids.map(async (id) => {
      const [g, memberList, userBalance] = await Promise.all([
        instance.groups(id),
        instance.getGroupMembers(id),
        instance.getBalance(id, address),
      ]);
      return {
        id: g.id.toString(), name: g.name, creator: g.creator, active: g.active,
        createdAt: Number(g.createdAt), memberCount: memberList.length, userBalance
      };
    }));
    setGroups(cards);
    if (!selectedGroupId && cards.length) setSelectedGroupId(cards[0].id);
    return cards;
  }, [contract, account, selectedGroupId]);

  const loadSelectedGroup = useCallback(async (instance = contract, groupId = selectedId) => {
    if (!instance || !groupId) {
      setSelectedGroup(null); setMembers([]); setBalances({}); setExpenses([]); setSettlements([]);
      return;
    }
    setLoading(true);
    try {
      const [g, memberList, exp, st] = await Promise.all([
        instance.groups(groupId),
        instance.getGroupMembers(groupId),
        instance.getExpenses(groupId),
        instance.getSettlements(groupId),
      ]);
      const pairs = await Promise.all(memberList.map(async (member) => [
        member.toLowerCase(), await instance.getBalance(groupId, member)
      ]));
      setSelectedGroup({ id: g.id.toString(), name: g.name, creator: g.creator, active: g.active, createdAt: Number(g.createdAt) });
      setMembers(memberList);
      setBalances(Object.fromEntries(pairs));
      setExpenses(exp);
      setSettlements(st);
    } catch (error) {
      setMessage(error.shortMessage || error.message);
    } finally { setLoading(false); }
  }, [contract, selectedId]);

  const connect = useCallback(async () => {
    if (!window.ethereum) { setMessage("MetaMask is not installed."); return false; }
    if (!CONTRACT_ADDRESS) { setMessage("Deploy SplitChain first with npm run deploy:local."); return false; }
    try {
      const p = new BrowserProvider(window.ethereum);
      await p.send("eth_requestAccounts", []);
      const network = await p.getNetwork();
      if (network.chainId !== EXPECTED_CHAIN_ID) {
        setMessage(`Wrong network. Switch MetaMask to Hardhat Local (Chain ID ${EXPECTED_CHAIN_ID}).`);
        return false;
      }
      const signer = await p.getSigner();
      const address = await signer.getAddress();
      const instance = new Contract(CONTRACT_ADDRESS, ABI, signer);
      setProvider(p); setContract(instance); setAccount(address); setChainId(network.chainId);
      setWalletBalance(formatEther(await p.getBalance(address)));
      setMessage("");
      await loadGroups(instance, address);
      return true;
    } catch (error) {
      setMessage(error.shortMessage || error.message);
      return false;
    }
  }, [loadGroups]);

  async function runTx(title, factory) {
    try {
      setTx({ open: true, title, status: "confirm", hash: "", error: "" });
      const pending = await factory();
      setTx({ open: true, title, status: "pending", hash: pending.hash, error: "" });
      await pending.wait();
      setTx({ open: true, title, status: "success", hash: pending.hash, error: "" });
      const cards = await loadGroups();
      await loadSelectedGroup();
      await refreshWallet();
      return { ok: true, cards };
    } catch (error) {
      const text = error.shortMessage || error.reason || error.message;
      setTx({ open: true, title, status: "error", hash: "", error: text });
      return { ok: false, error: text };
    }
  }

  async function createGroup(name) {
    const result = await runTx("Creating group", () => contract.createGroup(name.trim()));
    if (result.ok) {
      const ids = await contract.getUserGroups(account);
      if (ids.length) setSelectedGroupId(ids[ids.length - 1].toString());
    }
    return result;
  }
  async function addMember(address) { return runTx("Adding member", () => contract.addMember(selectedId, address)); }
  async function addEqualExpense({ title, amount, paidBy, participants }) {
    return runTx("Adding expense", () => contract.addEqualExpense(selectedId, title.trim(), parseEther(amount), paidBy, participants));
  }
  async function addExactExpense({ title, amount, paidBy, participants, shares }) {
    return runTx("Adding exact split", () => contract.addExactExpense(selectedId, title.trim(), parseEther(amount), paidBy, participants, shares.map(parseEther)));
  }
  async function settleDebt(creditor, amount) {
    return runTx("Settling balance", () => contract.settleDebt(selectedId, creditor, { value: parseEther(amount) }));
  }
  async function closeGroup() { return runTx("Closing group", () => contract.closeGroup(selectedId)); }

  const refreshAll = useCallback(async () => {
    await loadGroups();
    await loadSelectedGroup();
    await refreshWallet();
  }, [loadGroups, loadSelectedGroup, refreshWallet]);

  useEffect(() => { if (contract && selectedId) loadSelectedGroup(); }, [contract, selectedId, loadSelectedGroup]);

  useEffect(() => {
    if (!window.ethereum) return;
    const reload = () => window.location.reload();
    window.ethereum.on("accountsChanged", reload);
    window.ethereum.on("chainChanged", reload);
    return () => {
      window.ethereum.removeListener("accountsChanged", reload);
      window.ethereum.removeListener("chainChanged", reload);
    };
  }, []);

  const myBalance = account ? balances[account.toLowerCase()] ?? 0n : 0n;
  const creditors = members.filter((m) => (balances[m.toLowerCase()] ?? 0n) > 0n);

  return {
    provider, contract, account, chainId, walletBalance, message, groups,
    selectedGroupId, setSelectedGroupId, selectedGroup, members, balances,
    expenses, settlements, loading, tx, setTx, myBalance, creditors,
    connect, refreshAll, createGroup, addMember, addEqualExpense, addExactExpense,
    settleDebt, closeGroup
  };
}
