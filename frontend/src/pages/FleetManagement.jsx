import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { Settings, AlertTriangle, CheckCircle, Clock, Plus, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { TableSkeleton } from '../components/Skeleton';
import toast from 'react-hot-toast';

const FleetManagement = () => {
    const { data: logs, isLoading } = useQuery({
        queryKey: ['maintenance-logs'],
        queryFn: async () => {
            const res = await api.get('/fleet/maintenance');
            return res.data.data;
        }
    });

    const getStatusStyle = (status) => {
        switch (status) {
            case 'completed': return 'bg-success/10 text-success border-success/20';
            case 'pending': return 'bg-warning/10 text-warning border-warning/20';
            default: return 'bg-gray-100 text-gray-600 border-gray-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed': return <CheckCircle size={14} className="mr-1" />;
            case 'pending': return <Clock size={14} className="mr-1" />;
            default: return null;
        }
    };

    return (
        <div className="p-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Fleet & Maintenance</h1>
                        <p className="text-secondary dark:text-gray-400 mt-1">Pantau kesehatan armada dan jadwal servis rutin.</p>
                    </div>
                    <div className="flex gap-3">
                        <button className="flex items-center bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 px-4 py-2 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 transition-all">
                            <Filter size={18} className="mr-2" /> Filter
                        </button>
                        <button className="flex items-center bg-primary text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-blue-200 dark:shadow-blue-900/20 hover:bg-blue-600 transition-all">
                            <Plus size={18} className="mr-2" /> Tambah Log
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
                        <div className="flex justify-between items-start">
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-2xl text-primary">
                                <Settings size={24} />
                            </div>
                            <span className="text-[10px] font-black uppercase text-secondary tracking-widest">Health Index</span>
                        </div>
                        <h3 className="text-2xl font-black mt-4 dark:text-white">94%</h3>
                        <p className="text-xs text-secondary mt-1 text-success flex items-center">
                            <CheckCircle size={10} className="mr-1" /> Armada Sehat
                        </p>
                    </div>
                    <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
                        <div className="flex justify-between items-start">
                            <div className="p-3 bg-warning/10 rounded-2xl text-warning">
                                <AlertTriangle size={24} />
                            </div>
                            <span className="text-[10px] font-black uppercase text-secondary tracking-widest">Pending Servis</span>
                        </div>
                        <h3 className="text-2xl font-black mt-4 dark:text-white">3 Mobil</h3>
                        <p className="text-xs text-secondary mt-1">Jadwal minggu ini</p>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-xl overflow-hidden">
                    <div className="p-6 border-b border-gray-50 dark:border-gray-800 flex justify-between items-center">
                        <h2 className="font-bold text-lg dark:text-white">Riwayat Pemeliharaan</h2>
                    </div>
                    <div className="overflow-x-auto">
                        {isLoading ? (
                            <div className="p-8">
                                <TableSkeleton rows={5} />
                            </div>
                        ) : (
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 dark:bg-gray-800/50 text-[10px] font-black uppercase text-secondary tracking-widest">
                                    <tr>
                                        <th className="px-6 py-4">Armada</th>
                                        <th className="px-6 py-4">Jenis Servis</th>
                                        <th className="px-6 py-4">Biaya</th>
                                        <th className="px-6 py-4">Tanggal</th>
                                        <th className="px-6 py-4">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                    {logs?.map((log) => (
                                        <motion.tr 
                                            key={log._id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-all"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-gray-900 dark:text-white">{log.carId?.name || 'Mobil Terhapus'}</div>
                                                <div className="text-xs text-secondary">{log.carId?.licensePlate}</div>
                                            </td>
                                            <td className="px-6 py-4 text-sm dark:text-gray-300">{log.type}</td>
                                            <td className="px-6 py-4 text-sm font-bold dark:text-gray-300">Rp {log.cost.toLocaleString()}</td>
                                            <td className="px-6 py-4 text-sm text-secondary">{new Date(log.date).toLocaleDateString('id-ID')}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border flex items-center w-fit ${getStatusStyle(log.status)}`}>
                                                    {getStatusIcon(log.status)}
                                                    {log.status === 'completed' ? 'Selesai' : 'Proses'}
                                                </span>
                                            </td>
                                        </motion.tr>
                                    ))}
                                    {logs?.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-10 text-center text-secondary italic">Tidak ada riwayat pemeliharaan.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FleetManagement;
