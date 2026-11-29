import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({
  children,
  adminOnly = false,
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
}) {
  const [user, loading] = useAuthState(auth);
  const [adminAllowed, setAdminAllowed] = React.useState<boolean | null>(adminOnly ? null : true);

  React.useEffect(() => {
    let active = true;
    if (!adminOnly) {
      setAdminAllowed(true);
      return () => { active = false; };
    }
    if (!user) {
      setAdminAllowed(false);
      return () => { active = false; };
    }

    setAdminAllowed(null);
    getDoc(doc(db, 'admins', user.uid))
      .then(snapshot => {
        if (active) setAdminAllowed(snapshot.exists());
      })
      .catch(error => {
        console.error('Admin authorization check failed:', error);
        if (active) setAdminAllowed(false);
      });

    return () => { active = false; };
  }, [adminOnly, user]);

  if (loading || (adminOnly && adminAllowed === null)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && !adminAllowed) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
}
