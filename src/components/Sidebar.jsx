import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function Sidebar({
    platforms,
    selectedPlatform,
    onSelectPlatform,
    onManagePlatforms,
    onEditPlatform,
    onDeletePlatform,
}) {
    const [contextMenu, setContextMenu] = useState(null);

    // Filter to show only enabled platforms
    const enabledPlatforms = platforms.filter(p => p.enabled !== false);

    const handleContextMenu = (e, platform) => {
        e.preventDefault();
        setContextMenu({
            x: e.clientX,
            y: e.clientY,
            platform,
        });
    };

    const closeContextMenu = () => setContextMenu(null);

    return (
        <>
            <aside className="w-64 bg-dark-800 border-r border-dark-600 flex flex-col">
                {/* Header */}
                <div className="p-4 border-b border-dark-600">
                    <h2 className="text-lg font-semibold text-gray-200">Platformlar</h2>
                </div>

                {/* Platform List */}
                <nav className="flex-1 overflow-y-auto p-2">
                    <AnimatePresence>
                        {enabledPlatforms.map((platform, index) => (
                            <motion.div
                                key={platform.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ delay: index * 0.05 }}
                                onClick={() => onSelectPlatform(platform)}
                                onContextMenu={(e) => handleContextMenu(e, platform)}
                                className={`w-full flex items-center gap-3 p-3 rounded-lg mb-1 transition-all duration-200 group cursor-pointer ${selectedPlatform?.id === platform.id
                                    ? 'bg-accent-primary/20 border border-accent-primary/30'
                                    : 'hover:bg-dark-600 border border-transparent'
                                    }`}
                            >
                                {/* Platform Icon */}
                                <div
                                    className="w-10 h-10 rounded-lg flex items-center justify-center text-xl overflow-hidden"
                                    style={{ backgroundColor: platform.color + '40' }}
                                >
                                    {platform.icon?.startsWith('/') || platform.icon?.startsWith('assets/') || platform.icon?.startsWith('http') ? (
                                        <img
                                            src={platform.icon}
                                            alt={platform.name}
                                            className="w-8 h-8 object-contain"
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                                e.target.nextSibling && (e.target.nextSibling.style.display = 'block');
                                            }}
                                        />
                                    ) : null}
                                    <span
                                        className="text-lg font-bold"
                                        style={{ display: platform.icon ? 'none' : 'block' }}
                                    >
                                        {platform.name[0]}
                                    </span>
                                </div>

                                {/* Platform Info */}
                                <div className="flex-1 text-left">
                                    <div className="font-medium text-white">{platform.name}</div>
                                    <div className="text-xs text-gray-400">
                                        {platform.accounts?.length || 0} hesap
                                    </div>
                                </div>

                                {/* Edit Button (on hover) */}
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: selectedPlatform?.id === platform.id ? 1 : 0 }}
                                    className="group-hover:opacity-100"
                                >
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEditPlatform(platform);
                                        }}
                                        className="p-1 rounded hover:bg-dark-500"
                                    >
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                    </button>
                                </motion.div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {enabledPlatforms.length === 0 && (
                        <div className="text-center text-gray-500 py-8">
                            <p className="text-sm">Aktif platform yok</p>
                            <p className="text-xs mt-1">Aşağıdaki butona tıklayarak platform ekleyin</p>
                        </div>
                    )}
                </nav>

                {/* Manage Platforms Button */}
                <div className="p-4 border-t border-dark-600">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onManagePlatforms}
                        className="w-full py-3 rounded-lg border-2 border-dashed border-dark-500 text-gray-400 hover:border-accent-primary hover:text-accent-primary transition-all duration-200 flex items-center justify-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                        </svg>
                        Platform Yönet
                    </motion.button>
                </div>
            </aside>

            {/* Context Menu */}
            <AnimatePresence>
                {contextMenu && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={closeContextMenu} />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="fixed z-50 bg-dark-700 rounded-lg shadow-xl border border-dark-500 py-1 min-w-[150px]"
                            style={{ left: contextMenu.x, top: contextMenu.y }}
                        >
                            <button
                                onClick={() => {
                                    onEditPlatform(contextMenu.platform);
                                    closeContextMenu();
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-dark-600 flex items-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                Düzenle
                            </button>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}

export default Sidebar;
