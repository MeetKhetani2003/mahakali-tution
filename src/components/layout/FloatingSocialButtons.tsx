import React from 'react';
import { FaWhatsapp, FaInstagram } from 'react-icons/fa';

export default function FloatingSocialButtons() {
  return (
    <div className="fixed bottom-6 right-6 flex flex-col gap-4 z-50">
      <a
        href="https://wa.me/918160536944" 
        target="_blank"
        rel="noopener noreferrer"
        className="bg-green-500 text-white p-3 rounded-full shadow-lg hover:bg-green-600 transition-colors hover:scale-110 duration-200"
        aria-label="Contact on WhatsApp"
      >
        <FaWhatsapp size={32} />
      </a>
      
      <a
        href="https://www.instagram.com/Mahakalicomputerclasses" 
        target="_blank"
        rel="noopener noreferrer"
        className="bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 text-white p-3 rounded-full shadow-lg hover:opacity-90 transition-opacity hover:scale-110 duration-200"
        aria-label="Follow on Instagram"
      >
        <FaInstagram size={32} />
      </a>
    </div>
  );
}
