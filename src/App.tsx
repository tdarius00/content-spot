import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import Explore from '@/pages/Explore';
import Top from '@/pages/Top';
import Near from '@/pages/Near';
import Profile from '@/pages/Profile';
import NotFound from '@/pages/NotFound';

const App = () => (
  <TooltipProvider>
    <Toaster position="top-center" />
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Explore />} />
          <Route path="/city/:slug" element={<Explore />} />
          <Route path="/top" element={<Top />} />
          <Route path="/near" element={<Near />} />
          <Route path="/me" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </TooltipProvider>
);

export default App;
