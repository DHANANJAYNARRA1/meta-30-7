
import React, { useState } from 'react';
import { X, Send, User, DollarSign } from 'lucide-react';
import { ModalType } from '../types';

interface ContactModalProps {
  modalType: ModalType;
  closeModal: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ modalType, closeModal }) => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  const isFounder = modalType === 'founder';
  const title = isFounder ? 'Founder Support' : 'Investor Support';
  const description = isFounder
    ? 'Have questions about growing as a founder? We are here to help you navigate your journey.'
    : 'Interested in investment opportunities? Let us know your preferences and we\'ll connect you with the right startups.';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setStatus('sending');
      setError('');
      try {
          const res = await fetch('/api/messages/send', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...formData, type: modalType })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.message || 'Failed to send message.');
          setStatus('success');
          setTimeout(() => {
              closeModal();
          }, 2000);
      } catch (err: any) {
          setStatus('error');
          setError(err.message);
      }
  }

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={closeModal}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md m-4 relative transform transition-all duration-300 scale-100"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition-colors">
          <X size={24} />
        </button>
        <div className="text-center mb-6">
          <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full mb-4 ${isFounder ? 'bg-indigo-100 text-indigo-600' : 'bg-green-100 text-green-600'}`}>
            {isFounder ? <User size={24} /> : <DollarSign size={24} />}
          </div>
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <p className="text-gray-600 mt-2">{description}</p>
        </div>

        {status === 'success' ? (
             <div className="text-center p-8">
                <h3 className="text-2xl font-bold text-green-600">Thank You!</h3>
                <p className="text-gray-700 mt-2">Your message has been sent successfully.</p>
            </div>
        ) : (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name" className="text-sm font-medium text-gray-800">Name</label>
                <input type="text" id="name" value={formData.name} onChange={handleInputChange} required className="mt-1 w-full px-4 py-2 bg-gray-100 border-2 border-transparent rounded-lg focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition text-black" />
              </div>
               <div>
                <label htmlFor="email" className="text-sm font-medium text-gray-800">Email</label>
                <input type="email" id="email" value={formData.email} onChange={handleInputChange} required className="mt-1 w-full px-4 py-2 bg-gray-100 border-2 border-transparent rounded-lg focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition text-black" />
              </div>
               <div>
                <label htmlFor="message" className="text-sm font-medium text-gray-800">Message</label>
                <textarea id="message" rows={4} value={formData.message} onChange={handleInputChange} required className="mt-1 w-full px-4 py-2 bg-gray-100 border-2 border-transparent rounded-lg focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition text-black" placeholder={isFounder ? 'Tell us about your startup or ask any questions...' : 'Tell us about your investment interests...'}></textarea>
              </div>
              {status === 'error' && <p className="text-red-500 text-sm text-center">{error}</p>}
              <button type="submit" disabled={status === 'sending'} className="w-full flex items-center justify-center py-3 px-4 bg-black text-white font-semibold rounded-lg shadow-md hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-wait">
                <Send size={18} className="mr-2" />
                {status === 'sending' ? 'Sending...' : 'Send Message'}
              </button>
            </form>
        )}
      </div>
    </div>
  );
};
