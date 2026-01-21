import { motion } from 'framer-motion';
import AccountCard from './AccountCard';

function AccountGrid({ platform, onAddAccount, onEditAccount, onDeleteAccount, onLogin }) {
    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <header className="flex items-center justify-between p-6 border-b border-dark-600">
                <div className="flex items-center gap-4">
                    <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl overflow-hidden"
                        style={{ backgroundColor: platform.icon?.startsWith('/') ? '#ffffff' : platform.color + '40' }}
                    >
                        {platform.icon?.startsWith('/') || platform.icon?.startsWith('assets/') || platform.icon?.startsWith('http') ? (
                            <img src={platform.icon} alt={platform.name} className="w-10 h-10 object-contain" />
                        ) : (
                            platform.icon
                        )}
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white">{platform.name}</h1>
                        <p className="text-gray-400">{platform.accounts?.length || 0} hesap kayıtlı</p>
                    </div>
                </div>

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onAddAccount}
                    className="btn-primary flex items-center gap-2"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Hesap Ekle
                </motion.button>
            </header>

            {/* Grid */}
            <div className="flex-1 overflow-y-auto p-6">
                {platform.accounts?.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {platform.accounts.map((account, index) => (
                            <AccountCard
                                key={account.id}
                                account={account}
                                index={index}
                                platformType={platform.type}
                                platformId={platform.id}
                                platformColor={platform.color}
                                onEdit={() => onEditAccount(account)}
                                onDelete={() => onDeleteAccount(account.id)}
                                onLogin={() => onLogin(account.id)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center">
                        <div className="text-center">
                            <div className="text-6xl mb-4 opacity-50">📭</div>
                            <h3 className="text-xl font-semibold text-gray-400 mb-2">
                                Henüz hesap yok
                            </h3>
                            <p className="text-gray-500 mb-4">
                                Bu platforma hesap ekleyerek başlayın
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={onAddAccount}
                                className="btn-primary"
                            >
                                İlk Hesabı Ekle
                            </motion.button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AccountGrid;
