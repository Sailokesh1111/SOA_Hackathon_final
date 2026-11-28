import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userApi } from '../../api/userApi';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { Shield, Mail, Hash, UserCheck } from 'lucide-react';

const AdminProfile = () => {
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
        console.warn('Profile fetch error', err);
        setProfile(user);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  if (loading) {
    return <LoadingSpinner fullPage message="Retrieving administrator profile..." />;
  }

  const activeUser = profile || user;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Administrator Profile"
        subtitle="System root account credentials and operational privileges"
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-5">
          <Card className="p-6 text-center">
            <Avatar name={activeUser?.name || 'Administrator'} size="xl" className="mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900">{activeUser?.name}</h3>
            <p className="text-xs text-slate-500 mb-3">{activeUser?.email}</p>

            <Badge variant="default" size="md" className="bg-slate-900 text-white">
              ADMINISTRATOR
            </Badge>

            <div className="mt-6 pt-6 border-t border-slate-100 text-left text-xs space-y-2.5">
              <div className="flex justify-between text-slate-500">
                <span>Access Scope:</span>
                <span className="font-semibold text-slate-800">Global Cluster</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>API Gateway RBAC:</span>
                <span className="font-semibold text-blue-600">Full Catalog CRUD</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="md:col-span-7">
          <Card className="p-6">
            <CardHeader title="Credential Details" subtitle="Verified administrative privileges and security clearance" />

            <div className="py-4 space-y-3.5">
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <Hash className="w-4 h-4 text-blue-600" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Administrator ID</span>
                  <span className="font-mono font-semibold text-slate-800">
                    #{activeUser?.userId || activeUser?.id || '1'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <UserCheck className="w-4 h-4 text-blue-600" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Full Name</span>
                  <span className="font-semibold text-slate-800">{activeUser?.name || 'Administrator'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <Mail className="w-4 h-4 text-blue-600" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Email</span>
                  <span className="font-semibold text-slate-800">{activeUser?.email || 'admin@example.com'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <Shield className="w-4 h-4 text-emerald-600" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Enforced Role</span>
                  <span className="font-semibold text-emerald-700">ADMIN (Superuser)</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
