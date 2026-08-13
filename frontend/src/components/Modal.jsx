import { X } from "lucide-react";
export default function Modal({ open, onClose, title, subtitle, children, wide = false }) {
  if (!open) return null;
  return <div className="modalBackdrop" onMouseDown={onClose}>
    <section className={`modal ${wide ? "wide" : ""}`} onMouseDown={(e) => e.stopPropagation()}>
      <div className="modalHeader"><div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div><button className="iconButton" onClick={onClose}><X size={18}/></button></div>
      {children}
    </section>
  </div>;
}
