import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { MapPin, Clock, Phone } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../services/api';

// Fix for default marker icons in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const ChangeView = ({ center }) => {
    const map = useMap();
    map.setView(center, 12);
    return null;
};

const Branches = () => {
    const [selectedBranch, setSelectedBranch] = useState(null);
    const { data: branches, isLoading } = useQuery({
        queryKey: ['branches'],
        queryFn: async () => {
            const res = await api.get('/branches');
            return res.data.data;
        }
    });

    const mapCenter = selectedBranch 
        ? [selectedBranch.coordinates.lat, selectedBranch.coordinates.lng] 
        : [-6.2088, 106.8456]; // Jakarta Default

    return (
        <div className="py-20 bg-white dark:bg-gray-950 transition-colors duration-300 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row justify-between items-end mb-16 gap-8">
                    <div className="max-w-2xl">
                        <h1 className="text-5xl lg:text-6xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
                            Jaringan <span className="text-primary italic">Global</span> ByLian
                        </h1>
                        <p className="mt-6 text-xl text-secondary dark:text-gray-400 font-medium">
                            Temukan armada premium kami di lokasi-lokasi strategis yang siap melayani perjalanan eksklusif Anda.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Interactive Map */}
                    <div className="lg:col-span-7 h-[600px] rounded-[3rem] overflow-hidden border border-gray-100 dark:border-gray-800 shadow-2xl relative">
                        <MapContainer 
                            center={mapCenter} 
                            zoom={12} 
                            style={{ height: '100%', width: '100%', zIndex: 10 }}
                            zoomControl={false}
                        >
                            <TileLayer
                                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                                attribution='&copy; OpenStreetMap contributors &copy; CARTO'
                            />
                            <ChangeView center={mapCenter} />
                            {branches?.map(branch => (
                                <Marker 
                                    key={branch._id} 
                                    position={[branch.coordinates.lat, branch.coordinates.lng]}
                                    eventHandlers={{
                                        click: () => setSelectedBranch(branch),
                                    }}
                                >
                                    <Popup className="premium-popup">
                                        <div className="p-2">
                                            <h4 className="font-black text-primary uppercase text-xs tracking-widest">{branch.city}</h4>
                                            <p className="text-[10px] font-bold text-gray-600 mt-1">{branch.address}</p>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                        
                        {/* Floating Badge */}
                        <div className="absolute top-8 left-8 z-[1000] bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-2xl flex items-center space-x-3 pointer-events-none">
                            <div className="w-2 h-2 bg-success rounded-full animate-ping"></div>
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Fleet Status</span>
                        </div>
                    </div>

                    {/* Branch List */}
                    <div className="lg:col-span-5 space-y-6 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
                        {isLoading ? (
                            [1, 2, 3].map(i => (
                                <div key={i} className="h-40 bg-gray-100 dark:bg-gray-900 animate-pulse rounded-3xl"></div>
                            ))
                        ) : (
                            branches?.map((branch) => (
                                <motion.div 
                                    key={branch._id}
                                    onClick={() => setSelectedBranch(branch)}
                                    layout
                                    className={`p-8 rounded-[2rem] border transition-all cursor-pointer group ${selectedBranch?._id === branch._id ? 'bg-primary text-white border-primary shadow-2xl shadow-blue-200 dark:shadow-blue-900/20' : 'bg-gray-50 dark:bg-gray-800/40 border-gray-100 dark:border-gray-800 hover:border-primary'}`}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-2xl font-black italic tracking-tighter uppercase">{branch.city}</h3>
                                            <p className={`text-xs mt-1 ${selectedBranch?._id === branch._id ? 'text-white/80' : 'text-secondary dark:text-gray-400'}`}>
                                                {branch.address}
                                            </p>
                                        </div>
                                        <div className={`p-3 rounded-xl ${selectedBranch?._id === branch._id ? 'bg-white/20' : 'bg-white dark:bg-gray-900 shadow-sm'}`}>
                                            <MapPin size={24} className={selectedBranch?._id === branch._id ? 'text-white' : 'text-primary'} />
                                        </div>
                                    </div>
                                    
                                    <div className={`flex items-center space-x-6 mt-6 pt-6 border-t ${selectedBranch?._id === branch._id ? 'border-white/10' : 'border-gray-100 dark:border-gray-700'}`}>
                                        <div className="flex items-center text-[10px] font-black uppercase tracking-widest">
                                            <Phone size={12} className="mr-2" /> {branch.phone}
                                        </div>
                                        <div className="flex items-center text-[10px] font-black uppercase tracking-widest">
                                            <Clock size={12} className="mr-2" /> {branch.hours}
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Branches;
