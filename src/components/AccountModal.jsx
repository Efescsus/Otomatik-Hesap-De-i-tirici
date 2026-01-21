import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import Modal from './Modal';

function AccountModal({ account, platformType, onClose, onSave }) {
    console.log('[AccountModal] Render', { account, platformType });

    const [formData, setFormData] = useState({
        displayName: account?.displayName || '',
        username: account?.username || '',
        email: account?.email || '',
        password: account?.password || '',
        avatar: account?.avatar || '',
    });

    // Explicitly safe defaults
    const safePlatformType = platformType || 'unknown';

    const [showPassword, setShowPassword] = useState(false);
    const [steamAccounts, setSteamAccounts] = useState([]);
    const [loadingSteam, setLoadingSteam] = useState(false);
    const fileInputRef = useRef(null);

    // Steam condition
    const isSteam = safePlatformType === 'steam';

    // Steam için kaydedilmiş hesapları yükle
    useEffect(() => {
        if (isSteam && !account) {
            loadSteamAccounts();
        }
    }, [safePlatformType, account]);

    const loadSteamAccounts = async () => {
        setLoadingSteam(true);
        try {
            if (window.electronAPI?.getSteamSavedAccounts) {
                const accounts = await window.electronAPI.getSteamSavedAccounts();
                setSteamAccounts(accounts || []);
            }
        } catch (error) {
            console.error('Steam hesapları yüklenemedi:', error);
        } finally {
            setLoadingSteam(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('[AccountModal] Submitting', formData);

        if (!formData.displayName.trim()) return;

        // Platform tipine göre doğrulama
        if (isSteam && !formData.username.trim()) return;

        onSave(formData);
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, avatar: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSteamAccountSelect = (steamAccount) => {
        setFormData(prev => ({
            ...prev,
            username: steamAccount.username,
            displayName: steamAccount.displayName || steamAccount.username,
        }));
    };

    // Rendering Logic
    // For file swap platforms (Riot, Epic, etc.), we only need Display Name.
    const showUsernameInput = isSteam;
    const showPasswordInput = false;
    const showEmailInput = false;
    const showInfoBox = !showUsernameInput && !showPasswordInput;

    return (
        <Modal title={account ? 'Hesap Düzenle' : 'Yeni Hesap'} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Avatar Upload */}
                <div className="flex justify-center">
                    <div className="relative group">
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="w-24 h-24 rounded-full overflow-hidden cursor-pointer ring-4 ring-dark-500 group-hover:ring-accent-primary transition-all"
                        >
                            {formData.avatar ? (
                                <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-dark-600 flex items-center justify-center">
                                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                            )}
                        </div>
                        <div className="absolute bottom-0 right-0 bg-accent-primary w-8 h-8 rounded-full flex items-center justify-center cursor-pointer">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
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

                {/* Steam - Kaydedilmiş Hesap Seçimi */}
                {isSteam && !account && steamAccounts.length > 0 && (
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Steam'den Hesap Seç
                        </label>
                        <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
                            {steamAccounts.map((acc) => (
                                <motion.button
                                    key={acc.username}
                                    type="button"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => handleSteamAccountSelect(acc)}
                                    className={`p-3 rounded-lg border-2 transition-all flex items-center gap-3 ${formData.username === acc.username
                                        ? 'border-accent-primary bg-accent-primary/10'
                                        : 'border-dark-500 hover:border-dark-400'
                                        }`}
                                >
                                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                                        {acc.displayName?.charAt(0)?.toUpperCase() || acc.username?.charAt(0)?.toUpperCase()}
                                    </div>
                                    <div className="text-left flex-1">
                                        <div className="font-medium text-white">{acc.displayName}</div>
                                        <div className="text-xs text-gray-400">{acc.username}</div>
                                    </div>
                                    {acc.remembered && (
                                        <span className="text-xs text-green-400">✓ Hatırlanıyor</span>
                                    )}
                                </motion.button>
                            ))}
                        </div>
                    </div>
                )}

                {loadingSteam && isSteam && (
                    <div className="text-center text-gray-400 py-4">
                        <div className="w-6 h-6 border-2 border-gray-400 border-t-transparent rounded-full mx-auto mb-2 animate-spin" />
                        Steam hesapları yükleniyor...
                    </div>
                )}

                {/* Display Name */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Hesap Adı (Profil Adı)
                    </label>
                    <input
                        type="text"
                        value={formData.displayName}
                        onChange={(e) => setFormData(p => ({ ...p, displayName: e.target.value }))}
                        placeholder="Örn: Main Hesap, Smurf vb."
                        className="input-dark"
                        required
                    />
                </div>

                {/* Username - Only for Steam */}
                {showUsernameInput && (
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Kullanıcı Adı
                        </label>
                        <input
                            type="text"
                            value={formData.username}
                            onChange={(e) => setFormData(p => ({ ...p, username: e.target.value }))}
                            placeholder="Giriş için kullanıcı adı"
                            className="input-dark"
                            required
                        />
                    </div>
                )}

                {/* Info Box */}
                {showInfoBox && (
                    <div className="bg-dark-600/50 p-4 rounded-lg border border-dark-500">
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-green-500/10 rounded-lg shrink-0">
                                <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-white mb-1">Nasıl Çalışır?</h4>
                                <p className="text-xs text-gray-400 leading-relaxed">
                                    Bu platform için kullanıcı adı/şifre girmenize gerek yoktur.
                                    <br /><br />
                                    1. Hesabı ekleyin (isim verin).
                                    <br />
                                    2. Oyuna normal şekilde giriş yapın.
                                    <br />
                                    3. Kartın üzerindeki <strong>"Oturumu Kaydet"</strong> butonuna basın.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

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
                        type="submit"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex-1 btn-primary"
                    >
                        {account ? 'Güncelle' : 'Ekle'}
                    </motion.button>
                </div>
            </form>
        </Modal>
    );
}

export default AccountModal;
