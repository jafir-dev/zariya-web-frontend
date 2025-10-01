import React from 'react';

interface AvatarProps {
  src?: string;
  alt?: string;
  className?: string;
  children?: React.ReactNode;
}

interface AvatarFallbackProps {
  children: React.ReactNode;
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({ src, alt, className = '', children }) => {
  return (
    <div className={`relative inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-300 overflow-hidden ${className}`}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Hide image and show fallback on error
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            const fallback = target.parentElement?.querySelector('.avatar-fallback');
            if (fallback) {
              (fallback as HTMLElement).style.display = 'flex';
            }
          }}
        />
      ) : null}
      <div className="avatar-fallback absolute inset-0 flex items-center justify-center bg-gray-300 text-gray-700 font-semibold text-sm">
        {children}
      </div>
    </div>
  );
};

const AvatarFallback: React.FC<AvatarFallbackProps> = ({ children, className = '' }) => {
  return (
    <div className={`flex items-center justify-center w-full h-full bg-gray-300 text-gray-700 font-semibold text-sm ${className}`}>
      {children}
    </div>
  );
};

Avatar.Fallback = AvatarFallback;

export default Avatar;