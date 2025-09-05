import React, { useState } from 'react';
import { Briefcase, DollarSign, MessageSquare, X, Video } from 'lucide-react';
import { ModalType } from '../types';
import MeetingSidebar from './MeetingSidebar';
import QueryForm from './QueryForm';

interface FloatingSidebarProps {
  openModal?: (type: ModalType) => void;
}

export const FloatingSidebar: React.FC<FloatingSidebarProps> = ({ openModal }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [showMeetings, setShowMeetings] = useState(false);
    const [showFounderQuery, setShowFounderQuery] = useState(false);
    const [showInvestorQuery, setShowInvestorQuery] = useState(false);

    const handleFounderSupport = () => {
        if (openModal) {
            openModal('founder');
        } else {
            setShowFounderQuery(true);
        }
        setIsOpen(false);
    };

    const handleInvestorSupport = () => {
        if (openModal) {
            openModal('investor');
        } else {
            setShowInvestorQuery(true);
        }
        setIsOpen(false);
    };

    const handleMeetingSchedule = () => {
        setShowMeetings(true);
        setIsOpen(false);
    };

    const Tooltip = ({ text, children }: { text: string; children: React.ReactNode }) => (
        <div className="relative group flex items-center">
            {children}
            <div className="absolute left-14 w-max bg-gray-800 text-white text-xs rounded-md py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-50">
                {text}
            </div>
        </div>
    );

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed top-1/2 -translate-y-1/2 left-0 z-50 p-3 bg-gradient-to-r from-indigo-600 to-blue-500 text-white rounded-r-lg shadow-lg transform transition-transform duration-300 hover:scale-105 ${isOpen ? 'translate-x-16' : 'translate-x-0'}`}
                aria-label="Toggle message sidebar"
            >
                {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
            </button>

            <div
                className={`fixed top-1/2 -translate-y-1/2 left-0 z-40 h-auto bg-gray-900/90 backdrop-blur-md p-3 rounded-r-xl shadow-2xl transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className="flex flex-col items-center space-y-4">
                     <Tooltip text="Founder Support">
                        <button 
                            onClick={handleFounderSupport} 
                            className="p-3 bg-gray-700/50 rounded-full text-indigo-300 hover:bg-indigo-500 hover:text-white transition-all duration-300 hover:scale-110"
                        >
                           <Briefcase size={22} />
                        </button>
                    </Tooltip>
                    <Tooltip text="Investor Support">
                        <button 
                            onClick={handleInvestorSupport} 
                            className="p-3 bg-gray-700/50 rounded-full text-green-300 hover:bg-green-500 hover:text-white transition-all duration-300 hover:scale-110"
                        >
                           <DollarSign size={22} />
                        </button>
                    </Tooltip>
                    <Tooltip text="Schedule Meeting">
                        <button 
                            onClick={handleMeetingSchedule} 
                            className="p-3 bg-gray-700/50 rounded-full text-blue-300 hover:bg-blue-500 hover:text-white transition-all duration-300 hover:scale-110"
                        >
                           <Video size={22} />
                        </button>
                    </Tooltip>
                </div>
            </div>
            
            {/* Meeting Sidebar */}
            <MeetingSidebar isOpen={showMeetings} onClose={() => setShowMeetings(false)} />
            
            {/* Founder Query Form */}
            {showFounderQuery && (
                <QueryForm
                    productId={undefined}
                    productName="Founder Support Request"
                    productDomain="Founder Support"
                    onSubmit={() => Promise.resolve()}
                    onCancel={() => setShowFounderQuery(false)}
                />
            )}
            
            {/* Investor Query Form */}
            {showInvestorQuery && (
                <QueryForm
                    productId={undefined}
                    productName="Investor Support Request"
                    productDomain="Investor Support"
                    onSubmit={() => Promise.resolve()}
                    onCancel={() => setShowInvestorQuery(false)}
                />
            )}
        </>
    );
};