import { motion } from 'framer-motion';

function Modal({ title, children, onClose, size = 'default' }) {
    // Size variants
    const sizeClasses = {
        default: 'max-w-md',
        large: 'max-w-2xl',
        xlarge: 'max-w-4xl'
    };

    return (
        <>
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />

            {/* Modal */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed inset-0 flex items-center justify-center z-50 p-4"
            >
                <div className={`bg-dark-800 rounded-2xl shadow-2xl border border-dark-600 ${sizeClasses[size] || sizeClasses.default} w-full max-h-[90vh] overflow-hidden`}>
                    {/* Header */}
                    <div className="flex items-center justify-between p-5 border-b border-dark-600">
                        <h2 className="text-xl font-semibold text-white">{title}</h2>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg hover:bg-dark-600 transition-colors"
                        >
                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-5 overflow-y-auto max-h-[calc(90vh-80px)]">
                        {children}
                    </div>
                </div>
            </motion.div>
        </>
    );
}

export default Modal;

