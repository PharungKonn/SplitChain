import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, UsersRound } from "lucide-react";
import { signedEth } from "../utils/format.js";

export default function GroupSwitcher({ groups, selectedGroupId, setSelectedGroupId }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const selected = groups.find((group) => group.id === selectedGroupId) || groups[0];

  useEffect(() => {
    function onPointerDown(event) {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  if (!selected) return null;

  return (
    <div className="groupSwitcher" ref={wrapRef}>
      <span className="topbarLabel">Current group</span>
      <button className={open ? "groupSwitcherButton open" : "groupSwitcherButton"} onClick={() => setOpen((v) => !v)}>
        <div className="groupSwitcherInitial">{selected.name.slice(0, 1).toUpperCase()}</div>
        <div className="groupSwitcherText">
          <strong>{selected.name}</strong>
          <small><UsersRound size={13} /> {selected.memberCount} members · {selected.active ? "Active" : "Closed"}</small>
        </div>
        <div className="groupSwitcherBalance">
          <small>Your balance</small>
          <strong>{signedEth(selected.userBalance)}</strong>
        </div>
        <ChevronDown className={open ? "rotate" : ""} size={18} />
      </button>

      {open && (
        <div className="groupSwitcherMenu">
          <div className="groupMenuHeader">
            <div><strong>Switch group</strong><span>{groups.length} available</span></div>
          </div>
          <div className="groupMenuList">
            {groups.map((group) => (
              <button
                key={group.id}
                className={group.id === selectedGroupId ? "groupMenuItem selected" : "groupMenuItem"}
                onClick={() => {
                  setSelectedGroupId(group.id);
                  setOpen(false);
                }}
              >
                <div className="groupMenuInitial">{group.name.slice(0, 1).toUpperCase()}</div>
                <div className="groupMenuText">
                  <strong>{group.name}</strong>
                  <span>{group.memberCount} members · {group.active ? "Active" : "Closed"}</span>
                </div>
                <div className="groupMenuRight">
                  <strong>{signedEth(group.userBalance)}</strong>
                  {group.id === selectedGroupId && <Check size={16} />}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
