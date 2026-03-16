import { motion } from 'framer-motion';

const Skeleton = ({ className, width, height, rounded = 'rounded-xl' }) => {
    return (
        <div 
            className={`relative overflow-hidden bg-gray-200 dark:bg-gray-800 ${rounded} ${className}`}
            style={{ width: width || '100%', height: height || '20px' }}
        >
            <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{
                    repeat: Infinity,
                    duration: 1.5,
                    ease: 'linear',
                }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent"
            />
        </div>
    );
};

export const CarCardSkeleton = () => (
    <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 space-y-4">
        <Skeleton height="200px" rounded="rounded-2xl" />
        <Skeleton width="60%" height="24px" />
        <Skeleton width="40%" height="16px" />
        <div className="flex justify-between pt-4">
            <Skeleton width="30%" height="20px" />
            <Skeleton width="30%" height="32px" rounded="rounded-lg" />
        </div>
    </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
    <div className="space-y-4">
        {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex space-x-4">
                <Skeleton width="40%" height="20px" />
                <Skeleton width="30%" height="20px" />
                <Skeleton width="20%" height="20px" />
            </div>
        ))}
    </div>
);

export default Skeleton;
