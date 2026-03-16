import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { Search, Filter, Car as CarIcon, Users, Fuel, CloudSun, MapPin, Sparkles, Briefcase, Heart, Palmtree, Smartphone, Scan, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CarCardSkeleton } from '../components/Skeleton';
import { useCurrency } from '../context/CurrencyContext';
import { useAura } from '../context/AuraContext';

const Cars = () => {
    const [search, setSearch] = useState('');
    const [city, setCity] = useState('Tegal');
    const [weather, setWeather] = useState(null);
    const [selectedIntent, setSelectedIntent] = useState('All');
    const [arCar, setArCar] = useState(null);

    const { formatPrice } = useCurrency();
    const { applyAura } = useAura();

    const intents = [
        { id: 'All', label: 'All Fleet', icon: <Sparkles size={14} /> },
        { id: 'Business', label: 'Executive Business', icon: <Briefcase size={14} /> },
        { id: 'Leisure', label: 'Weekend Escape', icon: <Palmtree size={14} /> },
        { id: 'Romantic', label: 'date Night', icon: <Heart size={14} /> }
    ];

    const { data: cars, isLoading } = useQuery({
        queryKey: ['cars', city, selectedIntent],
        queryFn: async () => {
            const res = await api.get(`/cars?availableCities=${city}`);
            let data = res.data.data;
            
            // Neural Sentiment Filtering Simulation
            if (selectedIntent === 'Business') {
                data = data.filter(c => c.type === 'Sedan' || c.pricePerDay > 1000000);
            } else if (selectedIntent === 'Leisure') {
                data = data.filter(c => c.type === 'SUV' || c.specs.seats >= 5);
            } else if (selectedIntent === 'Romantic') {
                data = data.filter(c => c.type === 'Coupe' || c.name.toLowerCase().includes('porsche') || c.name.toLowerCase().includes('mercedes'));
            }
            
            return data;
        }
    });

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                const res = await api.get(`/weather/${city}`);
                setWeather(res.data.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchWeather();
    }, [city]);

    const filteredCars = cars?.filter(car => 
        car.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="py-12 bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Weather Alert */}
                <AnimatePresence>
                    {weather && (
                        <motion.div 
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-primary/5 dark:bg-primary/10 border border-primary/10 dark:border-primary/20 p-4 rounded-2xl mb-8 flex items-center justify-between"
                        >
                            <div className="flex items-center">
                                <div className="bg-primary/10 p-2 rounded-lg mr-4 text-primary">
                                    <CloudSun size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white">Saran Cuaca di {city}: <span className="text-primary italic">{weather.temp}°C, {weather.condition}</span></p>
                                    <p className="text-xs text-secondary dark:text-gray-400 mt-0.5">{weather.suggestion}</p>
                                </div>
                            </div>
                            <div className="hidden md:block">
                                <span className="text-[10px] font-black uppercase text-primary tracking-widest bg-white dark:bg-gray-800 px-3 py-1 rounded-full shadow-sm">Neural Engine Active</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter uppercase italic">Cars ByLian</h1>
                        <p className="mt-2 text-secondary dark:text-gray-400 font-bold uppercase tracking-widest text-[10px]">Temukan armada terbaik untuk perjalanan elit Anda.</p>
                    </motion.div>
                    <div className="flex flex-col sm:flex-row gap-4 max-w-2xl w-full">
                        <div className="relative flex-grow">
                            <input 
                                type="text" 
                                placeholder="Cari model mobil..." 
                                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white dark:bg-gray-900 dark:text-white"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        </div>
                        <div className="relative w-full sm:w-48">
                            <select 
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:ring-2 focus:ring-primary outline-none transition-all bg-white dark:bg-gray-900 dark:text-white font-bold text-sm"
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                            >
                                <option value="Tegal">Tegal</option>
                                <option value="Jakarta">Jakarta</option>
                                <option value="Bandung">Bandung</option>
                            </select>
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-primary" size={18} />
                        </div>
                    </div>
                </div>

                {/* Neural Intent Chips */}
                <div className="flex flex-wrap gap-3 mb-12">
                    {intents.map(intent => (
                        <button
                            key={intent.id}
                            onClick={() => setSelectedIntent(intent.id)}
                            className={`flex items-center space-x-2 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border ${selectedIntent === intent.id ? 'bg-primary text-white border-primary shadow-lg scale-105' : 'bg-white dark:bg-gray-900 text-secondary border-gray-100 dark:border-gray-800 hover:border-primary/40'}`}
                        >
                            {intent.icon}
                            <span>{intent.label}</span>
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Filters Sidebar */}
                    <aside className="lg:col-span-1 space-y-8">
                        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
                            <h3 className="font-bold flex items-center mb-6 dark:text-white text-sm uppercase tracking-tighter">
                                <Filter size={16} className="mr-2 text-primary" /> Advanced Filters
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-[10px] font-black text-secondary uppercase mb-3">Sort By</p>
                                    <select className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-lg p-2 text-xs font-bold dark:text-white outline-none">
                                        <option>Recommended</option>
                                        <option>Price: Low to High</option>
                                        <option>Price: High to Low</option>
                                    </select>
                                </div>
                                <div className="pt-4 border-t border-gray-50 dark:border-gray-800">
                                    <p className="text-[10px] font-black text-secondary uppercase mb-3">Transmission</p>
                                    <div className="space-y-2">
                                        <label className="flex items-center space-x-2 text-xs font-bold dark:text-gray-300">
                                            <input type="checkbox" className="rounded text-primary" />
                                            <span>Automatic</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-xs font-bold dark:text-gray-300">
                                            <input type="checkbox" className="rounded text-primary" />
                                            <span>Manual</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10">
                            <Sparkles className="text-primary mb-3" size={20} />
                            <h4 className="text-xs font-black uppercase dark:text-white mb-2">AI Personalization</h4>
                            <p className="text-[10px] text-secondary leading-relaxed">ByLian uses neural clusters to match your driving style with our elite fleet.</p>
                        </div>
                    </aside>

                    {/* Car Grid */}
                    <div className="lg:col-span-3">
                        {isLoading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {[1, 2, 3, 4].map(i => (
                                    <CarCardSkeleton key={i} />
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {filteredCars?.map((car) => (
                                    <motion.div 
                                        key={car._id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        onMouseEnter={() => applyAura(car.name)}
                                        className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all group relative"
                                    >
                                        <div className="h-48 bg-gray-100 dark:bg-gray-800 relative">
                                            <div className="absolute inset-0 flex items-center justify-center text-gray-300 dark:text-gray-700">
                                                <CarIcon size={64} />
                                            </div>
                                            <div className="absolute top-4 right-4 bg-white/50 dark:bg-gray-900/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                                                <span className="text-[8px] font-black uppercase text-primary tracking-widest">Available</span>
                                            </div>
                                        </div>
                                        <div className="p-6">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <span className="text-xs font-bold text-primary uppercase tracking-wider">{car.type}</span>
                                                    <h3 className="text-xl font-bold mt-1 dark:text-white italic tracking-tighter">{car.name}</h3>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-lg font-black text-gray-900 dark:text-white">{formatPrice(car.pricePerDay)}</span>
                                                    <p className="text-[10px] text-secondary font-bold uppercase">/ day</p>
                                                </div>
                                            </div>
                                            <div className="mt-6 flex items-center justify-between text-secondary dark:text-gray-400 text-xs font-bold">
                                                <div className="flex items-center">
                                                    <Users size={14} className="mr-1 text-primary" /> {car.specs.seats} Seats
                                                </div>
                                                <div className="flex items-center">
                                                    <Fuel size={14} className="mr-1 text-primary" /> {car.specs.fuelType}
                                                </div>
                                                <div>
                                                    <span className="bg-primary/10 text-primary px-2 py-1 rounded text-[8px] uppercase font-black">
                                                        {car.transmission}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="mt-6 flex gap-2">
                                                <button 
                                                    onClick={() => window.location.href='/booking/' + car._id}
                                                    className="w-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-4 rounded-xl font-black uppercase text-[10px] tracking-[0.2em] hover:bg-primary hover:text-white transition-all shadow-lg haptic-glow"
                                                >
                                                    Book
                                                </button>
                                                <button 
                                                    onClick={() => setArCar(car)}
                                                    className="w-16 bg-blue-50 dark:bg-gray-800 text-primary border border-blue-100 dark:border-gray-700 py-4 rounded-xl flex items-center justify-center hover:bg-primary hover:text-white transition-all shadow-sm group"
                                                    title="View in AR"
                                                >
                                                    <Smartphone size={18} className="group-hover:animate-bounce" />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                        {filteredCars?.length === 0 && !isLoading && (
                            <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
                                <Search size={48} className="mx-auto text-gray-300 mb-4" />
                                <p className="text-secondary font-bold uppercase tracking-widest text-xs">No matching fleet found via Neural Scan.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* AR Modal Simulation */}
            <AnimatePresence>
                {arCar && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[99999] bg-black/90 backdrop-blur-3xl flex items-center justify-center p-4"
                    >
                        <img src="https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=800&q=80" alt="camera feed" className="absolute inset-0 w-full h-full object-cover opacity-20 grayscale" />
                        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-64 bg-primary/20 blur-[100px]" />
                        
                        <div className="relative z-10 w-full max-w-lg bg-white/5 backdrop-blur-md rounded-[3rem] p-8 border border-white/10 text-center shadow-[0_0_50px_rgba(37,99,235,0.1)]">
                            <button onClick={() => setArCar(null)} className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full">
                                <X size={20} />
                            </button>
                            
                            <div className="w-24 h-24 mx-auto mb-8 bg-primary/10 rounded-[2.5rem] flex items-center justify-center relative shadow-lg shadow-primary/20">
                                <div className="absolute inset-0 border border-primary/30 rounded-[2.5rem] animate-[spin_6s_linear_infinite]" />
                                <div className="absolute inset-2 border border-dashed border-primary/50 rounded-[2rem] animate-[spin_4s_linear_infinite_reverse]" />
                                <Scan size={32} className="text-primary animate-pulse" />
                            </div>
                            
                            <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase mb-2">WebXR Initialization</h3>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-relaxed mb-8">
                                Scanning environment for <span className="text-primary font-black">{arCar.name}</span> placement...
                            </p>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-black/40 p-5 rounded-3xl border border-white/5 flex flex-col items-center">
                                    <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-3">
                                        <Sparkles size={18} className="text-blue-400" />
                                    </div>
                                    <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest mb-1">Raycasting</span>
                                    <span className="text-xs font-bold text-white">Active</span>
                                </div>
                                <div className="bg-black/40 p-5 rounded-3xl border border-white/5 flex flex-col items-center">
                                    <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-3">
                                        <Smartphone size={18} className="text-emerald-400" />
                                    </div>
                                    <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest mb-1">Gyroscope</span>
                                    <span className="text-xs font-bold text-white">Online</span>
                                </div>
                            </div>

                            <button className="w-full mt-10 bg-white text-gray-900 py-5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-[0_20px_40px_rgba(255,255,255,0.1)] relative overflow-hidden group">
                                <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
                                Drop Vehicle Target
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Cars;
