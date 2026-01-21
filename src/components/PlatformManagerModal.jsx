import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from './Modal';

/**
 * Platform Manager Modal - Enable/Disable platforms
 */
function PlatformManagerModal({ platforms, onClose, onUpdate }) {
    const [localPlatforms, setLocalPlatforms] = useState(platforms);

    const togglePlatform = (platformId) => {
        setLocalPlatforms(prev => prev.map(p =>
            p.id === platformId ? { ...p, enabled: !p.enabled } : p
        ));
    };

    const handleSave = () => {
        onUpdate(localPlatforms);
        onClose();
    };

    const enabledCount = localPlatforms.filter(p => p.enabled).length;

    return (
        <Modal title="Platform Yönetimi" onClose={onClose} size="large">
            <div className="space-y-4">
                <p className="text-sm text-gray-400">
                    Görmek istediğiniz platformları açın/kapatın. Aktif: <span className="text-green-400 font-medium">{enabledCount}</span> / {localPlatforms.length}
                </p>

                {/* Platform Grid */}
                <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
                    {localPlatforms.map((platform) => (
                        <motion.button
                            key={platform.id}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => togglePlatform(platform.id)}
                            className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${platform.enabled
                                    ? 'bg-accent-primary/20 border-accent-primary/50'
                                    : 'bg-dark-700 border-dark-600 opacity-60'
                                }`}
                        >
                            {/* Icon */}
                            <div
                                className="w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden"
                                style={{ backgroundColor: platform.color + '40' }}
                            >
                                {platform.icon?.startsWith('assets/') || platform.icon?.startsWith('http') ? (
                                    <img
                                        src={platform.icon}
                                        alt={platform.name}
                                        className="w-7 h-7 object-contain"
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                    />
                                ) : (
                                    <span className="text-2xl">{platform.name[0]}</span>
                                )}
                            </div>

                            {/* Name + Status */}
                            <div className="flex-1 text-left">
                                <p className="font-medium text-white text-sm">{platform.name}</p>
                                <p className={`text-xs ${platform.enabled ? 'text-green-400' : 'text-gray-500'}`}>
                                    {platform.enabled ? '✓ Aktif' : 'Kapalı'}
                                </p>
                            </div>

                            {/* Toggle indicator */}
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center ${platform.enabled ? 'bg-green-500' : 'bg-dark-500'
                                }`}>
                                {platform.enabled && (
                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                            </div>
                        </motion.button>
                    ))}
                </div>

                {/* Footer */}
                <div className="flex gap-3 pt-4 border-t border-dark-600">
                    <button
                        onClick={onClose}
                        className="flex-1 py-3 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 transition-colors"
                    >
                        İptal
                    </button>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleSave}
                        className="flex-1 py-3 rounded-lg btn-primary"
                    >
                        Kaydet
                    </motion.button>
                </div>
            </div>
        </Modal>
    );
}

export default PlatformManagerModal;
