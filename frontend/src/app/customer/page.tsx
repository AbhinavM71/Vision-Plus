"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CustomerPortal() {
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
  const [formData, setFormData] = useState({
    customer_name: "",
    contact_method: "Email",
    contact_info: "",
    store_location: "Online",
    customer_address: "",
    right_eye_sph: 0,
    right_eye_cyl: 0,
    left_eye_sph: 0,
    left_eye_cyl: 0,
    lens_type: "Single Vision",
    lens_index: 1.5,
    coating: "Anti-Reflective",
    frame_model: "Aviator Classic",
    sla_days: 2
  });

  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setPrescriptionFile(e.target.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes("sph") || name.includes("cyl") || name === "lens_index" ? (value === "" ? "" : parseFloat(value)) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    
    try {
      let fileUrl = null;
      if (prescriptionFile) {
        const formDataObj = new FormData();
        formDataObj.append("file", prescriptionFile);
        const uploadRes = await fetch(`${API_URL}/upload/`, {
          method: "POST",
          body: formDataObj
        });
        const uploadData = await uploadRes.json();
        fileUrl = uploadData.url;
      }

      // 1. Check Inventory
      const invRes = await fetch(`${API_URL}/inventory/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sph_power: formData.right_eye_sph,
          cyl_power: formData.right_eye_cyl,
          lens_type: formData.lens_type,
          lens_index: formData.lens_index,
          coating: formData.coating
        })
      });
      const invData = await invRes.json();

      // Predict Prep & Transit Time dynamically to calculate SLA
      const predRes = await fetch(`${API_URL}/predict-breach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lens_type: formData.lens_type,
          current_stage: "Placed",
          time_in_stage_hours: 0,
          is_in_stock: invData.in_house,
          sla_days: 0, // Not needed yet
          store_location: formData.store_location,
          customer_address: formData.customer_address || "Unknown"
        })
      });
      const predData = await predRes.json();

      // Total SLA = predicted remaining hours (elapsed is 0 for a new order), converted to days, plus 1 day buffer
      const totalHours = predData.expected_prep_hours;
      const calculatedSla = Math.max(1, Math.ceil(totalHours / 24) + 1);

      const finalFormData = { ...formData, sla_days: calculatedSla, prescription_file_url: fileUrl };

      // 2. Place the Order directly
      const res = await fetch(`${API_URL}/orders/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalFormData)
      });
      
      const data = await res.json();
      
      // Navigate to success page
      router.push(`/customer/success?order_id=${data.id}&sla=${calculatedSla}&method=${formData.contact_method}&info=${formData.contact_info}`);
      
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  return (
    <main className="dashboard-container" style={{maxWidth: "800px"}}>
      <div className="header" style={{borderBottom: "none", marginBottom: "1rem"}}>
        <h1>VisionPlus Store</h1>
      </div>

      <div className="glass-panel">
        <h2 style={{marginBottom: "1.5rem", color: "var(--text-secondary)"}}>Place a New Order</h2>

        {status === "error" && (
          <div style={{background: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", color: "#ef4444", padding: "1rem", borderRadius: "8px", marginBottom: "1.5rem"}}>
            Failed to place order. Please try again.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Customer Name</label>
            <input required type="text" className="form-control" name="customer_name" value={formData.customer_name} onChange={handleChange} placeholder="John Doe" />
          </div>

          <div style={{display: "grid", gridTemplateColumns: "1fr 2fr", gap: "1rem", marginBottom: "1.5rem"}}>
            <div className="form-group" style={{marginBottom: 0}}>
              <label>Contact Method</label>
              <select className="form-control" name="contact_method" value={formData.contact_method} onChange={handleChange}>
                <option value="Email">Email</option>
                <option value="Phone">Phone</option>
              </select>
            </div>
            <div className="form-group" style={{marginBottom: 0}}>
              <label>Contact Info</label>
              <input required type="text" className="form-control" name="contact_info" value={formData.contact_info} onChange={handleChange} placeholder={formData.contact_method === "Email" ? "john@example.com" : "+1 555-1234"} />
            </div>
            <div className="form-group" style={{marginBottom: 0}}>
              <label>Store Location</label>
              <select className="form-control" name="store_location" value={formData.store_location} onChange={handleChange}>
                <option value="Online">Online Store</option>
                <option value="Mumbai">Mumbai Branch</option>
                <option value="Noida">Noida Branch</option>
              </select>
            </div>
          </div>

          <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem"}}>
            <div className="form-group">
              <label>Right Eye (SPH)</label>
              <input required type="number" step="0.25" className="form-control" name="right_eye_sph" value={formData.right_eye_sph} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Right Eye (CYL)</label>
              <input required type="number" step="0.25" className="form-control" name="right_eye_cyl" value={formData.right_eye_cyl} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Left Eye (SPH)</label>
              <input required type="number" step="0.25" className="form-control" name="left_eye_sph" value={formData.left_eye_sph} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Left Eye (CYL)</label>
              <input required type="number" step="0.25" className="form-control" name="left_eye_cyl" value={formData.left_eye_cyl} onChange={handleChange} />
            </div>
          </div>

          <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem"}}>
            <div className="form-group">
              <label>Lens Type</label>
              <select className="form-control" name="lens_type" value={formData.lens_type} onChange={handleChange}>
                <option value="Single Vision">Single Vision</option>
                <option value="Progressive">Progressive</option>
                <option value="Bifocal">Bifocal</option>
              </select>
            </div>
            <div className="form-group">
              <label>Lens Index (Thickness)</label>
              <select className="form-control" name="lens_index" value={formData.lens_index} onChange={handleChange}>
                <option value="1.5">1.5 (Standard)</option>
                <option value="1.61">1.61 (Thin)</option>
                <option value="1.67">1.67 (Super Thin)</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{marginTop: "1rem"}}>
            <label>Delivery Address</label>
            <input required type="text" className="form-control" name="customer_address" value={formData.customer_address} onChange={handleChange} placeholder="123 Main St, Springfield" />
          </div>

          <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem"}}>
            <div className="form-group">
              <label>Coating</label>
              <select className="form-control" name="coating" value={formData.coating} onChange={handleChange}>
                <option value="Anti-Reflective">Anti-Reflective</option>
                <option value="Scratch-Resistant">Scratch-Resistant</option>
                <option value="UV Protection">UV Protection</option>
                <option value="None">None</option>
              </select>
            </div>
            <div className="form-group">
              <label>Frame Model</label>
              <input required type="text" className="form-control" name="frame_model" value={formData.frame_model} onChange={handleChange} placeholder="e.g. Aviator Classic" />
            </div>
          </div>

          <div className="form-group" style={{marginTop: "1rem"}}>
            <label>Upload Prescription (Optional)</label>
            <input type="file" className="form-control" accept="image/*,.pdf" onChange={handleFileChange} style={{padding: "0.5rem"}} />
          </div>

          <button 
            type="submit" 
            className="btn" 
            style={{width: "100%", padding: "1rem", fontSize: "1.1rem", marginTop: "1rem"}}
            disabled={status === "loading"}
          >
            {status === "loading" ? "Processing..." : "Place Order"}
          </button>
        </form>
      </div>
    </main>
  );
}
