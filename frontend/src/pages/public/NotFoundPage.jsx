import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import { FileQuestion, Home } from 'lucide-react';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
          <FileQuestion className="w-8 h-8" />
        </div>

        <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
          404 Not Found
        </span>

        <h2 className="text-xl font-bold text-slate-900 mt-3 mb-2">Page Not Found</h2>
        <p className="text-xs text-slate-600 leading-relaxed mb-6">
          The destination route you are looking for does not exist or has been moved.
        </p>

        <Button
          variant="primary"
          size="md"
          className="mx-auto"
          onClick={() => navigate('/')}
          leftIcon={<Home className="w-4 h-4" />}
        >
          Return to Platform
        </Button>
      </div>
    </div>
  );
};

export default NotFoundPage;
