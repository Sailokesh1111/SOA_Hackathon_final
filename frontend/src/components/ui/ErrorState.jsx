import React from 'react';
import { AlertCircle, RefreshCw, ServerCrash } from 'lucide-react';
import Button from './Button';

const ErrorState = ({
  title = 'Something went wrong',
  message = 'An unexpected error occurred while loading this data.',
  onRetry,
  isBackendUnavailable = false,
  className = '',
}) => {
  const displayTitle = isBackendUnavailable
    ? 'Backend service unavailable'
    : title;

  const displayMessage = isBackendUnavailable
    ? 'Make sure the Spring Boot microservices and API Gateway are running on port 8080.'
    : message;

  return (
    <div
      className={`flex flex-col items-center justify-center p-8 text-center bg-white rounded-xl border border-red-100 shadow-xs ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-600 mb-3">
        {isBackendUnavailable ? (
          <ServerCrash className="w-6 h-6" />
        ) : (
          <AlertCircle className="w-6 h-6" />
        )}
      </div>
      <h3 className="text-sm font-semibold text-slate-900 mb-1">{displayTitle}</h3>
      <p className="text-xs text-slate-600 max-w-md mb-5 leading-relaxed">
        {displayMessage}
      </p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Retry
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
