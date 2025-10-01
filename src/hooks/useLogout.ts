import { useRouter } from 'next/router';
import { toast } from 'react-hot-toast';
import { AuthService } from '@/lib/services/auth.service';

export const useLogout = () => {
  const router = useRouter();

  const logout = async () => {
    try {
      await AuthService.logout();
      toast.success('Logged out successfully');
      router.push('/login');
    } catch (error) {
      toast.error('Failed to logout');
    }
  };

  return { logout };
};