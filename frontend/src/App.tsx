import { ThemeProvider } from './context/ThemeContext';

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import ClassicalCrypto from './pages/ClassicalCrypto';
import ModernCrypto from './pages/ModernCrypto';
import SHA256Page from './pages/SHA256Page';
import PasswordAnalyzer from './pages/PasswordAnalyzer';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="classical" element={<ClassicalCrypto />} />
          <Route path="modern"    element={<ModernCrypto />} />
          <Route path="sha256"    element={<SHA256Page />} />
          <Route path="password"  element={<PasswordAnalyzer />} />
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </ThemeProvider>
  );
}
