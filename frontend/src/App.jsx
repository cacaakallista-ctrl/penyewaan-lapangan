import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';

import AuthShell from './layouts/AuthShell.jsx';
import PublicLayout from './layouts/PublicLayout.jsx';
import PenyewaLayout from './layouts/PenyewaLayout.jsx';
import PetugasLayout from './layouts/PetugasLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import Jadwal from './pages/shared/Jadwal.jsx';
import Bukti from './pages/shared/Bukti.jsx';
import Riwayat from './pages/penyewa/Riwayat.jsx';
import DaftarBooking from './pages/petugas/DaftarBooking.jsx';
import Lapangan from './pages/admin/Lapangan.jsx';
import Jenis from './pages/admin/Jenis.jsx';
import Users from './pages/admin/Users.jsx';
import Rekap from './pages/admin/Rekap.jsx';
import Audit from './pages/admin/Audit.jsx';

function RutePublik() {
  return (
    <Routes>
      <Route
        path="/jadwal"
        element={
          <PublicLayout>
            <Jadwal />
          </PublicLayout>
        }
      />

      <Route
        path="/login"
        element={
          <AuthShell>
            <Login />
          </AuthShell>
        }
      />

      <Route
        path="/daftar"
        element={
          <AuthShell>
            <Register />
          </AuthShell>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/jadwal" replace />}
      />
    </Routes>
  );
}

function RutePenyewa() {
  return (
    <PenyewaLayout>
      <Routes>
        <Route path="/jadwal" element={<Jadwal />} />
        <Route path="/riwayat" element={<Riwayat />} />
        <Route path="/bukti/:id" element={<Bukti />} />
        <Route
          path="*"
          element={<Navigate to="/jadwal" replace />}
        />
      </Routes>
    </PenyewaLayout>
  );
}

function RutePetugas() {
  return (
    <PetugasLayout>
      <Routes>
        <Route
          path="/petugas/booking"
          element={<DaftarBooking />}
        />
        <Route path="/jadwal" element={<Jadwal />} />
        <Route path="/bukti/:id" element={<Bukti />} />
        <Route
          path="*"
          element={<Navigate to="/petugas/booking" replace />}
        />
      </Routes>
    </PetugasLayout>
  );
}

function RuteAdmin() {
  return (
    <AdminLayout>
      <Routes>
        <Route path="/admin/lapangan" element={<Lapangan />} />
        <Route path="/admin/jenis" element={<Jenis />} />
        <Route path="/admin/users" element={<Users />} />
        <Route path="/admin/rekap" element={<Rekap />} />
        <Route path="/admin/audit" element={<Audit />} />
        <Route
          path="*"
          element={<Navigate to="/admin/lapangan" replace />}
        />
      </Routes>
    </AdminLayout>
  );
}

export default function App() {
  const { user } = useAuth();

  if (!user) {
    return <RutePublik />;
  }

  if (user.role === 'admin') {
    return <RuteAdmin />;
  }

  if (user.role === 'petugas') {
    return <RutePetugas />;
  }

  return <RutePenyewa />;
}
