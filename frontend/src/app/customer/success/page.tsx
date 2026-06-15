"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const sla = searchParams.get("sla");
  const method = searchParams.get("method");
  const info = searchParams.get("info");

  return (
    <div className="glass-panel" style={{textAlign: "center"}}>
      <div style={{fontSize: "4rem", marginBottom: "1rem"}}>✅</div>
      <h2 style={{marginBottom: "1.5rem", color: "var(--text-secondary)"}}>Thank You For Your Order!</h2>
      
      <div style={{fontSize: "1.25rem", marginBottom: "1rem"}}>
        Your Order ID is <strong style={{color: "white"}}>#{orderId}</strong>
      </div>
      
      <div style={{color: "var(--accent-cyan)", marginBottom: "2rem", fontSize: "1.1rem"}}>
        Estimated Delivery: <strong>{sla} Days</strong>
        {sla === "2" && <p style={{color: "#10b981", marginTop: "0.5rem", fontSize: "0.95rem"}}>✨ Good news! Your prescription is In-House for ASAP Delivery!</p>}
        {sla !== "2" && <p style={{color: "var(--text-secondary)", marginTop: "0.5rem", fontSize: "0.95rem"}}>🛠️ Your custom lenses are being manufactured.</p>}
      </div>

      <div style={{background: "rgba(255,255,255,0.05)", padding: "1.5rem", borderRadius: "8px", marginBottom: "2rem"}}>
        <p style={{color: "var(--text-secondary)"}}>We have sent a confirmation to your <strong>{method}</strong>:</p>
        <p style={{fontWeight: "bold", marginTop: "0.5rem", fontSize: "1.1rem"}}>{info}</p>
      </div>

      <div style={{display: "flex", gap: "1rem", justifyContent: "center"}}>
        <Link href="/customer" className="action-btn" style={{textDecoration: "none"}}>
          Place Another Order
        </Link>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <main className="dashboard-container" style={{maxWidth: "600px", marginTop: "4rem"}}>
      <Suspense fallback={<div>Loading...</div>}>
        <SuccessContent />
      </Suspense>
    </main>
  );
}
