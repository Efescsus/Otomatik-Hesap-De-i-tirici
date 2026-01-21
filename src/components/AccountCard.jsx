import { useState } from 'react';
import { motion } from 'framer-motion';
import Toast from './Toast';

function AccountCard({ account, index, platformColor, platformType, platformId, onEdit, onDelete, onLogin }) {
    const [isLoading, setIsLoading] = useState(false);
    const [toast, setToast] = useState(null);

    const handleLogin = async () => {
        setIsLoading(true);
        try {
            await onLogin();
        } finally {
            setTimeout(() => setIsLoading(false), 2000);
        }
    };

    const handleSaveSession = async () => {
        try {
            setToast({ message: 'Oturum dosyaları yedekleniyor...', type: 'info' });
            // GenericFileSwapStrategy expects platformId (e.g. riot-default) and accountId
            const result = await window.electronAPI.saveAccountSession(platformId, account.id);

            if (result && result.success) {
                setToast({ message: 'Oturum başarıyla kaydedildi! ✅', type: 'success' });
            } else {
                setToast({ message: 'Hata: ' + (result?.error || 'Bilinmeyen hata'), type: 'error' });
            }
        } catch (error) {
            console.error(error);
            setToast({ message: 'Yedekleme hatası: ' + error.message, type: 'error' });
        }
    };

    const handleCreateShortcut = async () => {
        try {
            // İkon yolu veya uygulama yolu main process'te hallediliyor
            // DEBUG: Alert ile kontrol et
            // alert(`Kısayol oluşturuluyor: ${platformType} - ${account.displayName}`);

            await window.electronAPI.createShortcut({
                platformType,
                account,
                path: '' // Path main process'te bulunacak
            });
            // Başarılı bildirimi
            setToast({ message: 'Kısayol masaüstüne oluşturuldu!', type: 'success' });
        } catch (error) {
            console.error(error);
            setToast({ message: 'Kısayol oluşturulurken hata oluştu.', type: 'error' });
        }
    };

    // Avatar oluştur
    const getAvatar = () => {
        if (account.avatar) {
            return (
                <img
                    src={account.avatar}
                    alt={account.displayName}
                    className="w-full h-full object-cover"
                />
            );
        }
        // Text avatar
        const initials = account.displayName
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);

        return (
            <div
                className="w-full h-full flex items-center justify-center text-2xl font-bold text-white"
                style={{ backgroundColor: platformColor }}
            >
                {initials}
            </div>
        );
    };

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass rounded-xl overflow-hidden card-hover group"
            >
                {/* Card Content */}
                <div className="p-4">
                    {/* Avatar and Info */}
                    <div className="flex items-center gap-4 mb-4">
                        {/* Avatar */}
                        <div className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-dark-500 group-hover:ring-accent-primary transition-all">
                            {getAvatar()}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0 pr-8">
                            <h3 className="font-semibold text-white text-base truncate" title={account.displayName}>{account.displayName}</h3>
                            <p className="text-sm text-gray-400 truncate">{account.username}</p>
                        </div>

                        {/* Actions - Absolute Top Right */}
                        <div className="absolute top-2 right-2 flex gap-1 bg-dark-800/90 rounded-lg p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg backdrop-blur-sm z-10">
                            <button
                                onClick={onEdit}
                                className="p-1.5 rounded-md hover:bg-dark-500 transition-colors"
                                title="Düzenle"
                            >
                                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                            </button>
                            <button
                                onClick={handleSaveSession}
                                className="p-1.5 rounded-md hover:bg-dark-500 transition-colors"
                                title="Oturumu Kaydet"
                            >
                                <svg className="w-3.5 h-3.5 text-gray-400 hover:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                                </svg>
                            </button>
                            <button
                                onClick={handleCreateShortcut}
                                className="p-1.5 rounded-md hover:bg-dark-500 transition-colors"
                                title="Kısayol Oluştur"
                            >
                                <svg className="w-3.5 h-3.5 text-gray-400 hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                </svg>
                            </button>
                            <button
                                onClick={onDelete}
                                className="p-1.5 rounded-md hover:bg-red-500/20 transition-colors"
                                title="Sil"
                            >
                                <svg className="w-3.5 h-3.5 text-gray-400 hover:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Login Button */}
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleLogin}
                        disabled={isLoading}
                        className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${isLoading
                            ? 'bg-dark-500 text-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-accent-primary to-accent-secondary text-white glow-hover'
                            }`}
                    >
                        {isLoading ? (
                            <>
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                    className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full"
                                />
                                Giriş Yapılıyor...
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                </svg>
                                GİRİŞ YAP
                            </>
                        )}
                    </motion.button>
                </div>
            </motion.div>
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </>
    );
}

export default AccountCard;
