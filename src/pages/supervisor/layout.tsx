import { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Layout } from '@/components/ui/Layout';

interface SupervisorLayoutProps {
  children: ReactNode;
}

export default function SupervisorLayout({ children }: SupervisorLayoutProps) {
  const router = useRouter();

  const handleLogout = () => {
    // Clear authentication tokens
    localStorage.removeItem('zariya_access_token');
    localStorage.removeItem('zariya_refresh_token');
    router.push('/login');
  };

  const navigation = [
    { name: 'Dashboard', href: '/supervisor', current: true },
    { name: 'Tickets', href: '/tickets', current: false },
    { name: 'Reports', href: '/supervisor/reports', current: false },
    { name: 'Settings', href: '/supervisor/settings', current: false },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        {/* Sidebar */}
        <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
          <div className="flex h-16 items-center px-6 border-b">
            <h1 className="text-xl font-bold text-gray-900">Zariya</h1>
            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              Supervisor
            </span>
          </div>

          <nav className="mt-6 px-3">
            <div className="space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block px-3 py-2 rounded-md text-sm font-medium ${
                    item.current
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </nav>

          <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full"
            >
              Logout
            </Button>
          </div>
        </div>

        {/* Main content */}
        <div className="pl-64">
          {/* Top bar */}
          <div className="h-16 bg-white shadow-sm border-b flex items-center justify-between px-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Supervisor Portal</h2>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>
          </div>

          {/* Page content */}
          <main className="p-6">
            {children}
          </main>
        </div>
      </div>
    </Layout>
  );
}