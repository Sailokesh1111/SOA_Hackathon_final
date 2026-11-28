import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userApi } from '../../api/userApi';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { User, Mail, Shield, KeyRound, Calendar, Hash } from 'lucide-react';

const CustomerProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        if (user?.userId) {
          const data = await userApi.getProfile(user.userId);
          setProfile(data);
        } else {
          setProfile(user);
        }
      } catch (err) {
        console.warn('Profile fetch fallback to auth context', err);
        setProfile(user);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  if (loading) {
    return <LoadingSpinner fullPage message="Loading profile..." />;
  }

  const activeUser = profile || user;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal customer account and authentication credentials"
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Profile Card */}
        <div className="md:col-span-5">
          <Card className="p-6 text-center">
            <Avatar name={activeUser?.name || 'Customer'} size="xl" className="mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900">{activeUser?.name}</h3>
            <p className="text-xs text-slate-500 mb-3">{activeUser?.email}</p>

            <Badge variant="primary" size="md">
              {activeUser?.role || 'CUSTOMER'}
            </Badge>

            <div className="mt-6 pt-6 border-t border-slate-100 text-left text-xs space-y-2.5">
              <div className="flex justify-between text-slate-500">
                <span>Account Status:</span>
                <span className="font-semibold text-emerald-600">Active</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Authorization:</span>
                <span className="font-semibold text-slate-700">Verified Session</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Detailed Info */}
        <div className="md:col-span-7 space-y-6">
          <Card className="p-6">
            <CardHeader title="Account Details" subtitle="Verified customer membership and security credentials" />

            <div className="py-4 space-y-4">
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <Hash className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">User ID</span>
                  <span className="font-mono font-semibold text-slate-800">
                    #{activeUser?.userId || activeUser?.id || 'N/A'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <User className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Full Name</span>
                  <span className="font-semibold text-slate-800">
                    {activeUser?.name || 'Not provided'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <Mail className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Primary Email</span>
                  <span className="font-semibold text-slate-800">
                    {activeUser?.email || 'Not provided'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <Shield className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Security Role</span>
                  <span className="font-semibold text-slate-800">
                    {activeUser?.role || 'CUSTOMER'} (Standard Diner Access)
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CustomerProfile;
