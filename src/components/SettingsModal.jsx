import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from './Modal';
import ConfirmModal from './ConfirmModal';

function SettingsModal({ settings, platforms, onClose, onSave, onRestartSetup }) {
    const [formData, setFormData] = useState(settings || {});
    const [activeTab, setActiveTab] = useState('system');
    const [detecting, setDetecting] = useState(false);

    // System settings states
    const [autoStart, setAutoStart] = useState(false);
    const [minimizeToTray, setMinimizeToTray] = useState(false);
    const [resetting, setResetting] = useState(false);
    const [showResetConfirm, setShowResetConfirm] = useState(false);

    useEffect(() => {
        loadSystemSettings();
    }, []);

    const loadSystemSettings = async () => {
        try {
            if (window.electronAPI?.getFullSettings) {
                const fullSettings = await window.electronAPI.getFullSettings();
                setAutoStart(fullSettings.autoStart || false);
                setMinimizeToTray(fullSettings.minimizeToTray || false);
            }
        } catch (e) {
            console.error('System settings load error:', e);
        }
    };

    const platformTabs = platforms;

    const updateSetting = (platformType, key, value) => {
        setFormData(prev => ({
            ...prev,
            [platformType]: {
                ...prev[platformType],
                [key]: value
            }
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    const detectPaths = async () => {
        setDetecting(true);
        try {
            const paths = await window.electronAPI.detectPaths();
            setFormData(prev => {
                const newData = { ...prev };
                Object.keys(paths).forEach(key => {
                    if (paths[key] && paths[key] !== 'Bulunamadı') {
                        newData[key] = { ...newData[key], path: paths[key] };
                    }
                });
                return newData;
            });
        } catch (error) {
            console.error('Yol algılama hatası:', error);
        } finally {
            setDetecting(false);
        }
    };

    const handleAutoStartToggle = async () => {
        const newValue = !autoStart;
        setAutoStart(newValue);
        await window.electronAPI.toggleAutoStart(newValue);
    };

    const handleMinimizeToTrayToggle = async () => {
        const newValue = !minimizeToTray;
        setMinimizeToTray(newValue);
        await window.electronAPI.toggleMinimizeToTray(newValue);
    };

    const handleResetDatabase = async () => {
        setResetting(true);
        setShowResetConfirm(false);
        try {
            await window.electronAPI.resetDatabase();
            window.location.reload();
        } catch (e) {
            console.error('Reset error:', e);
        } finally {
            setResetting(false);
        }
    };

    const activePlatform = platforms.find(p => p.id === activeTab);
    const isSystemTab = activeTab === 'system';

    // Custom Toggle Component
    const Toggle = ({ enabled, onToggle }) => (
        <button
            type="button"
            onClick={onToggle}
            className={`relative w-14 h-7 rounded-full transition-colors duration-200 ${enabled ? 'bg-green-500' : 'bg-dark-500'}`}
        >
            <div
                className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-200 ${enabled ? 'left-8' : 'left-1'}`}
            />
        </button>
    );

    return (
        <>
            <Modal title="Ayarlar" onClose={onClose} size="large">
                <form onSubmit={handleSubmit} className="flex flex-col h-[600px]">

                    {/* Auto Detect Button */}
                    <div className="mb-4 flex-shrink-0">
                        <motion.button
                            type="button"
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={detectPaths}
                            disabled={detecting}
                            className="w-full py-3 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium flex items-center justify-center gap-2 hover:shadow-lg transition-all"
                        >
                            {detecting ? 'Aranıyor...' : '🔍 Yolları Otomatik Bul'}
                        </motion.button>
                    </div>

                    <div className="flex flex-1 overflow-hidden gap-4">
                        {/* Sidebar Tabs */}
                        <div className="w-48 flex-shrink-0 overflow-y-auto border-r border-dark-600 pr-3 space-y-1">
                            {/* System Settings Tab */}
                            <button
                                type="button"
                                onClick={() => setActiveTab('system')}
                                className={`w-full px-3 py-3 rounded-lg flex items-center gap-3 transition-all text-left ${isSystemTab
                                    ? 'bg-accent-primary text-white'
                                    : 'text-gray-400 hover:text-white hover:bg-dark-600'
                                    }`}
                            >
                                <div className="w-7 h-7 rounded flex items-center justify-center bg-white/10 text-lg">
                                    ⚙️
                                </div>
                                <span className="text-sm font-medium">Sistem</span>
                            </button>

                            <div className="border-b border-dark-600 my-2"></div>

                            {platformTabs.map((platform) => (
                                <button
                                    key={platform.id}
                                    type="button"
                                    onClick={() => setActiveTab(platform.id)}
                                    className={`w-full px-3 py-2.5 rounded-lg flex items-center gap-3 transition-all text-left ${activeTab === platform.id
                                        ? 'bg-accent-primary text-white'
                                        : 'text-gray-400 hover:text-white hover:bg-dark-600'
                                        }`}
                                >
                                    <div className="w-7 h-7 rounded flex items-center justify-center overflow-hidden bg-white/10">
                                        {platform.icon?.startsWith('http') ? (
                                            <img src={platform.icon} alt={platform.name} className="w-5 h-5 object-contain" />
                                        ) : platform.icon?.startsWith('assets/') ? (
                                            <img src={platform.icon} alt={platform.name} className="w-5 h-5 object-contain" />
                                        ) : (
                                            <span className="text-sm">{platform.name[0]}</span>
                                        )}
                                    </div>
                                    <span className="text-sm font-medium truncate">{platform.name}</span>
                                </button>
                            ))}
                        </div>

                        {/* Content Area */}
                        <div className="flex-1 overflow-y-auto px-2">
                            {/* System Settings */}
                            {isSystemTab && (
                                <div className="space-y-5">
                                    <h3 className="text-lg font-medium text-white mb-4">Sistem Ayarları</h3>

                                    {/* Auto Start Toggle */}
                                    <div className="flex items-center justify-between p-4 bg-dark-600/50 rounded-xl">
                                        <div className="flex-1 pr-4">
                                            <p className="text-sm font-medium text-white">Windows ile Başlat</p>
                                            <p className="text-xs text-gray-400 mt-0.5">Bilgisayar açıldığında uygulamayı otomatik başlat</p>
                                        </div>
                                        <Toggle enabled={autoStart} onToggle={handleAutoStartToggle} />
                                    </div>

                                    {/* Minimize to Tray Toggle */}
                                    <div className="flex items-center justify-between p-4 bg-dark-600/50 rounded-xl">
                                        <div className="flex-1 pr-4">
                                            <p className="text-sm font-medium text-white">Tepsiye Küçült</p>
                                            <p className="text-xs text-gray-400 mt-0.5">Kapatma (X) butonuna basınca tepsiye küçült</p>
                                        </div>
                                        <Toggle enabled={minimizeToTray} onToggle={handleMinimizeToTrayToggle} />
                                    </div>

                                    {/* Restart Setup */}
                                    <div className="mt-6 pt-4 border-t border-dark-500">
                                        <h4 className="text-sm font-medium text-blue-400 mb-3">Platform Kurulumu</h4>
                                        <motion.button
                                            type="button"
                                            whileHover={{ scale: 1.01 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => {
                                                onRestartSetup?.();
                                                onClose();
                                            }}
                                            className="w-full py-3 rounded-lg bg-blue-500/20 border border-blue-500/50 text-blue-400 hover:bg-blue-500/30 transition-colors"
                                        >
                                            🔄 Kurulumu Yeniden Başlat
                                        </motion.button>
                                        <p className="text-xs text-gray-500 mt-2">Platform seçim ekranını tekrar açar (hesaplar silinmez)</p>
                                    </div>

                                    {/* Reset Database */}
                                    <div className="mt-6 pt-4 border-t border-dark-500">
                                        <h4 className="text-sm font-medium text-red-400 mb-3">Tehlikeli Bölge</h4>
                                        <motion.button
                                            type="button"
                                            whileHover={{ scale: 1.01 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => setShowResetConfirm(true)}
                                            disabled={resetting}
                                            className="w-full py-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 hover:bg-red-500/30 transition-colors"
                                        >
                                            {resetting ? 'Sıfırlanıyor...' : '🗑️ Veritabanını Sıfırla'}
                                        </motion.button>
                                        <p className="text-xs text-gray-500 mt-2">Tüm hesaplar ve ayarlar silinecek!</p>
                                    </div>
                                </div>
                            )}

                            {/* Platform Settings */}
                            {activePlatform && !isSystemTab && (
                                <div className="space-y-5">
                                    {/* Platform Header */}
                                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-dark-700 to-dark-600 rounded-xl border border-dark-500">
                                        <div
                                            className="w-14 h-14 rounded-xl flex items-center justify-center overflow-hidden"
                                            style={{ backgroundColor: activePlatform.color + '30' }}
                                        >
                                            {activePlatform.icon?.startsWith('assets/') || activePlatform.icon?.startsWith('http') ? (
                                                <img
                                                    src={activePlatform.icon}
                                                    alt={activePlatform.name}
                                                    className="w-10 h-10 object-contain"
                                                />
                                            ) : (
                                                <span className="text-2xl font-bold text-white">{activePlatform.name[0]}</span>
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">{activePlatform.name}</h3>
                                            <p className="text-sm text-gray-400">{activePlatform.accounts?.length || 0} hesap kayıtlı</p>
                                        </div>
                                    </div>

                                    {/* Path Input */}
                                    <div className="p-4 bg-dark-700/50 rounded-xl border border-dark-600">
                                        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                                            <svg className="w-4 h-4 text-accent-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                                            </svg>
                                            Yürütülebilir Dosya Yolu (.exe)
                                        </label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <input
                                                    type="text"
                                                    value={formData[activePlatform.type]?.path || ''}
                                                    onChange={(e) => updateSetting(activePlatform.type, 'path', e.target.value)}
                                                    placeholder="C:\Program Files\...\launcher.exe"
                                                    className="w-full px-4 py-3 bg-dark-800 border border-dark-500 rounded-lg text-white text-sm font-mono placeholder-gray-500 focus:border-accent-primary focus:ring-1 focus:ring-accent-primary outline-none transition-all pr-10"
                                                />
                                                {formData[activePlatform.type]?.path && (
                                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                        <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                                                            <svg className="w-3 h-3 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={async () => {
                                                    const filePath = await window.electronAPI.selectFile();
                                                    if (filePath) {
                                                        updateSetting(activePlatform.type, 'path', filePath);
                                                    }
                                                }}
                                                className="px-4 py-3 bg-accent-primary hover:bg-accent-primary/80 text-white rounded-lg transition-colors flex items-center gap-2 flex-shrink-0"
                                                title="Dosya Seç"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
                                                </svg>
                                                Gözat
                                            </button>
                                        </div>
                                        {formData[activePlatform.type]?.path ? (
                                            <p className="text-xs text-green-400 mt-2 flex items-center gap-1">
                                                ✓ Yol ayarlandı
                                            </p>
                                        ) : (
                                            <p className="text-xs text-gray-500 mt-2">
                                                "Gözat" ile dosya seçin veya "Yolları Otomatik Bul" ile tespit edin
                                            </p>
                                        )}
                                    </div>

                                    {/* Platform Info Card */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-4 bg-dark-700/30 rounded-xl border border-dark-600 text-center">
                                            <p className="text-2xl font-bold text-white">{activePlatform.accounts?.length || 0}</p>
                                            <p className="text-xs text-gray-400 mt-1">Kayıtlı Hesap</p>
                                        </div>
                                        <div className="p-4 bg-dark-700/30 rounded-xl border border-dark-600 text-center">
                                            <p className="text-sm font-mono text-accent-primary">{activePlatform.type}</p>
                                            <p className="text-xs text-gray-400 mt-1">Platform ID</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex gap-3 pt-4 border-t border-dark-600 mt-4 flex-shrink-0">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 transition-colors"
                        >
                            İptal
                        </button>
                        <motion.button
                            type="submit"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="flex-1 btn-primary"
                        >
                            Tümünü Kaydet
                        </motion.button>
                    </div>
                </form>
            </Modal>

            {/* Reset Confirm Modal */}
            <AnimatePresence>
                {showResetConfirm && (
                    <ConfirmModal
                        title="Veritabanını Sıfırla"
                        message="TÜM VERİLER SİLİNECEK!\n\nBu işlem geri alınamaz. Tüm hesaplar ve ayarlar kalıcı olarak silinecek.\n\nDevam etmek istiyor musunuz?"
                        confirmText="Evet, Sıfırla"
                        cancelText="İptal"
                        type="warning"
                        onConfirm={handleResetDatabase}
                        onCancel={() => setShowResetConfirm(false)}
                    />
                )}
            </AnimatePresence>
        </>
    );
}

export default SettingsModal;
