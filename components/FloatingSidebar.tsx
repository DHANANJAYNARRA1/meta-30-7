import React, { useState } from 'react';
import { Briefcase, DollarSign, MessageSquare, X } from 'lucide-react';
import { ModalType } from '../types';

interface FloatingSidebarProps {
  openModal: (type: ModalType) => void;
}

export const FloatingSidebar: React.FC<FloatingSidebarProps> = ({ openModal }) => {
    const [isOpen, setIsOpen] = useState(false);

    const Tooltip = ({ text, children }: { text: string; children: React.ReactNode }) => (
        <div className="relative group flex items-center">
            {children}
            <div className="absolute left-14 w-max bg-gray-800 text-white text-xs rounded-md py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                {text}
            </div>
        </div>
    );

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed top-1/2 -translate-y-1/2 left-0 z-50 p-3 bg-gradient-to-r from-indigo-600 to-blue-500 text-white rounded-r-lg shadow-lg transform transition-transform duration-300 ${isOpen ? 'translate-x-16' : 'translate-x-0'}`}
                aria-label="Toggle message sidebar"
            >
                {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
            </button>

            <div
                className={`fixed top-1/2 -translate-y-1/2 left-0 z-40 h-auto bg-gray-900/80 backdrop-blur-md p-3 rounded-r-xl shadow-2xl transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className="flex flex-col items-center space-y-4">
                     <Tooltip text="Founder Support">
                        <button onClick={() => openModal('founder')} className="p-3 bg-gray-700/50 rounded-full text-indigo-300 hover:bg-indigo-500 hover:text-white transition-all duration-300">
                           <Briefcase size={22} />
                        </button>
                    </Tooltip>
                    <Tooltip text="Investor Support">
                        <button onClick={() => openModal('investor')} className="p-3 bg-gray-700/50 rounded-full text-green-300 hover:bg-green-500 hover:text-white transition-all duration-300">
                           <DollarSign size={22} />
                        </button>
                    </Tooltip>
                </div>
            </div>
        </>
    );
};