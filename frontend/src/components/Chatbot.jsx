import { useState } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleSend = async () => {
        if (!message.trim()) return;

        const userMsg = { role: 'user', content: message };
        setHistory([...history, userMsg]);
        setMessage('');
        setLoading(true);

        try {
            const res = await api.post('/chatbot', { message, history });
            setHistory(prev => [...prev, { role: 'assistant', content: res.data.data }]);
        } catch (error) {
            setHistory(prev => [...prev, { role: 'assistant', content: 'Gagal terhubung ke AI. Coba lagi nanti.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative">
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.8 }}
                        className="bg-white w-80 h-[450px] rounded-3xl shadow-2xl border border-gray-100 flex flex-col mb-4 overflow-hidden"
                    >
                        <div className="bg-primary p-6 text-white flex justify-between items-center">
                            <div className="flex items-center">
                                <div className="bg-white/20 p-2 rounded-lg mr-3">
                                    <Bot size={20} />
                                </div>
                                <div>
                                    <h4 className="font-bold">Asisten ByLian</h4>
                                    <p className="text-[10px] text-white/70">Selalu Aktif</p>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)}><X size={20} /></button>
                        </div>

                        <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-gray-50 flex flex-col">
                            {history.length === 0 && (
                                <div className="text-center py-10">
                                    <Bot size={40} className="mx-auto text-gray-200 mb-2" />
                                    <p className="text-secondary text-xs">Halo! Ada yang bisa saya bantu hari ini?</p>
                                </div>
                            )}
                            {history.map((msg, i) => (
                                <div key={i} className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-primary text-white self-end rounded-tr-none' : 'bg-white text-gray-700 self-start rounded-tl-none border border-gray-100'}`}>
                                    {msg.content}
                                </div>
                            ))}
                            {loading && (
                                <div className="bg-white text-gray-400 p-3 rounded-2xl text-xs self-start italic border border-gray-100">
                                    Sedang mengetik...
                                </div>
                            )}
                        </div>

                        <div className="p-4 bg-white border-t border-gray-100 flex gap-2">
                            <input 
                                type="text" 
                                placeholder="Tulis pesan..." 
                                className="flex-grow text-sm outline-none bg-gray-50 px-4 py-2 rounded-xl"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <button onClick={handleSend} className="bg-primary text-white p-2 rounded-xl">
                                <Send size={18} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className="bg-primary text-white p-5 rounded-3xl shadow-2xl hover:bg-blue-600 transition-all flex items-center justify-center border-4 border-white"
            >
                {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
            </motion.button>
        </div>
    );
};

export default Chatbot;
