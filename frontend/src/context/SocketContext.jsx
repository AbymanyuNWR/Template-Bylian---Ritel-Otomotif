import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { Car, ShieldCheck, Calendar, CheckCircle, XCircle } from 'lucide-react';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const socketUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
        
        // Skip socket connection if URL is not valid
        if (!socketUrl || socketUrl.includes('undefined')) {
            console.log('Socket: Skipping connection - invalid URL');
            return;
        }

        try {
            const newSocket = io(socketUrl, {
                auth: { token },
                reconnection: true,
                reconnectionAttempts: 3,
                reconnectionDelay: 1000,
                timeout: 5000,
            });

            newSocket.on('connect', () => {
                console.log('Socket connected');
            });

            newSocket.on('connect_error', (error) => {
                console.log('Socket connection error:', error.message);
            });

            newSocket.on('disconnect', () => {
                console.log('Socket disconnected');
            });

            newSocket.on('new_booking', (data) => {
                toast.success(data.message, {
                    icon: <Car size={20} className="text-primary" />,
                    duration: 5000
                });
            });

            newSocket.on('new_verification', (data) => {
                toast.success(data.message, {
                    icon: <ShieldCheck size={20} className="text-primary" />,
                    duration: 5000
                });
            });

            newSocket.on('booking_updated', (data) => {
                toast.success(data.message, {
                    icon: <Calendar size={20} className="text-primary" />,
                    duration: 5000
                });
            });

            newSocket.on('verification_updated', (data) => {
                const icon = data.status === 'approved' ? 
                    <CheckCircle size={20} className="text-success" /> : 
                    <XCircle size={20} className="text-red-500" />;
                
                toast(data.message, {
                    icon,
                    duration: 5000
                });
            });

            setSocket(newSocket);

            return () => {
                newSocket.close();
            };
        } catch (error) {
            console.error('Socket initialization error:', error);
        }
    }, []);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
};
