import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

function App() {
  // 🔐 Authentication & Session States
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [role, setRole] = useState('USER');
  
  // 📊 Application Data States
  const [reports, setReports] = useState([]);
  const [banner, setBanner] = useState({ text: '', type: '' });
  const [formData, setFormData] = useState({
    customerName: '',
    itemCategory: '',
    amount: '',
    status: 'PENDING'
  });
  
  const GATEWAY_URL = "http://localhost:8000/gateway/reports";

  // 🚪 Login Gateway Handler
  const handleLogin = (e) => {
    e.preventDefault();
    // 🛑 Hardcoded passwords for your presentation demo
    if (role === 'USER' && passwordInput === 'user123') {
      setIsAuthenticated(true);
      fetchReports('USER');
      showBanner("🔓 Welcome to the User Analytics Dashboard.", "success");
    } else if (role === 'ADMIN' && passwordInput === 'admin123') {
      setIsAuthenticated(true);
      fetchReports('ADMIN');
      showBanner("👑 System Administrator access granted.", "success");
    } else {
      showBanner("❌ Invalid Access Protocol or Password.", "error");
    }
  };

  // 🏃‍♂️ Logout Handler
  const handleLogout = () => {
    setIsAuthenticated(false);
    setPasswordInput('');
    setReports([]);
    showBanner("🔒 Logged out successfully.", "success");
  };

  const fetchReports = async (selectedRole) => {
    try {
      const response = await fetch(GATEWAY_URL, {
        method: 'GET',
        headers: { 'X-User-Role': selectedRole || role }
      });
      const data = await response.json();
      setReports(Array.isArray(data) ? data : []);
    } catch (err) {
      showBanner("❌ Connection Error: Ensure FastAPI and Spring Boot are running!", "error");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customerName || !formData.itemCategory || !formData.amount) {
      showBanner("⚠️ Please fill out all input fields first!", "error");
      return;
    }

    const payload = {
      customerName: formData.customerName,
      itemCategory: formData.itemCategory,
      amount: parseFloat(formData.amount),
      transactionDate: new Date().toISOString().split('T')[0],
      status: formData.status
    };

    try {
      const response = await fetch(GATEWAY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Role': role
        },
        body: JSON.stringify(payload)
      });
      
      const result = await response.json();
      
      if (result.status === "BLOCKED BY BACKEND RBAC" || response.status === 403) {
        showBanner(`🛡️ RBAC SECURITY BLOCK: Standard users cannot create records.`, "error");
      } else {
        showBanner(`👑 SUCCESS: Live record committed! ID: #${result.id}`, "success");
        setFormData({ customerName: '', itemCategory: '', amount: '', status: 'PENDING' });
        fetchReports(role); 
      }
    } catch (err) {
      showBanner("❌ Post request pipeline failed.", "error");
    }
  };

  const triggerPDFDownload = async () => {
    try {
      const downloadUrl = `http://localhost:8000/gateway/reports/download`;
      const response = await fetch(downloadUrl, {
        method: 'GET',
        headers: { 'X-User-Role': role }
      });

      if (response.status === 403) {
        showBanner("🛡️ REPORT FIREWALL BLOCK: Standard citizens are not permitted to compile audit documents.", "error");
        return;
      }

      const pdfBlob = await response.blob();
      const secureBlobUrl = window.URL.createObjectURL(pdfBlob);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.href = secureBlobUrl;
      downloadAnchor.download = `eSamvidhan_Live_Audit_Report.pdf`; 
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      document.body.removeChild(downloadAnchor);
      window.URL.revokeObjectURL(secureBlobUrl);
      showBanner("📄 Latest user-generated data compiled into PDF successfully!", "success");
    } catch (err) {
      showBanner("❌ Document generation stream failed.", "error");
    }
  };

  const showBanner = (text, type) => {
     setBanner({ text, type });
     // Auto-clear banner after 4 seconds
     setTimeout(() => setBanner({ text: '', type: '' }), 4000);
  };

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 🚪 RENDER: LOGIN SCREEN (If not authenticated)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  if (!isAuthenticated) {
    return (
      <div className="bg-gray-950 text-gray-100 font-sans min-h-screen flex items-center justify-center">
        <div className="bg-gray-900 border border-gray-800 p-8 rounded-xl shadow-2xl w-96">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold tracking-wider text-indigo-400">🏛️ e-Samvidhan</h1>
            <p className="text-xs text-gray-500 uppercase tracking-widest mt-2">Secure Access Portal</p>
          </div>

          {banner.text && (
            <div className={`p-3 rounded border text-xs font-semibold mb-4 text-center ${
              banner.type === 'success' ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800' : 'bg-red-950/80 text-red-300 border-red-800'
            }`}>
              {banner.text}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-xs text-gray-400 block mb-1 uppercase font-bold">Select Designation</label>
              <select 
                value={role} 
                onChange={(e) => setRole(e.target.value)} 
                className="w-full bg-gray-950 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="USER">👤 STANDARD USER</option>
                <option value="ADMIN">👑 SYSTEM ADMIN</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1 uppercase font-bold">Passkey / Password</label>
              <input 
                type="password" 
                value={passwordInput} 
                onChange={(e) => setPasswordInput(e.target.value)} 
                placeholder="Enter access code..." 
                className="w-full bg-gray-950 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" 
              />
            </div>
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm h-10 rounded transition uppercase tracking-wider mt-4">
              Authenticate
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 📊 RENDER: MAIN DASHBOARD (If authenticated)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  return (
    <div className="bg-gray-900 text-gray-100 font-sans min-h-screen">
      {/* 🧭 Navigation Header */}
      <nav className="border-b border-gray-800 bg-gray-950 p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-wider text-indigo-400">
            🏛️ e-Samvidhan 
            <span className="text-xs text-gray-500 font-normal ml-2">
              {role === 'ADMIN' ? 'Admin Workspace' : 'User Analytics View'}
            </span>
          </h1>
          
          <div className="flex items-center gap-3 bg-gray-900 p-2 rounded-lg border border-gray-800">
            {/* 🛑 CONDITIONAL: Only Admins see the Download Button */}
            {role === 'ADMIN' && (
              <button onClick={triggerPDFDownload} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider px-3 py-1.5 rounded transition">
                📄 Download Audit PDF
              </button>
            )}
            
            {role === 'ADMIN' && <div className="h-4 w-[1px] bg-gray-700 mx-1"></div>}
            
            <span className="text-xs text-gray-300 font-bold uppercase tracking-wider flex items-center gap-2">
              {role === 'ADMIN' ? '👑 ADMIN' : '👤 USER'}
            </span>
            
            <button onClick={handleLogout} className="bg-red-950 hover:bg-red-900 border border-red-800 text-red-300 font-bold text-xs px-3 py-1.5 rounded transition ml-2">
              LOG OUT
            </button>
          </div>
        </div>
      </nav>

      {/* 🖥️ Main Container */}
      <main className="max-w-7xl mx-auto p-6 space-y-6">
        
        {banner.text && (
          <div className={`p-4 rounded-lg border text-sm font-semibold transition-all ${
            banner.type === 'success' ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800' : 'bg-red-950/80 text-red-300 border-red-800'
          }`}>
            {banner.text}
          </div>
        )}

        {/* ℹ️ Informational Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-950 border border-gray-800 p-6 rounded-xl shadow-lg">
            <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">Proxy Core Service</p>
            <p className="text-2xl font-bold text-emerald-400 mt-2">FastAPI (Port 8000)</p>
          </div>
          <div className="bg-gray-950 border border-gray-800 p-6 rounded-xl shadow-lg">
            <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">Persistence Engine</p>
            <p className="text-2xl font-bold text-indigo-400 mt-2">PostgreSQL Database</p>
          </div>
          <div className="bg-gray-950 border border-gray-800 p-6 rounded-xl shadow-lg">
            <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">Active System Records</p>
            <p className="text-2xl font-bold mt-2 text-white">{reports.length}</p>
          </div>
        </section>

        {/* 📈 Live Graphical Chart Board */}
        {reports.length > 0 && (
          <section className="bg-gray-950 border border-gray-800 p-6 rounded-xl shadow-xl">
            <h3 className="font-bold text-lg text-indigo-400 mb-4">📊 Live Analytical Budget Allocation Stream</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reports} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="customerName" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#030712', borderColor: '#374151', borderRadius: '8px', color: '#fff' }} />
                  <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} name="Allocation Fund ($)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {/* 🛑 CONDITIONAL: Only Admins see the Injection Form */}
        {role === 'ADMIN' && (
          <section className="bg-gray-950 border border-gray-800 p-6 rounded-xl shadow-lg border-l-4 border-l-indigo-500">
            <h3 className="font-bold text-lg text-indigo-400 mb-4">✨ Live Report Generator Terminal</h3>
            <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <div>
                <label className="text-xs text-gray-400 block mb-1">Citizen / Client Name</label>
                <input type="text" name="customerName" value={formData.customerName} onChange={handleInputChange} placeholder="e.g. Prateek" className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Report / Law Category</label>
                <input type="text" name="itemCategory" value={formData.itemCategory} onChange={handleInputChange} placeholder="e.g. Fundamental Rights" className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Allocation Fund Amount ($)</label>
                <input type="number" name="amount" value={formData.amount} onChange={handleInputChange} placeholder="e.g. 75000" className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Verification Status</label>
                <select name="status" value={formData.status} onChange={handleInputChange} className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
                  <option value="PENDING">⏳ PENDING</option>
                  <option value="COMPLETED">✅ COMPLETED</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm h-9 rounded transition uppercase tracking-wider">
                ➕ Inject Record
              </button>
            </form>
          </section>
        )}

        {/* 🗃️ Live Ledger Table Grid (Visible to everyone) */}
        <section className="bg-gray-950 border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
          <div className="p-4 bg-gray-900/50 border-b border-gray-800 flex justify-between items-center">
            <h3 className="font-bold text-gray-200">System Activity Records Counter: <span className="text-indigo-400">{reports.length}</span></h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-900 text-gray-400 uppercase text-xs tracking-wider border-b border-gray-800">
                  <th className="p-4">ID</th>
                  <th className="p-4">Citizen Client</th>
                  <th className="p-4">Category Domain</th>
                  <th className="p-4">Fund Metric</th>
                  <th className="p-4">System Date</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 text-sm">
                {reports.map((report) => (
                  <tr key={report.id} className="hover:bg-gray-900/40 transition">
                    <td className="p-4 font-mono text-indigo-400">#00{report.id}</td>
                    <td className="p-4 font-semibold text-white">{report.customerName}</td>
                    <td className="p-4 text-gray-300">{report.itemCategory}</td>
                    <td className="p-4 font-mono text-gray-200">${report.amount.toFixed(2)}</td>
                    <td className="p-4 text-gray-400">{report.transactionDate}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2.5 py-1 text-xs font-bold border rounded-full ${
                        report.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}>
                        {report.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;