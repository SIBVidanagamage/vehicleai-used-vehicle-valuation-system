import { RouterProvider } from 'react-router';
import { router } from './routes';
import { Toaster } from './components/ui/sonner';
import ThemeToggle from './components/ThemeToggle';

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <ThemeToggle />
      <Toaster position="top-right" />
    </>
  );
}
