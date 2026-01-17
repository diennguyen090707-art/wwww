import React, { useState, useEffect, useRef } from 'react';
import { X, Send, AlertTriangle, MessageSquare, Bug, User, Headphones } from 'lucide-react';
import { MockBackend } from '../services/mockBackend';
import { Message } from '../types';

interface HelpCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  username: string;
}

export const HelpCenterModal: React.FC<HelpCenterModalProps> = ({ isOpen, onClose, userId, username }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'report'>('chat');
  
  // Chat State
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Report State
  const [reportTitle, setReportTitle] = useState('');
  const [reportDesc, setReportDesc] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  const fetchMessages = async () => {
    const msgs = await MockBackend.getMessages(userId);
    setMessages(msgs);
  };

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000); // Poll for new messages
      return () => clearInterval(interval);
    }
  }, [isOpen, activeTab, userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    await MockBackend.sendMessage(userId, 'admin_shark', newMessage);
    setNewMessage('');
    fetchMessages();
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!reportTitle || !reportDesc) return;
    
    await MockBackend.submitReport(userId, username, reportTitle, reportDesc);
    setReportSubmitted(true);
    setTimeout(() => {
      setReportSubmitted(false);
      setReportTitle('');
      setReportDesc('');
      onClose();
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-nexus-card w-full max-w-lg rounded-xl border border-gray-700 shadow-2xl flex flex-col h-[600px] overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-gray-800">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Headphones className="text-nexus-accent" /> Help Center
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={24} /></button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-700">
          <button 
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 transition ${activeTab === 'chat' ? 'bg-nexus-accent/10 text-nexus-accent border-b-2 border-nexus-accent' : 'text-gray-400 hover:bg-gray-800'}`}
          >
            <MessageSquare size={16} /> Chat with Support
          </button>
          <button 
             onClick={() => setActiveTab('report')}
             className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 transition ${activeTab === 'report' ? 'bg-red-500/10 text-red-400 border-b-2 border-red-500' : 'text-gray-400 hover:bg-gray-800'}`}
          >
            <Bug size={16} /> Report Error
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden relative bg-gray-900/50">
          {activeTab === 'chat' && (
            <div className="flex flex-col h-full">
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                  <div className="text-center text-gray-500 mt-10">
                    <Headphones size={48} className="mx-auto mb-2 opacity-50" />
                    <p>Start a conversation with our admins.</p>
                  </div>
                )}
                {messages.map((msg) => {
                   const isMe = msg.senderId === userId;
                   return (
                     <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-lg p-3 text-sm ${isMe ? 'bg-nexus-accent text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
                          {!isMe && <div className="text-xs text-nexus-gold font-bold mb-1">Admin</div>}
                          {msg.content}
                          <div className={`text-[10px] mt-1 ${isMe ? 'text-blue-200' : 'text-gray-400'} text-right`}>
                            {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        </div>
                     </div>
                   );
                })}
                <div ref={messagesEndRef} />
              </div>
              
              <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-700 bg-gray-800 flex gap-2">
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-nexus-accent"
                />
                <button type="submit" className="bg-nexus-accent hover:bg-blue-600 text-white p-2 rounded-lg">
                  <Send size={20} />
                </button>
              </form>
            </div>
          )}

          {activeTab === 'report' && (
            <div className="p-6 h-full overflow-y-auto">
              {reportSubmitted ? (
                 <div className="h-full flex flex-col items-center justify-center text-nexus-success animate-fadeIn">
                    <div className="w-16 h-16 rounded-full bg-green-900/30 flex items-center justify-center mb-4">
                       <CheckCircle size={32} />
                    </div>
                    <h3 className="text-xl font-bold">Report Submitted</h3>
                    <p className="text-gray-400 text-sm mt-2">Thank you for helping us improve!</p>
                 </div>
              ) : (
                <form onSubmit={handleSubmitReport} className="space-y-4">
                  <div className="bg-yellow-900/20 border border-yellow-500/30 p-4 rounded-lg flex gap-3 text-yellow-200 text-sm mb-4">
                     <AlertTriangle className="shrink-0" />
                     <p>Found a bug or encountered an error? Let us know the details and we will fix it ASAP.</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Issue Title</label>
                    <input 
                      type="text" 
                      value={reportTitle} 
                      onChange={(e) => setReportTitle(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white focus:border-red-500 outline-none"
                      placeholder="e.g. Cannot upload image"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Description</label>
                    <textarea 
                      rows={5}
                      value={reportDesc} 
                      onChange={(e) => setReportDesc(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white focus:border-red-500 outline-none resize-none"
                      placeholder="Describe what happened..."
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2"
                  >
                    <Bug size={18} /> Submit Report
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
import { CheckCircle } from 'lucide-react';
