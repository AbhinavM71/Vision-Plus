"use client";

import { useState, useEffect } from "react";

export default function Dashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [selectedOrder, setSelectedOrder] = useState<any>(null); // For Status Update Modal
  const [viewDetailsOrder, setViewDetailsOrder] = useState<any>(null); // For Detailed View Modal
  
  const [newStage, setNewStage] = useState("");
  const [delayReason, setDelayReason] = useState("");
  const [failReason, setFailReason] = useState("");
  const [predictions, setPredictions] = useState<Record<number, any>>({});
  const [activeTab, setActiveTab] = useState("Active");
  
  // Filters
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterLens, setFilterLens] = useState("All");
  const [filterStore, setFilterStore] = useState("All");
  
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  // Live Timer State
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    fetchOrders();
    // Start live ticking timer
    const interval = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/orders/`);
      const data = await res.json();
      setOrders(data);
      setLoading(false);
      
      // For each active order, fetch AI prediction
      data.forEach((order: any) => {
        if (order.current_stage !== "Delivered") {
          predictBreach(order);
        }
      });
    } catch (err) {
      console.error("Failed to fetch orders", err);
    }
  };

  const predictBreach = async (order: any) => {
    try {
      const updatedTime = new Date(order.stage_updated_at + "Z").getTime();
      const now = new Date().getTime();
      const timeInStageHours = (now - updatedTime) / (1000 * 60 * 60);

      const res = await fetch(`${API_URL}/predict-breach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: order.id,
          lens_type: order.lens_type,
          current_stage: order.current_stage,
          is_in_stock: order.sla_days === 2,
          sla_days: order.sla_days,
          store_location: order.store_location,
          delay_reason: order.delay_reason,
          customer_address: order.customer_address
        })
      });
      const data = await res.json();
      setPredictions(prev => ({ ...prev, [order.id]: data }));
    } catch (err) {
      // Ignored
    }
  };

  const updateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${API_URL}/orders/${selectedOrder.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          new_stage: newStage,
          delay_reason: newStage === "failed" ? failReason : (delayReason || null)
        })
      });
      setSelectedOrder(null);
      setNewStage("");
      setDelayReason("");
      setFailReason("");
      fetchOrders(); // Refresh table
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const getTimeRemaining = (createdAt: string, slaDays: number) => {
    const createdTime = new Date(createdAt + "Z").getTime(); 
    const slaTime = createdTime + (slaDays * 24 * 60 * 60 * 1000);
    const diffMs = slaTime - currentTime;
    
    const isBreached = diffMs < 0;
    const absDiff = Math.abs(diffMs);
    
    const h = Math.floor(absDiff / (1000 * 60 * 60));
    const m = Math.floor((absDiff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((absDiff % (1000 * 60)) / 1000);
    
    // Formatting with padded zeros
    const format = `${h}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
    
    return { text: isBreached ? `Breached by ${format}` : format, isBreached };
  };

  const filteredOrders = orders.filter(o => {
    // 1. Tab Filter
    const isCompleted = o.current_stage.toLowerCase().endsWith("delivered");
    if (activeTab === "Active" && isCompleted) return false;
    if (activeTab === "Completed" && !isCompleted) return false;
    
    // 2. Dropdown Filters
    if (filterStatus !== "All" && !o.current_stage.includes(filterStatus)) return false;
    if (filterLens !== "All" && o.lens_type !== filterLens) return false;
    if (filterStore !== "All" && o.store_location !== filterStore) return false;
    return true;
  });

  if (loading) return <div className="dashboard-container">Loading Eluno AI...</div>;

  return (
    <main className="dashboard-container">
      <div className="header">
        <h1>Eluno AI Dashboard</h1>
        <button className="btn" onClick={() => fetchOrders()}>Refresh Data</button>
      </div>

      <div className="glass-panel" style={{marginBottom: "2rem", padding: "1rem"}}>
        <div style={{display: "flex", gap: "1rem"}}>
          <div className="form-group" style={{marginBottom: 0, flex: 1}}>
            <label>Filter by Status</label>
            <select className="form-control" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="All">All</option>
              <option value="placed">placed</option>
              <option value="manufacturing">manufacturing</option>
              <option value="QC">QC</option>
              <option value="delivery">delivery</option>
              <option value="delivered">delivered</option>
            </select>
          </div>
          <div className="form-group" style={{marginBottom: 0, flex: 1}}>
            <label>Filter by Lens Type</label>
            <select className="form-control" value={filterLens} onChange={e => setFilterLens(e.target.value)}>
              <option value="All">All</option>
              <option value="Single Vision">Single Vision</option>
              <option value="Progressive">Progressive</option>
              <option value="Bifocal">Bifocal</option>
            </select>
          </div>
          <div className="form-group" style={{marginBottom: 0, flex: 1}}>
            <label>Filter by Store</label>
            <select className="form-control" value={filterStore} onChange={e => setFilterStore(e.target.value)}>
              <option value="All">All Stores</option>
              <option value="Online">Online</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Noida">Noida</option>
            </select>
          </div>
        </div>
      </div>
      
      <div style={{display: "flex", gap: "1rem", marginBottom: "1rem", borderBottom: "1px solid var(--border)"}}>
        <button 
          onClick={() => setActiveTab("Active")}
          style={{padding: "0.75rem 1.5rem", background: "none", border: "none", borderBottom: activeTab === "Active" ? "2px solid var(--accent-cyan)" : "2px solid transparent", color: activeTab === "Active" ? "var(--text-primary)" : "var(--text-secondary)", fontWeight: "bold", cursor: "pointer", fontSize: "1.1rem"}}
        >
          Active Orders
        </button>
        <button 
          onClick={() => setActiveTab("Completed")}
          style={{padding: "0.75rem 1.5rem", background: "none", border: "none", borderBottom: activeTab === "Completed" ? "2px solid var(--accent-cyan)" : "2px solid transparent", color: activeTab === "Completed" ? "var(--text-primary)" : "var(--text-secondary)", fontWeight: "bold", cursor: "pointer", fontSize: "1.1rem"}}
        >
          Completed Orders
        </button>
      </div>

      <div className="glass-panel" style={{overflowX: "auto"}}>
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Store</th>
              <th>Lens Details</th>
              <th>Placed Date</th>
              <th>AI Expected Delivery</th>
              <th>Promised SLA</th>
              <th>Lifecycle Sequence</th>
              <th>Current Status</th>
              <th>SLA Breach Risk</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => {
              const prediction = predictions[order.id];
              const timeData = getTimeRemaining(order.created_at, order.sla_days);
              
              return (
                <tr key={order.id}>
                  <td>
                    <button 
                      className="btn" 
                      style={{padding: "0.2rem 0.5rem", fontSize: "0.85rem"}} 
                      onClick={() => setViewDetailsOrder(order)}
                    >
                      #{order.id} (View)
                    </button>
                  </td>
                  <td>{order.customer_name}</td>
                  <td>{order.store_location}</td>
                  <td>{order.lens_type}</td>
                  <td>
                    {new Date(order.created_at + "Z").toLocaleString()}
                  </td>
                  <td>
                    {prediction ? (
                      new Date(new Date(order.stage_updated_at + "Z").getTime() + (prediction.expected_prep_hours * 60 * 60 * 1000)).toLocaleString()
                    ) : "Analyzing..."}
                  </td>
                  <td>
                    <div style={{fontSize: "0.85rem", display: "flex", flexDirection: "column", gap: "0.2rem"}}>
                      <div style={{color: "var(--text-primary)"}}>
                        {new Date(new Date(order.created_at + "Z").getTime() + (order.original_sla_days * 24 * 60 * 60 * 1000)).toLocaleString()}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="status-badge">
                      {order.current_stage}
                    </span>
                  </td>
                  <td>
                    <span className="status-badge" style={{ backgroundColor: "var(--accent-cyan)", color: "#000", fontWeight: "bold" }}>
                      {order.current_stage.split(" -> ").pop()}
                    </span>
                  </td>
                  <td>
                    {prediction ? (() => {
                      const createdTime = new Date(order.created_at + "Z").getTime();
                      const updatedTime = new Date(order.stage_updated_at + "Z").getTime();
                      const elapsedTime = (updatedTime - createdTime) / (1000 * 60 * 60);
                      const totalExpectedHours = elapsedTime + prediction.expected_prep_hours;
                      const slaHours = order.sla_days * 24;
                      const isBreach = totalExpectedHours > slaHours;
                      return (
                        <span style={{ color: isBreach ? "#ef4444" : "#10b981", fontWeight: "bold" }}>
                          {isBreach ? "True" : "False"}
                        </span>
                      );
                    })() : "Analyzing..."}
                  </td>
                  <td>
                    {!order.current_stage.toLowerCase().endsWith("delivered") ? (
                      <button 
                        className="action-btn"
                        onClick={() => { setSelectedOrder(order); setNewStage(order.current_stage.split(" -> ").pop() || ""); }}
                      >
                        Update
                      </button>
                    ) : (
                      <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem", fontStyle: "italic", marginRight: "0.5rem", display: "inline-block", width: "70px", textAlign: "center" }}>
                        Done
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* --- STATUS UPDATE MODAL --- */}
      {selectedOrder && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Update Order #{selectedOrder.id}</h2>
            <form onSubmit={updateStatus}>
              <div className="form-group">
                <label>New Stage</label>
                <select 
                  className="form-control" 
                  value={newStage} 
                  onChange={(e) => setNewStage(e.target.value)}
                >
                  <option value="placed">placed</option>
                  <option value="manufacturing">manufacturing</option>
                  <option value="QC">QC</option>
                  <option value="delivery">delivery</option>
                  <option value="delivered">delivered</option>
                  <option value="failed">failed (loops to placed)</option>
                </select>
              </div>
              
              {newStage === "failed" ? (
                <div className="form-group">
                  <label>Failure Reason</label>
                  <select 
                    className="form-control" 
                    value={failReason} 
                    onChange={(e) => setFailReason(e.target.value)}
                    required
                  >
                    <option value="">Select reason...</option>
                    <option value="Scratched Lens">Scratched Lens</option>
                    <option value="Coating Defect">Coating Defect</option>
                    <option value="Power Mismatch">Power Mismatch</option>
                    <option value="Frame Alignment Issue">Frame Alignment Issue</option>
                  </select>
                </div>
              ) : (
                <div className="form-group">
                  <label>Delay Reason (If any)</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. Traffic block"
                    value={delayReason}
                    onChange={(e) => setDelayReason(e.target.value)}
                  />
                </div>
              )}

              <div style={{display: "flex", gap: "1rem", justifyItems: "flex-end", marginTop: "2rem"}}>
                <button type="button" className="action-btn" onClick={() => setSelectedOrder(null)}>Cancel</button>
                <button type="submit" className="btn">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- IN DEPTH DETAILS MODAL --- */}
      {viewDetailsOrder && (
        <div className="modal-overlay">
          <div className="modal" style={{maxWidth: "600px"}}>
            <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem"}}>
              <h2>Order #{viewDetailsOrder.id} Details</h2>
              {getTimeRemaining(viewDetailsOrder.created_at, viewDetailsOrder.sla_days).isBreached ? (
                 <span style={{background: "#ef4444", color: "white", padding: "0.25rem 0.75rem", borderRadius: "999px", fontWeight: "bold", fontSize: "0.85rem"}}>BREACHED</span>
              ) : (
                 <span style={{background: "#10b981", color: "white", padding: "0.25rem 0.75rem", borderRadius: "999px", fontWeight: "bold", fontSize: "0.85rem"}}>SAFE</span>
              )}
            </div>

            <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "1.5rem"}}>
              <div>
                <h4 style={{color: "var(--accent-cyan)", marginBottom: "0.5rem"}}>Customer Info</h4>
                <p><strong>Name:</strong> {viewDetailsOrder.customer_name}</p>
                <p><strong>Lifecycle:</strong> {viewDetailsOrder.current_stage}</p>
                <p><strong>Contact:</strong> {viewDetailsOrder.contact_method} ({viewDetailsOrder.contact_info})</p>
                <p><strong>Store Origin:</strong> {viewDetailsOrder.store_location}</p>
                <p><strong>Delivery Address:</strong> {viewDetailsOrder.customer_address}</p>
              </div>
              <div>
                <h4 style={{color: "var(--accent-cyan)", marginBottom: "0.5rem"}}>Lens Details</h4>
                <p><strong>Type:</strong> {viewDetailsOrder.lens_type}</p>
                <p><strong>Index:</strong> {viewDetailsOrder.lens_index}</p>
                <p><strong>Coating:</strong> {viewDetailsOrder.coating}</p>
                <p><strong>Frame:</strong> {viewDetailsOrder.frame_model}</p>
              </div>
            </div>

            <div style={{background: "rgba(255,255,255,0.05)", padding: "1rem", borderRadius: "8px", marginBottom: "1.5rem"}}>
               <h4 style={{color: "var(--text-secondary)", marginBottom: "0.5rem"}}>Prescription</h4>
               <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem"}}>
                 <div>
                   <p><strong>Right Eye:</strong> {viewDetailsOrder.right_eye_sph} SPH / {viewDetailsOrder.right_eye_cyl} CYL</p>
                 </div>
                 <div>
                   <p><strong>Left Eye:</strong> {viewDetailsOrder.left_eye_sph} SPH / {viewDetailsOrder.left_eye_cyl} CYL</p>
                 </div>
               </div>
            </div>

            {(() => {
              const prediction = predictions[viewDetailsOrder.id];
              return prediction ? (
                <div style={{background: "rgba(16, 185, 129, 0.1)", border: "1px solid #10b981", padding: "1rem", borderRadius: "8px", marginBottom: "1.5rem"}}>
                   <h4 style={{color: "#10b981", marginBottom: "0.5rem"}}>AI Prediction</h4>
                   <div style={{display: "flex", justifyContent: "space-between"}}>
                     <p style={{color: "white"}}><strong>ML Prep Time:</strong> {viewDetailsOrder.sla_days === 2 ? "0" : prediction.expected_prep_hours}h</p>
                     <p style={{color: "white"}}><strong>Maps Transit:</strong> {prediction.expected_delivery_hours}h</p>
                     <p style={{color: "white"}}><strong>AI Confidence:</strong> {prediction.confidence_score}%</p>
                   </div>
                </div>
              ) : null;
            })()}

            {viewDetailsOrder.delay_reason && (
              <div style={{background: "rgba(239,68,68,0.1)", border: "1px solid #ef4444", padding: "1rem", borderRadius: "8px", marginBottom: "1.5rem"}}>
                 <h4 style={{color: "#ef4444", marginBottom: "0.5rem"}}>Delay & Re-Order Reason</h4>
                 <p style={{color: "#ef4444"}}>{viewDetailsOrder.delay_reason}</p>
              </div>
            )}

            <div style={{display: "flex", justifyContent: "flex-end"}}>
              <button className="btn" onClick={() => setViewDetailsOrder(null)}>Close Window</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
