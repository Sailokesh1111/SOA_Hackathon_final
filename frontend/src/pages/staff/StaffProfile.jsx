import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userApi } from '../../api/userApi';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardHeader } from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { ChefHat, Mail, Hash, ShieldCheck } from 'lucide-react';

const StaffProfile = () => {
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
    return <LoadingSpinner fullPage message="Retrieving kitchen staff profile..." />;
  }

  const activeUser = profile || user;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Kitchen Staff Profile"
        subtitle="Operational role credentials and station authorization"
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-5">
          <Card className="p-6 text-center">
            <Avatar name={activeUser?.name || 'Kitchen Staff'} size="xl" className="mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900">{activeUser?.name}</h3>
            <p className="text-xs text-slate-500 mb-3">{activeUser?.email}</p>

            <Badge variant="warning" size="md">
              KITCHEN STAFF
            </Badge>

            <div className="mt-6 pt-6 border-t border-slate-100 text-left text-xs space-y-2.5">
              <div className="flex justify-between text-slate-500">
                <span>Station:</span>
                <span className="font-semibold text-slate-800">KDS Line Execution</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Mutation Scope:</span>
                <span className="font-semibold text-amber-700">Order Status Transitions</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="md:col-span-7">
          <Card className="p-6">
            <CardHeader title="Kitchen Staff Credentials" subtitle="Active culinary authorization and station profile" />

            <div className="py-4 space-y-3.5">
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <Hash className="w-4 h-4 text-amber-600" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Staff User ID</span>
                  <span className="font-mono font-semibold text-slate-800">
                    #{activeUser?.userId || activeUser?.id || '3'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <ChefHat className="w-4 h-4 text-amber-600" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Operator Name</span>
                  <span className="font-semibold text-slate-800">{activeUser?.name || 'Kitchen Staff'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <Mail className="w-4 h-4 text-amber-600" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Email</span>
                  <span className="font-semibold text-slate-800">{activeUser?.email || 'staff@example.com'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Permission Tier</span>
                  <span className="font-semibold text-emerald-700">STAFF (KDS Access)</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StaffProfile;
