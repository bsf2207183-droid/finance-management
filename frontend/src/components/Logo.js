import React from 'react';

const Logo = ({ containerClass = '', iconClass = 'w-8 h-8', textClass = 'text-xl font-bold text-gray-900', hideText = false }) => {
  return (
    <div className={`flex items-center ${containerClass}`}>
      <div className="p-2 bg-gradient-to-br from-green-500 to-blue-600 rounded-lg shadow-md flex items-center justify-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${iconClass} text-white`}
        >
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <path d="M6 9h12" />
          <polyline points="7 15 10 12 13 14 17 10" />
        </svg>
      </div>
      {!hideText && (
        <span className={`ml-3 ${textClass}`}>Finance Management</span>
      )}
    </div>
  );
};

export default Logo;
