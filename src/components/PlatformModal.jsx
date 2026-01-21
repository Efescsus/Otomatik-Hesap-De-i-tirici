import { useState } from 'react';
import { motion } from 'framer-motion';
import Modal from './Modal';

// Platform tipleri ve varsayılan logoları
const platformTypes = [
    { id: 'steam', name: 'Steam', icon: 'https://cdn.simpleicons.org/steam/fff', color: '#1b2838' },
    { id: 'epic', name: 'Epic Games', icon: 'https://cdn.simpleicons.org/epicgames/fff', color: '#2a2a2a' },
    { id: 'riot', name: 'Riot Games', icon: 'https://cdn.simpleicons.org/riotgames/d13639', color: '#d13639' },
    { id: 'battlenet', name: 'Battle.net', icon: 'https://cdn.simpleicons.org/battledotnet/00AEFF', color: '#00AEFF' },
    { id: 'origin', name: 'Origin', icon: 'https://cdn.simpleicons.org/origin/f56c2d', color: '#f56c2d' },
    { id: 'ubisoft', name: 'Ubisoft', icon: 'https://cdn.simpleicons.org/ubisoft/fff', color: '#0070ff' },
    { id: 'discord', name: 'Discord', icon: 'https://cdn.simpleicons.org/discord/5865F2', color: '#5865F2' },
    { id: 'custom', name: 'Özel', icon: '🎲', color: '#6366f1' },
];

