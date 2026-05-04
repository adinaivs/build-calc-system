import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

async function handleLogout() {
  'use server';
  const { cookies } = await import('next/headers');
  const cookieStore = await cookies();
  cookieStore.delete('auth-token');
  redirect('/auth/signin');
}

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/signin');
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Панель управления</h1>
            <form action={handleLogout}>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                Выйти
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 p-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Добро пожаловать, {user.email}!
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Роль: <span className="font-semibold">{user.role}</span>
          </p>
        </div>
      </main>
    </div>
  );
}
