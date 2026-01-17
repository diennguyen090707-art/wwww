import React, { useState, useEffect, useRef } from 'react';
import { User, DailyStats, Listing, Message, Report } from '../types';
import { MockBackend } from '../services/mockBackend';
import { ShieldCheck, XCircle, CheckCircle, BarChart3, Users, DollarSign, Activity, Package, Lock, Unlock, RefreshCw, MessageSquare, Bug, Send, ChevronRight } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'kyc' | 'listings' | 'escrow' | 'support' | 'reports'>('kyc');
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [pendingListings, setPendingListings] = useState<Listing[]>([]);
  const [escrowItems, setEscrowItems] = useState<Listing[]>([]);
  const [stats, setStats] = useState<DailyStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Support Chat State
  const [conversations, setConversations] = useState<string[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [adminReply, setAdminReply] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Reports State
  const [reports, setReports] = useState<Report[]>([]);

  // Action states
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchData = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const [users, listings, escrow, daily, convs, reps] = await Promise.all([
        MockBackend.getPendingVerifications(),
        MockBackend.getPendingListings(),
        MockBackend.getEscrowTransactions(),
        MockBackend.getDailyStats(),
        MockBackend.getConversations(),
        MockBackend.getReports()
      ]);
      setPendingUsers(users);
      setPendingListings(listings);
      setEscrowItems(escrow);
      setStats(daily);
      setConversations(convs);
      setReports(reps);
    } catch (e) {
      console.error("Failed to fetch admin data", e);
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(true);
  }, []);

  // Poll for messages if support tab is active
  useEffect(() => {
    let interval: any;
    if (activeTab === 'support' && selectedUser) {
        const fetchChat = async () => {
           const msgs = await MockBackend.getMessages(selectedUser);
           setChatMessages(msgs);
        };
        fetchChat();
        interval = setInterval(fetchChat, 3000);
    }
    return () => clearInterval(interval);
  }, [activeTab, selectedUser]);
  
  useEffect(() => {
    if(activeTab === 'support') chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeTab]);

  const handleVerifyUser = async (userId: string, approve: boolean) => {
    setProcessingId(userId);
    try {
      await MockBackend.verifyUser(userId, approve);
      setPendingUsers(prev => prev.filter(u => u.id !== userId));
      fetchData();
    } catch (e) {
      console.error(e);
      alert("Action failed");
    } finally {
      setProcessingId(null);
    }
  };

  const handleApproveListing = async (listingId: string, approve: boolean) => {
    setProcessingId(listingId);
    try {
      await MockBackend.approveListing(listingId, approve);
      setPendingListings(prev => prev.filter(i => i.id !== listingId));
      fetchData();
    } catch (e) {
      console.error(e);
      alert("Action failed");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReleaseEscrow = async (listingId: string) => {
    setProcessingId(listingId);
    try {
       await MockBackend.confirmSafeTransaction(listingId);
       setEscrowItems(prev => prev.filter(item => item.id !== listingId));
       MockBackend.getDailyStats().then(setStats);
    } catch (error) {
       console.error(error);
       alert("Transaction failed");
       fetchData();
    } finally {
       setProcessingId(null);
    }
  };

  const handleAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!selectedUser || !adminReply.trim()) return;
    await MockBackend.sendMessage('admin_shark', selectedUser, adminReply);
    setAdminReply('');
    const msgs = await MockBackend.getMessages(selectedUser);
    setChatMessages(msgs);
  };

  const handleResolveReport = async (id: string) => {
      await MockBackend.resolveReport(id);
      const reps = await MockBackend.getReports();
      setReports(reps);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-gray-700 pb-4">
        <h1 className="text-3xl font-bold text-white flex items-center gap-2">
           <ShieldCheck className="text-nexus-gold" /> Admin Dashboard
        </h1>
        <div className="flex flex-wrap gap-2 mt-4 md:mt-0 justify-center">
          <button onClick={() => setActiveTab('kyc')} className={`px-3 py-2 rounded-lg font-bold text-sm transition flex items-center gap-2 ${activeTab === 'kyc' ? 'bg-nexus-accent text-white' : 'bg-gray-800 text-gray-400'}`}>
            <Users size={16} /> KYC ({pendingUsers.length})
          </button>
          <button onClick={() => setActiveTab('listings')} className={`px-3 py-2 rounded-lg font-bold text-sm transition flex items-center gap-2 ${activeTab === 'listings' ? 'bg-nexus-accent text-white' : 'bg-gray-800 text-gray-400'}`}>
            <Package size={16} /> Listings ({pendingListings.length})
          </button>
          <button onClick={() => setActiveTab('escrow')} className={`px-3 py-2 rounded-lg font-bold text-sm transition flex items-center gap-2 ${activeTab === 'escrow' ? 'bg-nexus-accent text-white' : 'bg-gray-800 text-gray-400'}`}>
            <Lock size={16} /> Escrow ({escrowItems.length})
          </button>
          <button onClick={() => setActiveTab('support')} className={`px-3 py-2 rounded-lg font-bold text-sm transition flex items-center gap-2 ${activeTab === 'support' ? 'bg-nexus-accent text-white' : 'bg-gray-800 text-gray-400'}`}>
            <MessageSquare size={16} /> Support
          </button>
          <button onClick={() => setActiveTab('reports')} className={`px-3 py-2 rounded-lg font-bold text-sm transition flex items-center gap-2 ${activeTab === 'reports' ? 'bg-nexus-accent text-white' : 'bg-gray-800 text-gray-400'}`}>
            <Bug size={16} /> Reports ({reports.filter(r => r.status === 'open').length})
          </button>
          <button onClick={() => fetchData(true)} className="px-3 py-2 rounded-lg bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition" title="Refresh Data">
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
           <div className="bg-nexus-card p-6 rounded-xl border border-gray-700 shadow-lg">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-gray-400 font-bold">Total Volume</h3>
                <DollarSign className="text-nexus-success" />
             </div>
             <p className="text-2xl font-bold text-white">{stats.totalVolume.toLocaleString()} đ</p>
           </div>
           
           <div className="bg-nexus-card p-6 rounded-xl border border-gray-700 shadow-lg relative overflow-hidden">
             <div className="absolute right-0 top-0 p-4 opacity-10">
               <Lock size={64} className="text-yellow-500" />
             </div>
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-yellow-400 font-bold">Held in Escrow</h3>
                <Lock className="text-yellow-500" />
             </div>
             <p className="text-2xl font-bold text-white">{stats.escrowVolume.toLocaleString()} đ</p>
             <p className="text-xs text-gray-500 mt-1">Pending safe completion</p>
           </div>

           <div className="bg-nexus-card p-6 rounded-xl border border-gray-700 shadow-lg">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-gray-400 font-bold">Successful Orders</h3>
                <Activity className="text-blue-400" />
             </div>
             <p className="text-2xl font-bold text-white">{stats.successfulOrders}</p>
           </div>

           <div className="bg-nexus-card p-6 rounded-xl border border-gray-700 shadow-lg">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-gray-400 font-bold">Admin Revenue (5%)</h3>
                <DollarSign className="text-nexus-gold" />
             </div>
             <p className="text-2xl font-bold text-white">{(stats.totalVolume * 0.05).toLocaleString()} đ</p>
           </div>
        </div>
      )}

      {/* Content Area */}
      <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-6 min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500 gap-4">
            <div className="w-8 h-8 border-2 border-nexus-accent border-t-transparent rounded-full animate-spin"></div>
            <p>Loading dashboard data...</p>
          </div>
        ) : (
          <>
            {/* KYC TAB */}
            {activeTab === 'kyc' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-white mb-4">Pending Seller Applications</h2>
                {pendingUsers.length === 0 ? (
                  <p className="text-gray-500 italic">No pending verifications.</p>
                ) : (
                  pendingUsers.map(u => (
                    <div key={u.id} className="bg-nexus-card border border-gray-700 rounded-xl p-6 flex flex-col md:flex-row gap-6 shadow-xl">
                      <div className="flex-1 grid grid-cols-3 gap-2">
                         {u.kycImages && (
                           <>
                             <img src={u.kycImages.frontId} className="w-full h-24 object-cover rounded bg-black" title="Front ID" />
                             <img src={u.kycImages.backId} className="w-full h-24 object-cover rounded bg-black" title="Back ID" />
                             <img src={u.kycImages.face} className="w-full h-24 object-cover rounded bg-black" title="Selfie" />
                           </>
                         )}
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                         <div>
                           <h3 className="text-lg font-bold text-white">{u.username} <span className="text-gray-500 text-sm">({u.email})</span></h3>
                           <div className="mt-2 text-sm text-gray-300 bg-gray-800 p-3 rounded">
                              <p><strong>Bank:</strong> {u.bankInfo?.bankName}</p>
                              <p><strong>Acc:</strong> {u.bankInfo?.accountNumber}</p>
                              <p><strong>Holder:</strong> {u.bankInfo?.accountHolder}</p>
                           </div>
                         </div>
                         <div className="flex gap-3 mt-4">
                           <button 
                             onClick={() => handleVerifyUser(u.id, true)} 
                             disabled={!!processingId}
                             className="flex-1 bg-nexus-success hover:bg-green-600 disabled:opacity-50 text-white py-2 rounded font-bold flex items-center justify-center gap-2"
                           >
                             {processingId === u.id ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></div> : <CheckCircle size={16} />} 
                             Approve
                           </button>
                           <button 
                             onClick={() => handleVerifyUser(u.id, false)} 
                             disabled={!!processingId}
                             className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-2 rounded font-bold flex items-center justify-center gap-2"
                           >
                             <XCircle size={16} /> Reject
                           </button>
                         </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* LISTINGS TAB */}
            {activeTab === 'listings' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-white mb-4">Pending Listings Approval</h2>
                {pendingListings.length === 0 ? (
                  <p className="text-gray-500 italic">No items waiting for approval.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {pendingListings.map(item => (
                      <div key={item.id} className="bg-nexus-card border border-gray-700 rounded-xl p-4 flex gap-4">
                        <img src={item.image} className="w-24 h-24 object-cover rounded-lg bg-gray-800" />
                        <div className="flex-1">
                          <h3 className="font-bold text-white">{item.itemName}</h3>
                          <p className="text-sm text-gray-400">{item.game} | {item.tradeMethod}</p>
                          <p className="text-nexus-gold font-bold mt-1">{item.price.toLocaleString()} đ</p>
                          <p className="text-xs text-gray-500 mt-1">Seller: {item.sellerName}</p>
                          
                          <div className="flex gap-2 mt-3">
                             <button 
                               onClick={() => handleApproveListing(item.id, true)} 
                               disabled={!!processingId}
                               className="bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white px-3 py-1 rounded text-sm flex items-center gap-2"
                             >
                               {processingId === item.id ? <div className="w-3 h-3 border-2 border-white/50 border-t-white rounded-full animate-spin"></div> : null}
                               Approve
                             </button>
                             <button 
                               onClick={() => handleApproveListing(item.id, false)} 
                               disabled={!!processingId}
                               className="bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white px-3 py-1 rounded text-sm"
                             >
                               Reject
                             </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ESCROW TAB */}
            {activeTab === 'escrow' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-white mb-4">Safe Transaction (Escrow) Management</h2>
                <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-lg mb-4 text-blue-200 text-sm">
                  <Unlock className="inline mr-2" size={16} /> 
                  Releasing funds deducts a 5% platform fee from the seller's earnings.
                </div>
                
                {escrowItems.length === 0 ? (
                  <p className="text-gray-500 italic">No active escrow transactions.</p>
                ) : (
                  <div className="space-y-4">
                    {escrowItems.map(item => (
                      <div key={item.id} className="bg-nexus-card border border-yellow-500/30 rounded-xl p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-yellow-900/30 rounded-full text-yellow-500">
                            <Lock size={24} />
                          </div>
                          <div>
                            <h3 className="font-bold text-white">{item.itemName}</h3>
                            <p className="text-sm text-gray-400">Seller: <span className="text-white">{item.sellerName}</span></p>
                            <div className="flex gap-4 text-sm mt-1">
                                <span className="text-gray-400">Total: <span className="text-white font-bold">{item.price.toLocaleString()} đ</span></span>
                                <span className="text-gray-400">Seller Gets (95%): <span className="text-nexus-success font-bold">{(item.price * 0.95).toLocaleString()} đ</span></span>
                                <span className="text-gray-400">Fee (5%): <span className="text-nexus-gold font-bold">{(item.price * 0.05).toLocaleString()} đ</span></span>
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleReleaseEscrow(item.id)}
                          disabled={!!processingId}
                          className="bg-nexus-success hover:bg-green-600 disabled:opacity-50 text-white px-6 py-2 rounded-lg font-bold shadow-lg shadow-green-900/20 flex items-center gap-2"
                        >
                          {processingId === item.id ? (
                            <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></div>
                          ) : (
                            <Unlock size={18} />
                          )}
                          Release & Pay
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SUPPORT TAB */}
            {activeTab === 'support' && (
                <div className="flex h-[500px] border border-gray-700 rounded-lg overflow-hidden bg-gray-900">
                    <div className="w-1/3 border-r border-gray-700 overflow-y-auto">
                        <div className="p-3 bg-gray-800 font-bold border-b border-gray-700">Conversations</div>
                        {conversations.length === 0 ? <p className="p-4 text-gray-500">No active chats.</p> : (
                            conversations.map(userId => (
                                <div 
                                    key={userId}
                                    onClick={() => setSelectedUser(userId)}
                                    className={`p-4 cursor-pointer hover:bg-gray-800 transition border-b border-gray-800 flex justify-between items-center ${selectedUser === userId ? 'bg-nexus-accent/20 border-l-4 border-l-nexus-accent' : ''}`}
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs">{userId.substring(0,2)}</div>
                                        <span className="font-medium text-sm text-gray-200">{userId}</span>
                                    </div>
                                    <ChevronRight size={16} className="text-gray-500" />
                                </div>
                            ))
                        )}
                    </div>
                    <div className="w-2/3 flex flex-col">
                         {selectedUser ? (
                             <>
                                <div className="p-3 bg-gray-800 border-b border-gray-700 font-bold flex items-center gap-2">
                                    <MessageSquare size={16} /> Chatting with: <span className="text-nexus-accent">{selectedUser}</span>
                                </div>
                                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-black/20">
                                    {chatMessages.map(msg => {
                                        const isAdmin = msg.senderId === 'admin_shark';
                                        return (
                                            <div key={msg.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-[70%] p-3 rounded-lg text-sm ${isAdmin ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}>
                                                    {msg.content}
                                                    <div className="text-[10px] opacity-70 mt-1 text-right">{new Date(msg.timestamp).toLocaleTimeString()}</div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                    <div ref={chatEndRef} />
                                </div>
                                <form onSubmit={handleAdminReply} className="p-3 bg-gray-800 border-t border-gray-700 flex gap-2">
                                    <input 
                                        type="text" 
                                        value={adminReply} 
                                        onChange={(e) => setAdminReply(e.target.value)}
                                        placeholder="Type reply..." 
                                        className="flex-1 bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none" 
                                    />
                                    <button type="submit" className="bg-nexus-accent p-2 rounded-lg text-white hover:bg-blue-600">
                                        <Send size={20} />
                                    </button>
                                </form>
                             </>
                         ) : (
                             <div className="h-full flex flex-col items-center justify-center text-gray-500">
                                 <MessageSquare size={48} className="mb-2 opacity-50" />
                                 <p>Select a conversation to start chatting.</p>
                             </div>
                         )}
                    </div>
                </div>
            )}

            {/* REPORTS TAB */}
            {activeTab === 'reports' && (
               <div className="space-y-4">
                  <h2 className="text-xl font-bold text-white mb-4">User Bug Reports</h2>
                  {reports.length === 0 ? <p className="text-gray-500 italic">No reports submitted.</p> : (
                      <div className="grid grid-cols-1 gap-4">
                          {reports.map(report => (
                              <div key={report.id} className={`bg-nexus-card border rounded-xl p-4 flex justify-between gap-4 ${report.status === 'resolved' ? 'border-green-800 opacity-60' : 'border-red-500/50'}`}>
                                  <div>
                                      <div className="flex items-center gap-2 mb-1">
                                          <span className={`px-2 py-0.5 text-xs font-bold rounded uppercase ${report.status === 'open' ? 'bg-red-900 text-red-200' : 'bg-green-900 text-green-200'}`}>{report.status}</span>
                                          <span className="text-gray-400 text-xs">{new Date(report.timestamp).toLocaleString()}</span>
                                          <span className="text-nexus-accent font-bold text-sm">@{report.username}</span>
                                      </div>
                                      <h3 className="font-bold text-white text-lg">{report.title}</h3>
                                      <p className="text-gray-300 mt-2 bg-gray-800 p-2 rounded">{report.description}</p>
                                  </div>
                                  <div className="flex flex-col justify-center">
                                      {report.status === 'open' && (
                                          <button 
                                            onClick={() => handleResolveReport(report.id)}
                                            className="bg-gray-700 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition"
                                          >
                                              <CheckCircle size={16} /> Mark Resolved
                                          </button>
                                      )}
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}
               </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
