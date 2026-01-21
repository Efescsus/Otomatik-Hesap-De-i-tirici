import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Onboarding Wizard - First-time setup experience
 */
function OnboardingWizard({ platforms, onComplete }) {
    const [step, setStep] = useState(0); // 0: welcome, 1: platform selection
    const [selectedPlatforms, setSelectedPlatforms] = useState(
        platforms.reduce((acc, p) => {
            // Default: Steam, Epic, Riot, Discord enabled
            acc[p.id] = ['steam', 'epic', 'riot', 'discord'].some(t => p.type === t);
            return acc;
        }, {})
    );

    const togglePlatform = (platformId) => {
        setSelectedPlatforms(prev => ({
            ...prev,
            [platformId]: !prev[platformId]
        }));
    };

    const handleComplete = () => {
        // Create updated platforms with enabled status
        const updatedPlatforms = platforms.map(p => ({
            ...p,
            enabled: selectedPlatforms[p.id] || false
        }));
        onComplete(updatedPlatforms);
    };

    const selectedCount = Object.values(selectedPlatforms).filter(Boolean).length;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-dark-900 flex items-center justify-center"
        >
            <div className="max-w-2xl w-full p-8">
                <AnimatePresence mode="wait">
                    {/* Step 0: Welcome */}
                    {step === 0 && (
                        <motion.div
                            key="welcome"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="text-center"
                        >
                            {/* Logo */}
                            <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-accent-primary to-purple-600 flex items-center justify-center">
                                <span className="text-5xl">🎮</span>
                            </div>

                            <h1 className="text-3xl font-bold text-white mb-4">
                                Hesap Değiştirici'ye Hoş Geldiniz!
                            </h1>

                            <p className="text-gray-400 text-lg mb-8 max-w-lg mx-auto">
                                Bu program çoklu oyun hesaplarınız için kolay ve hızlı geçiş yapmanızı sağlar.
                                Tek tıkla hesap değiştirin, kısayollar oluşturun.
                            </p>

                            <div className="flex flex-col gap-3 max-w-xs mx-auto">
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setStep(1)}
                                    className="py-4 px-8 rounded-xl bg-gradient-to-r from-accent-primary to-purple-600 text-white font-semibold text-lg shadow-lg"
                                >
                                    Başlayalım →
                                </motion.button>
                            </div>

                            <p className="text-gray-500 text-sm mt-6">
                                Kurulum sadece birkaç saniye sürecek
                            </p>
                        </motion.div>
                    )}

                    {/* Step 1: Platform Selection */}
                    {step === 1 && (
                        <motion.div
                            key="platforms"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <h2 className="text-2xl font-bold text-white mb-2 text-center">
                                Platformlarınızı Seçin
                            </h2>
                            <p className="text-gray-400 text-center mb-6">
                                Kullandığınız platformları seçin. Sonra istediğiniz zaman değiştirebilirsiniz.
                            </p>

                            {/* Platform Grid */}
                            <div className="grid grid-cols-3 gap-3 max-h-[400px] overflow-y-auto p-2">
                                {platforms.map((platform) => (
                                    <motion.button
                                        key={platform.id}
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => togglePlatform(platform.id)}
                                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${selectedPlatforms[platform.id]
                                                ? 'bg-accent-primary/20 border-accent-primary'
                                                : 'bg-dark-700 border-dark-600 opacity-60 hover:opacity-80'
                                            }`}
                                    >
                                        <div
                                            className="w-12 h-12 rounded-lg flex items-center justify-center overflow-hidden"
                                            style={{ backgroundColor: platform.color + '40' }}
                                        >
                                            {platform.icon?.startsWith('assets/') || platform.icon?.startsWith('http') ? (
                                                <img
                                                    src={platform.icon}
                                                    alt={platform.name}
                                                    className="w-8 h-8 object-contain"
                                                    onError={(e) => { e.target.style.display = 'none'; }}
                                                />
                                            ) : (
                                                <span className="text-2xl font-bold text-white">{platform.name[0]}</span>
                                            )}
                                        </div>
                                        <span className="text-sm font-medium text-white text-center leading-tight">
                                            {platform.name}
                                        </span>
                                        {selectedPlatforms[platform.id] && (
                                            <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                        )}
                                    </motion.button>
                                ))}
                            </div>

                            <p className="text-gray-500 text-sm text-center mt-4">
                                {selectedCount} platform seçildi
                            </p>

                            {/* Buttons */}
                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setStep(0)}
                                    className="flex-1 py-3 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 transition-colors"
                                >
                                    ← Geri
                                </button>
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleComplete}
                                    disabled={selectedCount === 0}
                                    className={`flex-1 py-3 rounded-lg font-semibold ${selectedCount > 0
                                            ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
                                            : 'bg-dark-600 text-gray-500 cursor-not-allowed'
                                        }`}
                                >
                                    Bitti ✓
                                </motion.button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}

export default OnboardingWizard;
