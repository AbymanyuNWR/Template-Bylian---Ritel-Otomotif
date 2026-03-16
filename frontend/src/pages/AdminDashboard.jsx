import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { 
    LayoutDashboard, Car, ShieldCheck, Users, Calendar, 
    Settings, Navigation, Search, Filter, Activity, 
    ChevronRight, Download, Video, MapPin, User, Bitcoin,
    Globe, Zap, Radio, Wrench, AlertTriangle
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

const carIcon = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/744/744465.png',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
});

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [fleetLocations, setFleetLocations] = useState([
        { id: 1, car: 'Mercedes S-Class', lat: -6.2088, lng: 106.8456, speed: 45, battery: 88, health: 95 },
        { id: 2, car: 'BMW M4', lat: -6.1751, lng: 106.8272, speed: 62, battery: 92, health: 81 },
        { id: 3, car: 'Porsche 911', lat: -6.2297, lng: 106.7973, speed: 0, battery: 45, health: 99 }
    ]);

    const globalNodes = [
        { city: 'Jakarta', lat: -6.2088, lng: 106.8456, occupancy: 92, status: 'Stable' },
        { city: 'Singapore', lat: 1.3521, lng: 103.8198, occupancy: 88, status: 'Peak' },
        { city: 'Tokyo', lat: 35.6762, lng: 139.6503, occupancy: 75, status: 'Optimizing' },
        { city: 'London', lat: 51.5074, lng: -0.1278, occupancy: 61, status: 'Standby' },
        { city: 'New York', lat: 40.7128, lng: -74.0060, occupancy: 95, status: 'Critical' }
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setFleetLocations(prev => prev.map(loc => ({
                ...loc,
                lat: loc.lat + (Math.random() - 0.5) * 0.001,
                lng: loc.lng + (Math.random() - 0.5) * 0.001,
                speed: Math.max(0, loc.speed + (Math.random() - 0.5) * 10)
            })));
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    const { data: verifications } = useQuery({
        queryKey: ['verifications'],
        queryFn: async () => {
            const res = await api.get('/admin/verifications');
            return res.data.data;
        }
    });

    const exportToCSV = () => {
        const headers = ["Car", "Revenue", "Utilization"];
        const rows = [["Mercedes", "Rp 500M", "85%"], ["BMW", "Rp 320M", "72%"]];
        let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(r => r.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "ByLian_Executive_Report_2026.csv");
        document.body.appendChild(link);
        link.click();
    };

    const forecastData = [
        { month: 'Jan', revenue: 4000 }, { month: 'Feb', revenue: 3000 },
        { month: 'Mar', revenue: 5000 }, { month: 'Apr', revenue: 4500 },
        { month: 'May', revenue: 6000 }, { month: 'Jun', revenue: 5500 },
    ];

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-950 font-inter text-gray-900 dark:text-white transition-colors">
            {/* Sidebar */}
            <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 p-6 flex flex-col">
                <div className="mb-10 flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center">
                        <Car size={18} className="text-white" />
                    </div>
                    <span className="text-2xl font-black text-primary italic underline uppercase tracking-tighter">ByLian Admin</span>
                </div>
                <nav className="space-y-1 flex-grow">
                    {[
                        { id: 'overview', icon: LayoutDashboard, label: 'Dashboard' },
                        { id: 'cars', icon: Car, label: 'Fleet Management' },
                        { id: 'verify', icon: ShieldCheck, label: 'Identity Control' },
                        { id: 'nodes', icon: Globe, label: 'Global Node Sync' },
                        { id: 'tracking', icon: Navigation, label: 'Live GPS Heatmap' },
                        { id: 'blockchain', icon: Bitcoin, label: 'Ledger Audit' }
                    ].map(item => (
                        <button 
                            key={item.id}
                            onClick={() => setActiveTab(item.id)} 
                            className={`w-full flex items-center px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === item.id ? 'bg-primary text-white shadow-xl scale-105' : 'text-secondary hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                        >
                            <item.icon size={16} className="mr-3" /> {item.label}
                        </button>
                    ))}
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-grow p-10 overflow-y-auto">
                <header className="flex justify-between items-center mb-10">
                    <h2 className="text-3xl font-black italic tracking-tighter uppercase">
                        {activeTab.replace('_', ' ')} <span className="text-primary text-sm not-italic font-black border-l-2 border-primary ml-4 pl-4 opacity-50">Master Terminal</span>
                    </h2>
                    <button onClick={exportToCSV} className="bg-primary text-white px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl">Export Intelligence</button>
                </header>

                {/* Global Node Sync View */}
                {activeTab === 'nodes' && (
                    <div className="space-y-8">
                        <div className="h-[600px] bg-white dark:bg-gray-900 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden relative">
                             <MapContainer center={[20, 0]} zoom={2} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                                {globalNodes.map((node, idx) => (
                                    <Marker key={idx} position={[node.lat, node.lng]} icon={carIcon}>
                                        <Popup>
                                            <div className="p-2 w-48 bg-gray-950 text-white rounded-xl">
                                                <h4 className="font-black uppercase italic tracking-tighter text-lg">{node.city}</h4>
                                                <div className="mt-4 space-y-2">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase">Occupancy</span>
                                                        <span className={`text-xs font-black ${node.occupancy > 90 ? 'text-red-500' : 'text-success'}`}>{node.occupancy}%</span>
                                                    </div>
                                                    <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
                                                        <div className={`h-full ${node.occupancy > 90 ? 'bg-red-500' : 'bg-success'}`} style={{ width: `${node.occupancy}%` }} />
                                                    </div>
                                                    <p className="text-[8px] font-bold text-gray-400 mt-2">Node Status: <span className="text-primary">{node.status}</span></p>
                                                </div>
                                            </div>
                                        </Popup>
                                    </Marker>
                                ))}
                            </MapContainer>
                            <div className="absolute top-10 right-10 bg-black/80 backdrop-blur-xl border border-white/10 p-6 rounded-3xl z-[1000] w-64">
                                <h4 className="text-[10px] font-black text-primary uppercase tracking-widest mb-4 flex items-center">
                                    <Radio size={12} className="mr-2 animate-pulse" /> Live Node Sync
                                </h4>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-[10px] font-bold text-gray-400">Total Global Units</span>
                                        <span className="text-xs font-black text-white">4,821</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-[10px] font-bold text-gray-400">Network Latency</span>
                                        <span className="text-xs font-black text-success">12ms</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Dashboard Overview */}
                {activeTab === 'overview' && (
                    <div className="space-y-10">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            {[
                                { label: 'Global Revenue', val: 'Rp 482M', delta: '+12%', color: 'primary' },
                                { label: 'Fleet Capacity', val: '92%', delta: 'Optimal', color: 'success' },
                                { label: 'Neural Queries', val: '124K', delta: '+45%', color: 'blue' },
                                { label: 'Active Sessions', val: '842', delta: 'Live', color: 'warning' }
                            ].map((stat, i) => (
                                <div key={i} className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
                                    <p className="text-[10px] font-black text-secondary uppercase tracking-widest">{stat.label}</p>
                                    <h3 className="text-3xl font-black mt-2 italic tracking-tighter">{stat.val}</h3>
                                    <span className="text-[10px] font-bold text-success mt-2 block">{stat.delta}</span>
                                </div>
                            ))}
                        </div>

                        <div className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 border border-gray-100 dark:border-gray-800 h-[400px]">
                            <h3 className="text-xl font-black italic tracking-tighter uppercase mb-8">Intelligence Forecast 2.0</h3>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={forecastData}>
                                    <defs>
                                        <linearGradient id="colorAdmin" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/><stop offset="95%" stopColor="#2563eb" stopOpacity={0}/></linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                                    <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', background: '#000', color: '#fff' }} />
                                    <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={5} fill="url(#colorAdmin)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Fleet Management: AI Predictive Maintenance */}
                {activeTab === 'cars' && (
                    <div className="space-y-8">
                        <div className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden relative">
                            {/* Neural Background Sweep */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent -translate-x-full animate-[shimmer_3s_infinite]" />
                            
                            <div className="flex justify-between items-end mb-10 relative z-10">
                                <div>
                                    <h3 className="text-3xl font-black italic tracking-tighter uppercase flex items-center">
                                        <Wrench className="mr-4 text-primary" size={32} />
                                        Predictive Maintenance AI
                                    </h3>
                                    <p className="text-secondary font-bold text-sm mt-2 uppercase tracking-widest">Neural Forecast of Fleet Integrity</p>
                                </div>
                                <div className="bg-primary/10 px-6 py-3 rounded-2xl flex items-center">
                                    <Activity className="text-primary mr-3 animate-pulse" size={24} />
                                    <div>
                                        <p className="text-[10px] font-black uppercase text-secondary">Neural Engine</p>
                                        <p className="text-sm font-black text-primary">ONLINE</p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 relative z-10">
                                {[
                                    { name: 'Mercedes S-Class', id: 'M-77A', health: 95, parts: [{ name: 'Brake Pads', status: 92 }, { name: 'Engine Oil', status: 88 }, { name: 'Transmission Fluid', status: 96 }] },
                                    { name: 'BMW M4 Competition', id: 'B-42X', health: 68, alert: true, parts: [{ name: 'Brake Pads', status: 41 }, { name: 'Tire Tread (Rear)', status: 22 }, { name: 'Coolant Level', status: 84 }] },
                                    { name: 'Porsche 911', id: 'P-99Z', health: 89, parts: [{ name: 'Clutch Assembly', status: 85 }, { name: 'Spark Plugs', status: 91 }, { name: 'Suspension', status: 94 }] },
                                ].map(car => (
                                    <div key={car.id} className={`p-8 rounded-3xl border transition-all ${car.alert ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30' : 'bg-gray-50 dark:bg-gray-800/40 border-gray-100 dark:border-gray-700'}`}>
                                        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                                            <div className="flex items-center space-x-6 w-full md:w-1/3">
                                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${car.alert ? 'bg-red-100 text-red-500' : 'bg-white dark:bg-gray-900 text-primary'}`}>
                                                    {car.alert ? <AlertTriangle size={32} className="animate-pulse" /> : <Car size={32} />}
                                                </div>
                                                <div>
                                                    <h4 className="text-xl font-black uppercase italic tracking-tighter">{car.name}</h4>
                                                    <p className="text-[10px] font-bold text-secondary uppercase tracking-widest">Unit ID: {car.id}</p>
                                                </div>
                                            </div>
                                            
                                            <div className="w-full md:w-2/3 grid grid-cols-3 gap-4">
                                                {car.parts.map(part => (
                                                    <div key={part.name} className="bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden group">
                                                        <div className="absolute inset-0 bg-primary/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                                        <p className="text-[10px] font-black uppercase text-secondary tracking-widest mb-2 relative z-10">{part.name}</p>
                                                        <div className="flex justify-between items-end relative z-10">
                                                            <span className={`text-2xl font-black italic tracking-tighter ${part.status < 30 ? 'text-red-500' : 'text-primary'}`}>{part.status}%</span>
                                                            <span className="text-[10px] font-bold text-gray-400">Integrity</span>
                                                        </div>
                                                        <div className="w-full h-1 bg-gray-100 dark:bg-gray-800 mt-3 rounded-full overflow-hidden relative z-10">
                                                            <div className={`h-full ${part.status < 30 ? 'bg-red-500 animate-pulse' : 'bg-primary'}`} style={{ width: `${part.status}%` }} />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        {car.alert && (
                                            <div className="mt-6 pt-4 border-t border-red-200 dark:border-red-900/30 flex justify-between items-center">
                                                <p className="text-xs font-black text-red-600 dark:text-red-400 uppercase tracking-widest italic flex items-center">
                                                    <AlertTriangle size={14} className="mr-2" /> AI Recommendation: Schedule Immediate Maintenance
                                                </p>
                                                <button className="bg-red-500 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg shadow-red-500/30">
                                                    Recall Unit
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Matrix GPS Tracking Overlay */}
                {activeTab === 'tracking' && (
                     <div className="h-[600px] bg-white dark:bg-gray-900 rounded-[3rem] overflow-hidden border border-gray-100 dark:border-gray-800 shadow-2xl relative flex">
                        {/* Map Area */}
                        <div className="flex-grow relative">
                            <MapContainer center={[-6.2088, 106.8456]} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                                {fleetLocations.map(loc => (
                                    <Marker key={loc.id} position={[loc.lat, loc.lng]} icon={carIcon}>
                                        <Popup>
                                            <div className="p-3 bg-gray-950 text-white rounded-xl w-48">
                                                <h4 className="font-black uppercase italic tracking-tighter text-lg">{loc.car}</h4>
                                                <p className="text-[10px] text-gray-400 font-bold mb-3">Unit ID: {loc.id * 8372}</p>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between items-center bg-gray-900 p-2 rounded-lg">
                                                        <Activity size={12} className="text-primary" />
                                                        <span className="text-xs font-black">{Math.round(loc.speed)} km/h</span>
                                                    </div>
                                                    <div className="flex justify-between items-center bg-gray-900 p-2 rounded-lg">
                                                        <Zap size={12} className="text-yellow-500" />
                                                        <span className="text-xs font-black">{loc.battery}%</span>
                                                    </div>
                                                    <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden mt-1">
                                                        <div className="h-full bg-yellow-500" style={{ width: `${loc.battery}%` }} />
                                                    </div>
                                                </div>
                                            </div>
                                        </Popup>
                                    </Marker>
                                ))}
                            </MapContainer>
                            {/* Matrix Overlay UI */}
                            <div className="absolute top-6 left-6 z-[1000] pointer-events-none">
                                <div className="bg-black/80 backdrop-blur-md border border-primary/30 p-4 rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.2)]">
                                    <h4 className="text-primary font-black uppercase italic tracking-widest text-xs flex items-center mb-2">
                                        <Navigation size={14} className="mr-2 animate-pulse" /> Matrix Uplink Active
                                    </h4>
                                    <p className="text-[10px] text-gray-400 font-bold">Tracking {fleetLocations.length} high-value assets in real-time.</p>
                                </div>
                            </div>
                        </div>
                        {/* Telemetry Sidebar */}
                        <div className="w-80 bg-gray-900 text-white p-6 overflow-y-auto hidden lg:block border-l border-gray-800">
                            <h3 className="text-xl font-black italic tracking-tighter uppercase mb-6 flex items-center">
                                <Radio size={18} className="text-primary mr-2" /> Live Feed
                            </h3>
                            <div className="space-y-4">
                                {fleetLocations.map(loc => (
                                    <div key={loc.id} className="bg-gray-800 rounded-2xl p-4 border border-gray-700 hover:border-primary transition-colors cursor-pointer">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="font-black text-sm">{loc.car}</span>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${loc.speed > 0 ? 'bg-success/20 text-success' : 'bg-gray-700 text-gray-400'}`}>
                                                {loc.speed > 0 ? 'MOVING' : 'IDLE'}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 mt-3">
                                            <div className="bg-gray-950 p-2 rounded-lg text-center">
                                                <p className="text-[8px] text-gray-500 uppercase font-bold">Speed</p>
                                                <p className="text-xs font-black text-white">{Math.round(loc.speed)} <span className="text-[8px] text-gray-500">km/h</span></p>
                                            </div>
                                            <div className="bg-gray-950 p-2 rounded-lg text-center">
                                                <p className="text-[8px] text-gray-500 uppercase font-bold">Battery</p>
                                                <p className={`text-xs font-black ${loc.battery > 50 ? 'text-success' : 'text-yellow-500'}`}>{loc.battery}%</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'blockchain' && (
                    <div className="bg-white dark:bg-gray-900 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden p-10">
                        <h3 className="text-2xl font-black italic tracking-tighter uppercase mb-6 flex items-center"><Bitcoin className="mr-3 text-primary" /> Decentralized Registry</h3>
                        <p className="text-secondary text-sm font-bold max-w-2xl mb-10 uppercase tracking-widest">Auditing real-time rental deeds on the Polygon blockchain for absolute immutability.</p>
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex items-center justify-between p-6 bg-gray-50 dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700">
                                    <div className="flex items-center space-x-6">
                                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary font-black italic text-xs"># {i}</div>
                                        <div><p className="font-black uppercase tracking-tighter">Rental_Deed_0x4a{i}</p><p className="text-[10px] text-gray-500 font-bold">TX_HASH: 0x82f...a9c{i}</p></div>
                                    </div>
                                    <span className="bg-success/10 text-success px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">Verified on Node</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;
