import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import Modal from './Modal';

/**
 * CaptureModal - Handles the "Launch -> Login -> Capture" workflow
 * 
 * States:
 * 1. INITIAL: User enters display name and avatar
 * 2. LAUNCHING: App is killing processes and launching the client
 * 3. WAITING: Client is open, waiting for user to log in
 * 4. CAPTURING: User clicked "Confirm", capturing the config files
 * 5. DONE: Success or Error
 */
function CaptureModal({ platformId, platformType, platformName, onClose, onSuccess }) {
    const [step, setStep] = useState('initial'); // initial, launching, waiting, capturing, done
    const [displayName, setDisplayName] = useState('');
    const [avatar, setAvatar] = useState('');
    const [error, setError] = useState(null);
    const [result, setResult] = useState(null);
    const fileInputRef = useRef(null);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setAvatar(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleStartCapture = async () => {
        if (!displayName.trim()) {
            setError('Lütfen bir hesap adı girin.');
            return;
        }

        setError(null);
        setStep('launching');

        try {
            // Add timeout to prevent infinite loading
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('İşlem zaman aşımına uğradı. Lütfen platform yolunu kontrol edin.')), 15000)
            );

            const res = await Promise.race([
                window.electronAPI.startCapture(platformType),
                timeoutPromise
            ]);

            console.log('startCapture result:', res);

            if (res.success) {
                setStep('waiting');
            } else {
                setError(res.error || 'Başlatma hatası');
                setStep('initial');
            }
        } catch (err) {
            console.error('startCapture error:', err);
            setError('Hata: ' + err.message);
            setStep('initial');
        }
    };

    const handleConfirmCapture = async () => {
        setStep('capturing');
        setError(null);

        try {
            const res = await window.electronAPI.confirmCapture(platformId, displayName, avatar);
            if (res.success) {
                setResult(res);
                setStep('done');
                // Notify parent to refresh
                if (onSuccess) {
                    setTimeout(() => onSuccess(res.account), 1500);
                }
            } else {
                setError(res.error || 'Yakalama hatası');
                setStep('waiting');
            }
        } catch (err) {
            setError('Hata: ' + err.message);
            setStep('waiting');
        }
    };

    return (
        <Modal title={`${platformName} - Hesap Yakala`} onClose={onClose}>
            <div className="space-y-5">
                {/* Error Display */}
                {error && (
                    <div className="bg-red-500/20 border border-red-500/50 text-red-300 p-3 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                {/* Step 1: Initial - Enter Name */}
                {step === 'initial' && (
                    <>
                        {/* Avatar Upload */}
                        <div className="flex justify-center">
                            <div className="relative group">
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-20 h-20 rounded-full overflow-hidden cursor-pointer ring-4 ring-dark-500 group-hover:ring-accent-primary transition-all"
                                >
                                    {avatar ? (
                                        <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-dark-600 flex items-center justify-center">
                                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                            </div>
                        </div>

                        {/* Display Name Input */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Hesap Adı
                            </label>
                            <input
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleStartCapture()}
                                placeholder="Örn: Main Hesap, Smurf, Alt"
                                className="input-dark"
                                autoFocus
                            />
                        </div>

                        {/* Info Box */}
                        <div className="bg-blue-500/10 border border-blue-500/30 p-4 rounded-lg">
                            <h4 className="text-sm font-medium text-blue-300 mb-2">Nasıl Çalışır?</h4>
                            <ol className="text-xs text-gray-400 space-y-1 list-decimal list-inside">
                                <li>Başlat'a tıklayın - {platformName} açılacak</li>
                                <li>Hesabınıza normal şekilde giriş yapın</li>
                                <li>Buraya dönüp "Onayla" butonuna tıklayın</li>
                            </ol>
                        </div>

                        {/* Submit Button */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 py-3 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 transition-colors"
                            >
                                İptal
                            </button>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleStartCapture}
                                className="flex-1 btn-primary"
                            >
                                🚀 Başlat
                            </motion.button>
                        </div>
                    </>
                )}

                {/* Step 2: Launching */}
                {step === 'launching' && (
                    <div className="text-center py-8">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            className="w-12 h-12 border-4 border-accent-primary border-t-transparent rounded-full mx-auto mb-4"
                        />
                        <h3 className="text-lg font-semibold text-white mb-2">Hazırlanıyor...</h3>
                        <p className="text-sm text-gray-400">
                            {platformName} başlatılıyor. Lütfen bekleyin.
                        </p>
                    </div>
                )}

                {/* Step 3: Waiting for User Login */}
                {step === 'waiting' && (
                    <div
                        className="text-center py-6"
                        onKeyDown={(e) => e.key === 'Enter' && handleConfirmCapture()}
                        tabIndex={0}
                    >
                        <div className="text-5xl mb-4">🎮</div>
                        <h3 className="text-lg font-semibold text-white mb-2">
                            {platformName} Açıldı!
                        </h3>
                        <p className="text-sm text-gray-400 mb-6">
                            Lütfen <strong>{platformName}</strong> uygulamasında hesabınıza giriş yapın.
                            <br />
                            Giriş yaptıktan sonra buraya dönün ve onaylayın.
                        </p>

                        <div className="bg-yellow-500/10 border border-yellow-500/30 p-3 rounded-lg mb-4">
                            <p className="text-xs text-yellow-300">
                                ⚠️ Giriş yapmadan "Onayla" butonuna basmayın! (Enter ile de onaylayabilirsiniz)
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 py-3 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 transition-colors"
                            >
                                İptal
                            </button>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleConfirmCapture}
                                className="flex-1 btn-primary bg-green-600 hover:bg-green-500"
                                autoFocus
                            >
                                ✅ Giriş Yaptım, Onayla
                            </motion.button>
                        </div>
                    </div>
                )}

                {/* Step 4: Capturing */}
                {step === 'capturing' && (
                    <div className="text-center py-8">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-4"
                        />
                        <h3 className="text-lg font-semibold text-white mb-2">Yakalanıyor...</h3>
                        <p className="text-sm text-gray-400">
                            Hesap bilgileri kopyalanıyor. Lütfen bekleyin.
                        </p>
                    </div>
                )}

                {/* Step 5: Done */}
                {step === 'done' && result && (
                    <div className="text-center py-6">
                        <div className="text-5xl mb-4">🎉</div>
                        <h3 className="text-lg font-semibold text-green-400 mb-2">
                            Hesap Başarıyla Eklendi!
                        </h3>
                        <p className="text-sm text-gray-400 mb-4">
                            <strong>"{displayName}"</strong> hesabı kaydedildi.
                        </p>
                        <div className="text-xs text-gray-500">
                            {result.capturedFiles} dosya, {result.capturedKeys} registry kaydedildi.
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
}

export default CaptureModal;
