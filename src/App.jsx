import './index.css';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminPage from "./pages/AdminPage.jsx";
import LogInPage from "./pages/LogInPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import VerifyEmailPage from './pages/VerifyEmailPage.jsx';
import BulkUserUploader from './pages/BulkUserUploader.jsx';
import ListUsers from './pages/ListUsers.jsx';
import { Toaster } from 'react-hot-toast';
<Toaster position="top-right" />
function App() {
  function PrivateRoute({ children }) {
    const token = localStorage.getItem('token');
    return token ? children : <Navigate to="/login" />;
  }
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage></HomePage>} />
          <Route path='/verify-email' element={<VerifyEmailPage></VerifyEmailPage>}/>
          <Route path="/login" element={<LogInPage></LogInPage>} />
          <Route path="/admin" element={<PrivateRoute><AdminPage /></PrivateRoute>} />
          <Route path="/admin/upload-users" element={<PrivateRoute><BulkUserUploader /></PrivateRoute>} />
          <Route path="/admin/list-users" element={<PrivateRoute><ListUsers /></PrivateRoute>} />

        </Routes>
      </BrowserRouter>
    </>

  )
}

export default App
