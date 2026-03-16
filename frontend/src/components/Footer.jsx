import { Facebook, Instagram, Twitter, Send } from 'lucide-react';
import { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Footer = () => {
    const [email, setEmail] = useState('');

    const handleSubscribe = async (e) => {
        e.preventDefault();
        try {
            await api.post('/newsletter/subscribe', { email });
            toast.success('Terima kasih telah berlangganan!');
            setEmail('');
        } catch (err) {
            toast.error('Gagal berlangganan. Coba lagi.');
        }
    };

    return (
        <footer className="bg-white border-t border-gray-100 mt-20 pt-20 pb-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 lg:gap-24 mb-16">
                    <div className="col-span-1 md:col-span-1">
                        <span className="text-2xl font-black text-primary italic underline uppercase tracking-tighter">ByLian</span>
                        <p className="mt-6 text-secondary text-sm leading-relaxed">
                            Sewa mobil premium dengan kemudahan teknologi masa kini. Tersedia di kota-kota besar Indonesia.
                        </p>
                    </div>
                    <div>
                        <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-6">Navigasi</h3>
                        <ul className="space-y-4">
                            <li><a href="/cars" className="text-sm text-secondary hover:text-primary transition-colors">Armada Mobil</a></li>
                            <li><a href="/branches" className="text-sm text-secondary hover:text-primary transition-colors">Lokasi Cabang</a></li>
                            <li><a href="/login" className="text-sm text-secondary hover:text-primary transition-colors">Masuk Member</a></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-6">Kontak</h3>
                        <ul className="space-y-4">
                            <li className="text-sm text-secondary">+62 812 3456 7890</li>
                            <li className="text-sm text-secondary">support@bylian.id</li>
                            <li className="text-sm text-secondary">Tegal, Indonesia</li>
                        </ul>
                    </div>
                    <div className="col-span-1 md:col-span-1">
                        <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-6">Newsletter Premium</h3>
                        <p className="text-xs text-secondary mb-4 italic">Berlangganan untuk info promo & unit eksklusif.</p>
                        <form onSubmit={handleSubscribe} className="relative">
                            <input 
                                type="email" 
                                placeholder="Alamat email Anda..." 
                                className="w-full bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary transition-all pr-12"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-white p-2 rounded-lg hover:bg-blue-600 transition-all">
                                <Send size={14} />
                            </button>
                        </form>
                    </div>
                </div>
                <div className="pt-8 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-xs text-secondary italic">
                        &copy; 2024 ByLian Rental Otomotif. Made with <span className="text-primary">Super Logic</span> AI.
                    </p>
                    <div className="flex space-x-4">
                        <div className="bg-gray-50 p-2 rounded-lg text-secondary hover:text-primary cursor-pointer transition-all"><Facebook size={16} /></div>
                        <div className="bg-gray-50 p-2 rounded-lg text-secondary hover:text-primary cursor-pointer transition-all"><Instagram size={16} /></div>
                        <div className="bg-gray-50 p-2 rounded-lg text-secondary hover:text-primary cursor-pointer transition-all"><Twitter size={16} /></div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
