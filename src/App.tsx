import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import Index from './pages/Index'
import Briefing from './pages/Briefing'
import Confirmacao from './pages/Confirmacao'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'
import Layout from './components/Layout'
import { BriefingProvider } from './context/BriefingContext'

const App = () => (
  <BrowserRouter>
    <TooltipProvider>
      <BriefingProvider>
        <Toaster />
        <Sonner position="top-center" richColors />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Index />} />
            <Route path="/briefing" element={<Briefing />} />
            <Route path="/confirmacao" element={<Confirmacao />} />
            <Route path="/admin" element={<Admin />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BriefingProvider>
    </TooltipProvider>
  </BrowserRouter>
)

export default App