// Tüm platform logoları - SimpleIcons CDN
const logoOptions = [
    { url: 'https://cdn.simpleicons.org/steam/fff', name: 'Steam', bg: '#1b2838' },
    { url: 'https://cdn.simpleicons.org/epicgames/fff', name: 'Epic', bg: '#2a2a2a' },
    { url: 'https://cdn.simpleicons.org/riotgames/d13639', name: 'Riot', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/battledotnet/00AEFF', name: 'Battle.net', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/origin/f56c2d', name: 'Origin', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/ea/fff', name: 'EA', bg: '#0d0d0d' },
    { url: 'https://cdn.simpleicons.org/ubisoft/fff', name: 'Ubisoft', bg: '#0070ff' },
    { url: 'https://cdn.simpleicons.org/discord/5865F2', name: 'Discord', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/gog/a555f7', name: 'GOG', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/rockstargames/fcaf17', name: 'Rockstar', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/playstation/003791', name: 'PlayStation', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/xbox/107c10', name: 'Xbox', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/nintendo/e60012', name: 'Nintendo', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/humblebundle/cc2929', name: 'Humble', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/itch.io/fa5c5c', name: 'Itch.io', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/amazonluna/9146ff', name: 'Luna', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/geforce/76b900', name: 'GeForce', bg: '#1a1a2e' },
    { url: 'https://cdn.simpleicons.org/twitch/9146ff', name: 'Twitch', bg: '#1a1a2e' },
];

// Emoji ikonları - genişletilmiş
const emojiOptions = [
    '🎮', '🕹️', '🎯', '⚔️', '🎲', '🏆', '⭐', '🔥', '💎', '🚀',
    '🎪', '👾', '🤖', '💀', '🐉', '🦅', '🔮', '⚡', '🌟', '🎭'
];

// Hazır renk paletleri
const colorPresets = [
    '#1b2838', // Steam blue-dark
    '#d13639', // Riot red
    '#00AEFF', // Battle.net blue
    '#f56c2d', // Origin orange
    '#5865F2', // Discord purple
    '#0070ff', // Ubisoft blue
    '#107c10', // Xbox green
    '#003791', // PlayStation blue
    '#76b900', // GeForce green
    '#9146ff', // Twitch purple
    '#e60012', // Nintendo red
    '#6366f1', // Default accent
];

function PlatformModal({ platform, onClose, onSave }) {
    const [formData, setFormData] = useState({
        name: platform?.name || '',
        type: platform?.type || 'steam',
        icon: platform?.icon || 'https://cdn.simpleicons.org/steam/fff',
        color: platform?.color || '#6366f1',
    });

    const [iconTab, setIconTab] = useState('logos');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name.trim()) return;
        onSave(formData);
    };

    const handleTypeSelect = (type) => {
        setFormData({
            ...formData,
            type: type.id,
            icon: type.icon,
            color: type.color,
            name: formData.name || type.name,
        });
    };

    const renderIcon = (icon, size = 'w-8 h-8') => {
        if (icon?.startsWith('/') || icon?.startsWith('http')) {
            return <img src={icon} alt="logo" className={`${size} object-contain`} />;
        }
        return icon;
    };

    return (
        <Modal title={platform ? 'Platform Düzenle' : 'Yeni Platform'} onClose={onClose} size="large">
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Platform Type Selection - only for new platforms */}
                {!platform && (
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-3">
                            Platform Tipi
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                            {platformTypes.map((type) => (
                                <motion.button
                                    key={type.id}
                                    type="button"
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    onClick={() => handleTypeSelect(type)}
                                    className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${formData.type === type.id
                                        ? 'border-accent-primary bg-accent-primary/10'
                                        : 'border-dark-500 hover:border-dark-400 bg-dark-700/50'
                                        }`}
                                >
                                    <span className="text-2xl flex items-center justify-center w-10 h-10 rounded-lg" style={{ backgroundColor: type.color + '30' }}>
                                        {renderIcon(type.icon, 'w-6 h-6')}
                                    </span>
                                    <span className="text-xs text-white font-medium">{type.name}</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Platform Name */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Platform Adı
                    </label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
                        placeholder="Platform adını girin"
                        className="w-full px-4 py-3 bg-dark-700 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:border-accent-primary focus:ring-1 focus:ring-accent-primary outline-none transition-all"
                        required
                        autoFocus
                    />
                </div>

                {/* Icon Selector */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-3">
                        İkon / Logo
                    </label>

                    {/* Tab Buttons */}
                    <div className="flex gap-2 mb-4">
                        <button
                            type="button"
                            onClick={() => setIconTab('logos')}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${iconTab === 'logos'
                                ? 'bg-accent-primary text-white shadow-lg shadow-accent-primary/30'
                                : 'bg-dark-600 text-gray-400 hover:text-white hover:bg-dark-500'
                                }`}
                        >
                            🖼️ Platform Logoları
                        </button>
                        <button
                            type="button"
                            onClick={() => setIconTab('emojis')}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${iconTab === 'emojis'
                                ? 'bg-accent-primary text-white shadow-lg shadow-accent-primary/30'
                                : 'bg-dark-600 text-gray-400 hover:text-white hover:bg-dark-500'
                                }`}
                        >
                            😀 Emojiler
                        </button>
                    </div>

                    {/* Logo Options */}
                    {iconTab === 'logos' && (
                        <div className="grid grid-cols-6 gap-3 max-h-48 overflow-y-auto p-2 bg-dark-800/50 rounded-xl border border-dark-600">
                            {logoOptions.map((logo, idx) => (
                                <motion.button
                                    key={idx}
                                    type="button"
                                    whileHover={{ scale: 1.1, y: -2 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setFormData({ ...formData, icon: logo.url })}
                                    title={logo.name}
                                    className={`w-full aspect-square rounded-xl flex items-center justify-center transition-all p-2 ${formData.icon === logo.url
                                        ? 'ring-2 ring-accent-primary bg-accent-primary/20 shadow-lg'
                                        : 'bg-dark-700 hover:bg-dark-600'
                                        }`}
                                    style={{ backgroundColor: formData.icon === logo.url ? undefined : logo.bg }}
                                >
                                    <img src={logo.url} alt={logo.name} className="w-8 h-8 object-contain" />
                                </motion.button>
                            ))}
                        </div>
                    )}

                    {/* Emoji Options */}
                    {iconTab === 'emojis' && (
                        <div className="grid grid-cols-10 gap-2 p-3 bg-dark-800/50 rounded-xl border border-dark-600">
                            {emojiOptions.map((emoji) => (
                                <motion.button
                                    key={emoji}
                                    type="button"
                                    whileHover={{ scale: 1.2, y: -2 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setFormData({ ...formData, icon: emoji })}
                                    className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all ${formData.icon === emoji
                                        ? 'bg-accent-primary ring-2 ring-accent-primary shadow-lg'
                                        : 'bg-dark-700 hover:bg-dark-600'
                                        }`}
                                >
                                    {emoji}
                                </motion.button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Color Picker */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-3">
                        Tema Rengi
                    </label>
                    <div className="flex items-center gap-4">
                        {/* Color input */}
                        <div className="relative">
                            <input
                                type="color"
                                value={formData.color}
                                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                className="w-14 h-14 rounded-xl cursor-pointer border-2 border-dark-500"
                            />
                        </div>

                        {/* Color presets */}
                        <div className="flex-1 grid grid-cols-6 gap-2">
                            {colorPresets.map((color) => (
                                <motion.button
                                    key={color}
                                    type="button"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setFormData({ ...formData, color })}
                                    className={`w-8 h-8 rounded-lg transition-all ${formData.color === color
                                        ? 'ring-2 ring-white ring-offset-2 ring-offset-dark-800'
                                        : ''
                                        }`}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Preview */}
                    <div className="mt-4 p-4 rounded-xl border border-dark-600" style={{ backgroundColor: formData.color + '20' }}>
                        <div className="flex items-center gap-4">
                            <div
                                className="w-14 h-14 rounded-xl flex items-center justify-center overflow-hidden"
                                style={{ backgroundColor: formData.color + '40' }}
                            >
                                {formData.icon?.startsWith('http') || formData.icon?.startsWith('/') ? (
                                    <img
                                        src={formData.icon}
                                        alt="icon"
                                        className="w-8 h-8 object-contain"
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                    />
                                ) : (
                                    <span className="text-2xl">{formData.icon}</span>
                                )}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-white font-semibold truncate">{formData.name || 'Platform Adı'}</p>
                                <p className="text-sm text-gray-400">Önizleme</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-3 pt-4 border-t border-dark-600">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-3 rounded-xl bg-dark-600 text-gray-300 hover:bg-dark-500 transition-colors font-medium"
                    >
                        İptal
                    </button>
                    <motion.button
                        type="submit"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex-1 py-3 rounded-xl bg-gradient-to-r from-accent-primary to-purple-600 text-white font-semibold shadow-lg"
                    >
                        {platform ? '✓ Güncelle' : '+ Oluştur'}
                    </motion.button>
                </div>
            </form>
        </Modal>
    );
}

export default PlatformModal;
