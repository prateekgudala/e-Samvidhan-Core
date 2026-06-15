import React, { useState, useMemo, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';
import { 
  ShieldCheck, Server, Database, Activity, LogOut, DownloadCloud, 
  PlusCircle, Search, ArrowUpDown, ShieldAlert, LayoutDashboard, 
  Bell, Settings, Menu, TerminalSquare, CheckCircle2, Trash2, Edit2, MessageSquare, Send
} from 'lucide-react';

function App() {
  // 🔐 Auth & Identity State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [role, setRole] = useState('USER');
  const [jwtToken, setJwtToken] = useState(null);
  
  // 🖥️ UI & Application State
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [banner, setBanner] = useState({ text: '', type: '' });
  
  // 📊 PostgreSQL Data State (Spring Boot)
  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'desc' });
  const [formData, setFormData] = useState({
    customerName: '', itemCategory: '', amount: '', status: 'PENDING'
  });

  // 🗄️ MongoDB Data State (Node.js)
  const [feedbacks, setFeedbacks] = useState([]);
  const [feedbackForm, setFeedbackForm] = useState({
    citizenName: '', department: 'General Inquiry', feedbackText: ''
  });

  const GATEWAY_URL_REPORTS = "http://localhost:8000/gateway/reports";
  const GATEWAY_URL_FEEDBACK = "http://localhost:8000/gateway/feedback";
  const AUTH_URL = "http://localhost:8002/auth/login";

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 📡 LIVE API INTEGRATIONS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(AUTH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: usernameInput, password: passwordInput })
      });

      if (response.ok) {
        const data = await response.json();
        setJwtToken(data.token);
        setRole(data.role);
        setIsAuthenticated(true);
        fetchReports(data.role, data.token);
        fetchFeedbacks(); // Fetch MongoDB data on login!
        showBanner("System access granted. Welcome to e-Samvidhan.", "success");
      } else {
        showBanner("Security Protocol Failed: Invalid credentials.", "error");
      }
    } catch (err) {
      showBanner("System offline. Cannot connect to the Vault.", "error");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUsernameInput(''); setPasswordInput(''); setJwtToken(null);
    setReports([]); setFeedbacks([]);
  };

  // --- SPRING BOOT / POSTGRESQL API ---
  const fetchReports = async (currentRole, currentToken) => {
    try {
      const response = await fetch(GATEWAY_URL_REPORTS, {
        headers: { 'x-user-role': currentRole || role, 'Authorization': `Bearer ${currentToken || jwtToken}` }
      });
      const data = await response.json();
      setReports(Array.isArray(data) ? data : []);
    } catch (err) {
      showBanner("Gateway Timeout: Ensure FastAPI is active.", "error");
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData, amount: parseFloat(formData.amount), transactionDate: new Date().toISOString().split('T')[0] };
    try {
      const response = await fetch(GATEWAY_URL_REPORTS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-role': role, 'Authorization': `Bearer ${jwtToken}` },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        showBanner("Record secured in PostgreSQL Vault.", "success");
        setFormData({ customerName: '', itemCategory: '', amount: '', status: 'PENDING' });
        fetchReports(role, jwtToken); 
      } else showBanner("Access Denied: Write Privileges Required.", "error");
    } catch (err) { showBanner("Pipeline error.", "error"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this record?")) return;
    try {
      const response = await fetch(`${GATEWAY_URL_REPORTS}/${id}`, {
        method: 'DELETE', headers: { 'x-user-role': role, 'Authorization': `Bearer ${jwtToken}` }
      });
      if (response.ok) {
        showBanner(`Record #${id} purged.`, "success"); fetchReports(role, jwtToken);
      } else showBanner("Access Denied.", "error");
    } catch (err) { showBanner("Deletion Failed.", "error"); }
  };

  const handleToggleStatus = async (report) => {
    const updatedReport = { ...report, status: report.status === 'PENDING' ? 'COMPLETED' : 'PENDING' };
    try {
      const response = await fetch(`${GATEWAY_URL_REPORTS}/${report.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-user-role': role, 'Authorization': `Bearer ${jwtToken}` },
        body: JSON.stringify(updatedReport)
      });
      if (response.ok) {
        showBanner("Record status updated.", "success"); fetchReports(role, jwtToken);
      } else showBanner("Access Denied.", "error");
    } catch (err) { showBanner("Update Failed.", "error"); }
  };

  // --- NODE.JS / MONGODB API ---
  const fetchFeedbacks = async () => {
    try {
      const response = await fetch(GATEWAY_URL_FEEDBACK);
      const data = await response.json();
      setFeedbacks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load feedback from Node.js");
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackForm.citizenName || !feedbackForm.feedbackText) {
      return showBanner("Please fill out the feedback form completely.", "error");
    }
    try {
      const response = await fetch(GATEWAY_URL_FEEDBACK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedbackForm)
      });
      if (response.ok) {
        showBanner("Feedback transmitted to MongoDB Cluster.", "success");
        setFeedbackForm({ citizenName: '', department: 'General Inquiry', feedbackText: '' });
        fetchFeedbacks();
      }
    } catch (err) { showBanner("Node.js microservice offline.", "error"); }
  };

  const showBanner = (text, type) => {
     setBanner({ text, type }); setTimeout(() => setBanner({ text: '', type: '' }), 4000);
  };

  // 🧮 Data Processing
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const processedReports = useMemo(() => {
    let searchable = reports.filter(r => 
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.itemCategory.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return searchable.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [reports, searchTerm, sortConfig]);

  const totalFunds = reports.reduce((sum, r) => sum + r.amount, 0);
  const completedCount = reports.filter(r => r.status === 'COMPLETED').length;
  const completionRate = reports.length ? Math.round((completedCount / reports.length) * 100) : 0;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 🚪 LOGIN PORTAL
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  if (!isAuthenticated) {
    return (
      <div className="bg-[#0f111a] text-slate-200 font-sans min-h-screen flex items-center justify-center relative overflow-hidden">
         <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none"></div>
         <div className="bg-[#1e2336]/60 backdrop-blur-xl border border-slate-700 p-8 rounded-2xl w-[400px] relative z-10 shadow-2xl">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-lg shadow-indigo-500/20">
                <ShieldCheck size={32} className="text-white" />
              </div>
              <h1 className="text-2xl font-bold mb-1 tracking-tight">e-Samvidhan</h1>
              <p className="text-xs text-slate-400 font-medium">Enterprise Management Portal</p>
            </div>

            {banner.text && (
              <div className={`p-3 rounded-lg border text-sm font-medium mb-6 text-center ${banner.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                {banner.text}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1.5 font-medium">Username</label>
                <input type="text" value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} placeholder="Enter your username" className="w-full bg-[#0a0c14] border border-slate-700 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all" />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1.5 font-medium">Password</label>
                <input type="password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} placeholder="••••••••" className="w-full bg-[#0a0c14] border border-slate-700 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-lg font-semibold text-sm shadow-lg shadow-indigo-600/20 mt-2 transition-all">
                Secure Login
              </button>
            </form>
         </div>
      </div>
    );
  }

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 🏛️ ENTERPRISE APPLICATION SHELL
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  return (
    <div className="flex h-screen bg-[#0a0c14] text-slate-300 font-sans overflow-hidden">
      
      {/* 🧭 LEFT SIDEBAR */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} transition-all duration-300 bg-[#1e2336] border-r border-slate-800 flex flex-col`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          {isSidebarOpen && <span className="font-bold text-white flex items-center gap-2"><ShieldCheck className="text-indigo-400" size={20}/> e-Samvidhan</span>}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1.5 hover:bg-slate-700 rounded-md text-slate-400"><Menu size={18}/></button>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-1">
          <button onClick={() => setActiveTab('DASHBOARD')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${activeTab === 'DASHBOARD' ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-slate-800 text-slate-400'}`}>
            <LayoutDashboard size={18} /> {isSidebarOpen && <span className="font-medium text-sm">Dashboard</span>}
          </button>
          <button onClick={() => setActiveTab('LEDGER')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${activeTab === 'LEDGER' ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-slate-800 text-slate-400'}`}>
            <Database size={18} /> {isSidebarOpen && <span className="font-medium text-sm">Postgres Ledger</span>}
          </button>
          <button onClick={() => setActiveTab('FEEDBACK')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${activeTab === 'FEEDBACK' ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-slate-800 text-slate-400'}`}>
            <MessageSquare size={18} /> {isSidebarOpen && <span className="font-medium text-sm">Citizen Feedback</span>}
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 bg-[#161a28]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
              {usernameInput.substring(0, 2).toUpperCase()}
            </div>
            {isSidebarOpen && (
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-semibold text-white truncate capitalize">{usernameInput}</p>
                <p className="text-xs text-slate-400 truncate flex items-center gap-1.5 mt-0.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${role === 'ADMIN' ? 'bg-indigo-400' : 'bg-emerald-400'}`}></div>
                  {role === 'ADMIN' ? 'Administrator' : 'Standard User'}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* 🖥️ MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* 👑 TOP HEADER */}
        <header className="h-16 bg-[#1e2336] border-b border-slate-800 flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4 w-96 relative">
            <Search className="absolute left-3 text-slate-400" size={16} />
            <input type="text" placeholder="Search system..." className="w-full bg-[#0a0c14] border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors" />
          </div>
          <div className="flex items-center gap-5">
            <button className="relative text-slate-400 hover:text-white transition-colors">
              <Bell size={18} />
            </button>
            <div className="h-4 w-px bg-slate-700"></div>
            <button onClick={handleLogout} className="text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-2 text-sm font-medium">
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </header>

        {/* 📄 DYNAMIC WORKSPACE */}
        <main className="flex-1 overflow-y-auto p-8 bg-[#0f111a] relative">
          
          {banner.text && (
            <div className={`absolute top-6 right-8 z-50 px-4 py-3 rounded-lg border text-sm font-medium shadow-xl animate-in slide-in-from-right-8 ${banner.type === 'success' ? 'bg-[#064e3b] text-emerald-100 border-emerald-800' : 'bg-[#7f1d1d] text-rose-100 border-rose-800'}`}>
              {banner.text}
            </div>
          )}

          <div className="max-w-7xl mx-auto">
            
            {/* 🟢 TAB: DASHBOARD */}
            {activeTab === 'DASHBOARD' && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <h2 className="text-2xl font-bold text-white mb-6">Overview</h2>
                
                {/* KPIs */}
                <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {[
                    { icon: <Database size={20}/>, label: 'Vault (PostgreSQL)', value: reports.length, sub: 'Secure Entries' },
                    { icon: <Server size={20}/>, label: 'Processed Funds', value: `$${totalFunds.toLocaleString()}`, sub: 'Total Value' },
                    { icon: <Activity size={20}/>, label: 'Completion Rate', value: `${completionRate}%`, sub: `${completedCount} resolved` },
                    { icon: <MessageSquare size={20}/>, label: 'NoSQL (MongoDB)', value: feedbacks.length, sub: 'Feedback Tickets' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-[#1e2336] border border-slate-800 p-5 rounded-xl hover:border-slate-700 transition-all">
                      <div className="flex items-center gap-3 mb-2 text-slate-400">{stat.icon} <span className="text-xs uppercase font-semibold tracking-wider text-slate-500">{stat.label}</span></div>
                      <p className="text-2xl font-bold text-white">{stat.value}</p>
                      <p className="text-xs text-slate-400 mt-1">{stat.sub}</p>
                    </div>
                  ))}
                </section>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  {/* Chart */}
                  {reports.length > 0 && (
                    <section className={`bg-[#1e2336] border border-slate-800 p-6 rounded-xl ${role === 'ADMIN' ? 'xl:col-span-2' : 'xl:col-span-3'}`}>
                      <h3 className="font-semibold text-white mb-6 text-lg">Funding Distribution</h3>
                      <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={reports} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorFunds" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                            <XAxis dataKey="customerName" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                            <Tooltip cursor={{stroke: '#475569'}} contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
                            <Area type="monotone" dataKey="amount" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorFunds)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </section>
                  )}

                  {/* Admin Form */}
                  {role === 'ADMIN' && (
                    <section className="bg-[#1e2336] border border-slate-800 p-6 rounded-xl xl:col-span-1 shadow-lg">
                      <h3 className="font-semibold text-white mb-6 text-lg flex items-center gap-2">Add Ledger Record</h3>
                      <form onSubmit={handleFormSubmit} className="space-y-4">
                        {['customerName', 'itemCategory'].map((field, i) => (
                          <div key={i}>
                            <label className="text-xs text-slate-400 font-medium mb-1.5 block">{field === 'customerName' ? 'Citizen Name' : 'Category'}</label>
                            <input type="text" value={formData[field]} onChange={(e) => setFormData({...formData, [field]: e.target.value})} className="w-full bg-[#0a0c14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500" placeholder={`Enter ${field === 'customerName' ? 'name' : 'category'}`} />
                          </div>
                        ))}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Amount ($)</label>
                            <input type="number" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} className="w-full bg-[#0a0c14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500" placeholder="0.00" />
                          </div>
                          <div>
                            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Status</label>
                            <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full bg-[#0a0c14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 appearance-none">
                              <option value="PENDING">Pending</option>
                              <option value="COMPLETED">Completed</option>
                            </select>
                          </div>
                        </div>
                        <button type="submit" className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm h-11 rounded-lg transition-all flex justify-center items-center shadow-md">
                          Save Record
                        </button>
                      </form>
                    </section>
                  )}
                </div>
              </div>
            )}
            
            {/* 🟢 TAB: LEDGER (SPRING BOOT / POSTGRES) */}
            {activeTab === 'LEDGER' && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex justify-between items-end mb-6">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Database className="text-indigo-400"/> Secure Postgres Ledger</h2>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input type="text" placeholder="Search names or categories..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-72 bg-[#1e2336] border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 shadow-sm" />
                  </div>
                </div>
                
                <section className="bg-[#1e2336] border border-slate-800 rounded-xl overflow-hidden shadow-lg">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#161a28] text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                          {['id', 'customerName', 'itemCategory', 'amount', 'transactionDate', 'status'].map((col, i) => (
                            <th key={col} onClick={() => handleSort(col)} className={`p-4 cursor-pointer hover:text-white transition-colors font-semibold ${i===0?'pl-6':''} ${i===5?'text-right pr-6':''}`}>
                              <div className={`flex items-center gap-1.5 ${i===5?'justify-end':''}`}>{col.replace('customerName', 'Name').replace('itemCategory', 'Category').replace('transactionDate', 'Date').replace('id', 'ID')} <ArrowUpDown size={12} /></div>
                            </th>
                          ))}
                          {role === 'ADMIN' && <th className="p-4 text-right font-semibold text-slate-400 text-xs uppercase tracking-wider">Actions</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50 text-sm">
                        {processedReports.map((report) => (
                          <tr key={report.id} className="hover:bg-[#23293f] transition-colors">
                            <td className="p-4 pl-6 font-mono text-xs text-indigo-400">#{String(report.id).padStart(4, '0')}</td>
                            <td className="p-4 font-medium text-slate-200">{report.customerName}</td>
                            <td className="p-4 text-slate-400">{report.itemCategory}</td>
                            <td className="p-4 font-medium text-slate-200">${report.amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                            <td className="p-4 text-slate-400">{report.transactionDate}</td>
                            <td className="p-4 text-right pr-6">
                              <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-md border ${report.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                                {report.status === 'COMPLETED' ? 'Completed' : 'Pending'}
                              </span>
                            </td>
                            {role === 'ADMIN' && (
                              <td className="p-4 text-right">
                                <div className="flex justify-end gap-2">
                                  <button onClick={() => handleToggleStatus(report)} className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded transition-colors" title="Toggle Status"><Edit2 size={16} /></button>
                                  <button onClick={() => handleDelete(report.id)} className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors" title="Delete Record"><Trash2 size={16} /></button>
                                </div>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            )}

            {/* 🟢 TAB: FEEDBACK (NODE.JS / MONGODB) */}
            {activeTab === 'FEEDBACK' && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2"><MessageSquare className="text-indigo-400"/> Citizen Feedback Gateway</h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Feedback Form */}
                  <section className="bg-[#1e2336] border border-slate-800 p-6 rounded-xl shadow-lg lg:col-span-1 h-fit">
                    <h3 className="font-semibold text-white mb-6 text-lg">Submit Ticket</h3>
                    <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                      <div>
                        <label className="text-xs text-slate-400 font-medium mb-1.5 block">Citizen Name</label>
                        <input type="text" value={feedbackForm.citizenName} onChange={(e) => setFeedbackForm({...feedbackForm, citizenName: e.target.value})} className="w-full bg-[#0a0c14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500" placeholder="Enter name" />
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 font-medium mb-1.5 block">Department</label>
                        <select value={feedbackForm.department} onChange={(e) => setFeedbackForm({...feedbackForm, department: e.target.value})} className="w-full bg-[#0a0c14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 appearance-none">
                          <option value="General Inquiry">General Inquiry</option>
                          <option value="Legal Services">Legal Services</option>
                          <option value="Financial Support">Financial Support</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 font-medium mb-1.5 block">Feedback Text</label>
                        <textarea value={feedbackForm.feedbackText} onChange={(e) => setFeedbackForm({...feedbackForm, feedbackText: e.target.value})} rows="4" className="w-full bg-[#0a0c14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none" placeholder="Describe the issue or feedback..."></textarea>
                      </div>
                      <button type="submit" className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm h-11 rounded-lg transition-all flex justify-center items-center gap-2 shadow-md">
                        Transmit Ticket <Send size={16} />
                      </button>
                    </form>
                  </section>

                  {/* Feedback Stream */}
                  <section className="lg:col-span-2 space-y-4">
                    <h3 className="font-semibold text-white mb-2 text-lg">Live Feedback Stream (MongoDB)</h3>
                    {feedbacks.length === 0 ? (
                      <div className="bg-[#1e2336] border border-slate-800 rounded-xl p-8 text-center text-slate-500 text-sm">
                        No feedback tickets registered in the database.
                      </div>
                    ) : (
                      feedbacks.map((fb, idx) => (
                        <div key={idx} className="bg-[#1e2336] border border-slate-800 p-5 rounded-xl hover:border-slate-700 transition-all shadow-sm">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="font-bold text-white text-sm">{fb.citizenName}</p>
                              <p className="text-xs text-indigo-400 mt-0.5 font-medium">{fb.department}</p>
                            </div>
                            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                              {new Date(fb.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed bg-[#0a0c14] p-4 rounded-lg border border-slate-800/50">
                            "{fb.feedbackText}"
                          </p>
                        </div>
                      ))
                    )}
                  </section>
                </div>
              </div>
            )}
          </div>
        </main>

      </div>
    </div>
  );
}

export default App;