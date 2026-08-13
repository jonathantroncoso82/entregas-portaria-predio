import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ReceivingPage from './pages/ReceivingPage';
import NewReceivingPage from './pages/NewReceivingPage';
import ReceivingDetailsPage from './pages/ReceivingDetailsPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
          <Route path="/receiving" element={<PrivateRoute><ReceivingPage /></PrivateRoute>} />
          <Route path="/receiving/new" element={<PrivateRoute><NewReceivingPage /></PrivateRoute>} />
          <Route path="/receiving/:id" element={<PrivateRoute><ReceivingDetailsPage /></PrivateRoute>} />
          <Route path="/receiving/:id/edit" element={<PrivateRoute><ReceivingDetailsPage /></PrivateRoute>} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
