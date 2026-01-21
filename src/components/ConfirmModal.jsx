import { motion } from 'framer-motion';

function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, confirmText = "Evet, Sil", cancelText = "İptal", isDanger = false }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onCancel}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-dark-800 rounded-2xl border border-dark-600 shadow-2xl w-full max-w-md relative z-10 overflow-hidden"
            >
                {/* Header */}
                <div className="p-6 pb-0">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        {isDanger && (
                            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        )}
                        {title}
                    </h3>
                </div>

                {/* Content */}
                <div className="p-6">
                    <p className="text-gray-300">
                        {message}
                    </p>
                </div>

                {/* Footer */}
                <div className="p-6 pt-0 flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-dark-600 transition-colors"
                    >
                        {cancelText}
                    </button>
                    <button
                        onClick={onConfirm}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors shadow-lg ${isDanger
                                ? 'bg-red-500 hover:bg-red-600 text-white'
                                : 'bg-accent-primary hover:bg-accent-secondary text-white'
                            }`}
                    >
                        {confirmText}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}

export default ConfirmModal;
