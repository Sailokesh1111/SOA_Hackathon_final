import React from 'react';

const Avatar = ({
  name = 'User',
  src,
  size = 'md',
  className = '',
  status,
}) => {
  const getInitials = (str) => {
    if (!str) return 'U';
    return str
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  };

  return (
    <div className={`relative inline-flex items-center justify-center flex-shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizes[size] || sizes.md} rounded-full object-cover border border-slate-200`}
        />
      ) : (
        <div
          className={`${
            sizes[size] || sizes.md
          } rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center border border-blue-200`}
        >
          {getInitials(name)}
        </div>
      )}
      {status && (
        <span
          className={`absolute bottom-0 right-0 block w-2.5 h-2.5 rounded-full ring-2 ring-white ${
            status === 'online'
              ? 'bg-green-500'
              : status === 'busy'
              ? 'bg-amber-500'
              : 'bg-slate-400'
          }`}
        />
      )}
    </div>
  );
};

export default Avatar;
