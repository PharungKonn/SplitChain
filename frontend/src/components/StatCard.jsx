export default function StatCard({ label, value, hint, tone = "default", icon: Icon }) {
  return <div className={`statCard ${tone}`}>
    <div className="statTop"><span>{label}</span>{Icon && <div className="statIcon"><Icon size={18}/></div>}</div>
    <strong className="statValue">{value}</strong>
    {hint && <small>{hint}</small>}
  </div>;
}
