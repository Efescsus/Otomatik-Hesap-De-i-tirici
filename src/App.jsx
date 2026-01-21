import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar';
import AccountGrid from './components/AccountGrid';
import TitleBar from './components/TitleBar';
import PlatformModal from './components/PlatformModal';
import AccountModal from './components/AccountModal';
import SettingsModal from './components/SettingsModal';
import CaptureModal from './components/CaptureModal';
import PlatformManagerModal from './components/PlatformManagerModal';
import OnboardingWizard from './components/OnboardingWizard';
import Toast from './components/Toast';
import ConfirmModal from './components/ConfirmModal';

function App() {
    const [platforms, setPlatforms] = useState([]);
    const [selectedPlatform, setSelectedPlatform] = useState(null);
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(true);

    // Modal states
    const [platformModal, setPlatformModal] = useState({ open: false, platform: null });
    const [accountModal, setAccountModal] = useState({ open: false, account: null });
    const [captureModal, setCaptureModal] = useState(false);
    const [settingsModal, setSettingsModal] = useState(false);
    const [platformManagerModal, setPlatformManagerModal] = useState(false);

    // Confirmation Modal State
    const [confirmModal, setConfirmModal] = useState({
        open: false,
        title: '',
        message: '',
        onConfirm: () => { },
        isDanger: false
    });

    // Toast state
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    // Onboarding state
    const [showOnboarding, setShowOnboarding] = useState(false);

    // Load data on mount
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [platformsData, settingsData] = await Promise.all([
                window.electronAPI.getPlatforms(),
                window.electronAPI.getSettings(),
            ]);
            setPlatforms(platformsData);
            setSettings(settingsData);

            // Check if first-time setup needed
            const setupCompleted = settingsData._setupCompleted;
            if (!setupCompleted) {
                setShowOnboarding(true);
                setLoading(false);
                return; // Don't continue loading, wait for onboarding
            }

            // Select first enabled platform
            const firstEnabledPlatform = platformsData.find(p => p.enabled !== false);
            if (firstEnabledPlatform && !selectedPlatform) {
                setSelectedPlatform(firstEnabledPlatform);
            }

            // AUTO-DETECT PATHS IF NOT ALREADY SET
            // Check if any platform has a path set (not just a flag)
            const platformTypes = platformsData.map(p => p.type);
            const hasAnyPathSet = platformTypes.some(type =>
                settingsData[type]?.path && settingsData[type].path.length > 5
            );

            if (!hasAnyPathSet) {
                console.log('[App] No paths found - auto-detecting platform paths...');
                try {
                    const detectedPaths = await window.electronAPI.detectPaths();

                    // Merge detected paths into settings
                    const newSettings = { ...settingsData };
                    let foundCount = 0;
                    Object.keys(detectedPaths).forEach(key => {
                        if (detectedPaths[key] && detectedPaths[key] !== 'Bulunamadı') {
                            newSettings[key] = { ...newSettings[key], path: detectedPaths[key] };
                            foundCount++;
                        }
                    });

                    // Save to backend
                    if (foundCount > 0) {
                        await window.electronAPI.updateSettings(newSettings);
                        setSettings(newSettings);
                        console.log(`[App] ${foundCount} platform paths auto-detected and saved!`);
                    }
                } catch (detectError) {
                    console.warn('[App] Auto-detect failed:', detectError);
                }
            } else {
                console.log('[App] Paths already configured, skipping auto-detect.');
            }
        } catch (error) {
            showToast('Veri yüklenemedi: ' + error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
    };

    // Platform handlers
    const handleAddPlatform = async (platformData) => {
        try {
            const newPlatform = await window.electronAPI.addPlatform(platformData);
            setPlatforms([...platforms, newPlatform]);
            setSelectedPlatform(newPlatform);
            showToast('Platform eklendi!');
        } catch (error) {
            showToast('Platform eklenemedi: ' + error.message, 'error');
        }
    };

    const handleUpdatePlatform = async (id, updates) => {
        try {
            const updated = await window.electronAPI.updatePlatform(id, updates);
            setPlatforms(platforms.map((p) => (p.id === id ? updated : p)));
            if (selectedPlatform?.id === id) {
                setSelectedPlatform(updated);
            }
            showToast('Platform güncellendi!');
        } catch (error) {
            showToast('Platform güncellenemedi: ' + error.message, 'error');
        }
    };

    const handleDeletePlatformInitial = (id) => {
        setConfirmModal({
            open: true,
            title: 'Platformu Sil',
            message: 'Bu platformu ve içindeki tüm hesapları silmek istediğinize emin misiniz?',
            isDanger: true,
            onConfirm: () => handleDeletePlatform(id)
        });
    };

    const handleDeletePlatform = async (id) => {
        setConfirmModal(prev => ({ ...prev, open: false })); // Close modal
        try {
            await window.electronAPI.deletePlatform(id);
            const filtered = platforms.filter((p) => p.id !== id);
            setPlatforms(filtered);
            if (selectedPlatform?.id === id) {
                setSelectedPlatform(filtered[0] || null);
            }
            showToast('Platform silindi!');
        } catch (error) {
            showToast('Platform silinemedi: ' + error.message, 'error');
        }
    };

    // Account handlers
    const handleAddAccount = async (accountData) => {
        if (!selectedPlatform) return;
        try {
            const newAccount = await window.electronAPI.addAccount(selectedPlatform.id, accountData);
            const updatedPlatform = {
                ...selectedPlatform,
                accounts: [...selectedPlatform.accounts, newAccount],
            };
            setPlatforms(platforms.map((p) => (p.id === selectedPlatform.id ? updatedPlatform : p)));
            setSelectedPlatform(updatedPlatform);
            showToast('Hesap eklendi!');
        } catch (error) {
            showToast('Hesap eklenemedi: ' + error.message, 'error');
        }
    };

    const handleUpdateAccount = async (accountId, updates) => {
        if (!selectedPlatform) return;
        try {
            const updated = await window.electronAPI.updateAccount(
                selectedPlatform.id,
                accountId,
                updates
            );
            const updatedPlatform = {
                ...selectedPlatform,
                accounts: selectedPlatform.accounts.map((a) => (a.id === accountId ? updated : a)),
            };
            setPlatforms(platforms.map((p) => (p.id === selectedPlatform.id ? updatedPlatform : p)));
            setSelectedPlatform(updatedPlatform);
            showToast('Hesap güncellendi!');
        } catch (error) {
            showToast('Hesap güncellenemedi: ' + error.message, 'error');
        }
    };

    const handleDeleteAccountInitial = (id) => {
        setConfirmModal({
            open: true,
            title: 'Hesabı Sil',
            message: 'Bu hesabı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.',
            isDanger: true,
            onConfirm: () => handleDeleteAccount(id)
        });
    };

    const handleDeleteAccount = async (accountId) => {
        if (!selectedPlatform) return;
        setConfirmModal(prev => ({ ...prev, open: false })); // Close modal
        try {
            await window.electronAPI.deleteAccount(selectedPlatform.id, accountId);
            const updatedPlatform = {
                ...selectedPlatform,
                accounts: selectedPlatform.accounts.filter((a) => a.id !== accountId),
            };
            setPlatforms(platforms.map((p) => (p.id === selectedPlatform.id ? updatedPlatform : p)));
            setSelectedPlatform(updatedPlatform);
            showToast('Hesap silindi!');
        } catch (error) {
            showToast('Hesap silinemedi: ' + error.message, 'error');
        }
    };

    const [switching, setSwitching] = useState(false);

    // ... (existing code)

    const handleLogin = async (accountId) => {
        if (!selectedPlatform) return;
        try {
            setSwitching(true);
            showToast('Hesaba geçiş yapılıyor...', 'info');
            const result = await window.electronAPI.loginAccount(selectedPlatform.id, accountId);

            if (result.success) {
                showToast(`Başarıyla geçiş yapıldı: ${selectedPlatform.name}`, 'success');
            } else {
                showToast('Geçiş başarısız: ' + result.error, 'error');
            }
        } catch (error) {
            showToast('Beklenmeyen hata: ' + error.message, 'error');
        } finally {
            setSwitching(false);
        }
    };

    // ... (existing handlers)

    // Settings handler - THIS WAS MISSING!
    const handleUpdateSettings = async (newSettings) => {
        try {
            await window.electronAPI.updateSettings(newSettings);
            setSettings(newSettings);
            showToast('Ayarlar kaydedildi!');
        } catch (error) {
            showToast('Ayarlar kaydedilemedi: ' + error.message, 'error');
        }
    };

    // Handle onboarding completion
    const handleOnboardingComplete = async (updatedPlatforms) => {
        try {
            // Save enabled status for each platform
            for (const platform of updatedPlatforms) {
                await window.electronAPI.updatePlatform(platform.id, { enabled: platform.enabled });
            }

            // Mark setup as completed
            await window.electronAPI.updateSettings({ ...settings, _setupCompleted: true });

            // Update local state
            setPlatforms(updatedPlatforms);
            setSettings(prev => ({ ...prev, _setupCompleted: true }));

            // Select first enabled platform
            const firstEnabled = updatedPlatforms.find(p => p.enabled);
            if (firstEnabled) {
                setSelectedPlatform(firstEnabled);
            }

            setShowOnboarding(false);
            showToast('Kurulum tamamlandı!');
        } catch (error) {
            showToast('Kurulum hatası: ' + error.message, 'error');
        }
    };

    // Show onboarding wizard
    if (showOnboarding) {
        return (
            <OnboardingWizard
                platforms={platforms}
                onComplete={handleOnboardingComplete}
            />
        );
    }

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-dark-900">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-12 h-12 border-4 border-accent-primary border-t-transparent rounded-full"
                />
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-dark-900 overflow-hidden relative">
            {/* Switching Overlay */}
            {switching && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-16 h-16 border-4 border-accent-primary border-t-transparent rounded-full mb-4"
                    />
                    <h2 className="text-xl font-semibold text-white">Hesap Değiştiriliyor...</h2>
                    <p className="text-gray-400 mt-2">Lütfen bekleyin, oyun dosyaları ayarlanıyor.</p>
                </div>
            )}

            {/* Title Bar */}
            <TitleBar onSettingsClick={() => setSettingsModal(true)} />

            {/* Main Content */}
            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar */}
                <Sidebar
                    platforms={platforms}
                    selectedPlatform={selectedPlatform}
                    onSelectPlatform={setSelectedPlatform}
                    onManagePlatforms={() => setPlatformManagerModal(true)}
                    onEditPlatform={(platform) => setPlatformModal({ open: true, platform })}
                    onDeletePlatform={handleDeletePlatformInitial}
                />

                {/* Account Grid */}
                <main className="flex-1 overflow-hidden">
                    {selectedPlatform ? (
                        <AccountGrid
                            platform={selectedPlatform}
                            onAddAccount={() => {
                                // For Steam, use the old modal. For others, use Capture workflow.
                                if (selectedPlatform?.type === 'steam') {
                                    setAccountModal({ open: true, account: null });
                                } else {
                                    setCaptureModal(true);
                                }
                            }}
                            onEditAccount={(account) => setAccountModal({ open: true, account })}
                            onDeleteAccount={handleDeleteAccountInitial}
                            onLogin={handleLogin}
                        />
                    ) : (
                        <div className="h-full flex items-center justify-center">
                            <div className="text-center">
                                <div className="text-6xl mb-4">🎮</div>
                                <h2 className="text-2xl font-semibold text-gray-400 mb-2">
                                    Platform Seçin
                                </h2>
                                <p className="text-gray-500">
                                    Veya yeni bir platform ekleyin
                                </p>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* Modals */}
            <AnimatePresence>
                {/* Confirm Modal */}
                {confirmModal.open && (
                    <ConfirmModal
                        isOpen={confirmModal.open}
                        title={confirmModal.title}
                        message={confirmModal.message}
                        isDanger={confirmModal.isDanger}
                        onConfirm={confirmModal.onConfirm}
                        onCancel={() => setConfirmModal(prev => ({ ...prev, open: false }))}
                    />
                )}

                {platformModal.open && (
                    <PlatformModal
                        platform={platformModal.platform}
                        onClose={() => setPlatformModal({ open: false, platform: null })}
                        onSave={(data) => {
                            if (platformModal.platform) {
                                handleUpdatePlatform(platformModal.platform.id, data);
                            } else {
                                handleAddPlatform(data);
                            }
                            setPlatformModal({ open: false, platform: null });
                        }}
                    />
                )}

                {accountModal.open && (
                    <AccountModal
                        account={accountModal.account}
                        platformType={selectedPlatform?.type}
                        onClose={() => setAccountModal({ open: false, account: null })}
                        onSave={(data) => {
                            if (accountModal.account) {
                                handleUpdateAccount(accountModal.account.id, data);
                            } else {
                                handleAddAccount(data);
                            }
                            setAccountModal({ open: false, account: null });
                        }}
                    />
                )}

                {settingsModal && (
                    <SettingsModal
                        settings={settings}
                        platforms={platforms}
                        onClose={() => setSettingsModal(false)}
                        onSave={(newSettings) => {
                            handleUpdateSettings(newSettings);
                            setSettingsModal(false);
                        }}
                        onRestartSetup={() => setShowOnboarding(true)}
                    />
                )}

                {/* Capture Modal for non-Steam platforms */}
                {captureModal && selectedPlatform && (
                    <CaptureModal
                        platformId={selectedPlatform.id}
                        platformType={selectedPlatform.type}
                        platformName={selectedPlatform.name}
                        onClose={() => setCaptureModal(false)}
                        onSuccess={async (newAccount) => {
                            // Refresh the platform list and update selected platform
                            const updatedPlatforms = await window.electronAPI.getPlatforms();
                            setPlatforms(updatedPlatforms);
                            // Find and update the selected platform with new accounts
                            const updatedSelected = updatedPlatforms.find(p => p.id === selectedPlatform.id);
                            if (updatedSelected) {
                                setSelectedPlatform(updatedSelected);
                            }
                            setCaptureModal(false);
                            showToast(`Hesap başarıyla yakalandı: ${newAccount.displayName}`);
                        }}
                    />
                )}

                {/* Platform Manager Modal */}
                {platformManagerModal && (
                    <PlatformManagerModal
                        platforms={platforms}
                        onClose={() => setPlatformManagerModal(false)}
                        onUpdate={async (updatedPlatforms) => {
                            // Update each platform's enabled status
                            for (const platform of updatedPlatforms) {
                                await window.electronAPI.updatePlatform(platform.id, { enabled: platform.enabled });
                            }
                            setPlatforms(updatedPlatforms);
                            showToast('Platform ayarları kaydedildi!');
                        }}
                    />
                )}
            </AnimatePresence>

            {/* Toast */}
            <Toast {...toast} onClose={() => setToast({ ...toast, show: false })} />
        </div>
    );
}

export default App;
