import { useEffect, useState } from "react";
import { shortAddress } from "../utils/format.js";

const KEY = "splitchain.nicknames.v3";

export function useNicknames() {
  const [nicknames, setNicknames] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); }
    catch { return {}; }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(nicknames));
  }, [nicknames]);

  function setNickname(address, name) {
    const key = address.toLowerCase();
    setNicknames((current) => {
      const next = { ...current };
      const clean = name.trim();
      if (clean) next[key] = clean;
      else delete next[key];
      return next;
    });
  }

  function displayName(address) {
    return nicknames[address?.toLowerCase()] || shortAddress(address);
  }

  return { nicknames, setNickname, displayName };
}
