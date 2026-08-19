import { Route, Routes } from "react-router-dom";
import { MaintenancePage } from "../pages/MaintenancePage";

import LoginPage from "../pages/auth/LoginPage";

import Role1Dashboard from "../pages/1/dashboard/DashboardPage";
import Role1Profile from "../pages/1/profile/indexPage";
import Role1Absensi from "../pages/1/absensi/indexPage";
import Role1Kantor from "../pages/1/kantor/indexPage";
import Role1Gudang from "../pages/1/gudang/indexPage";
import Role1User from "../pages/1/user/indexPage";
import Role1Driver from "../pages/1/driver/indexPage";
import Role1Armada from "../pages/1/armada/indexPage";
import Role1WO from "../pages/1/wo/indexPage";
import Role1SPM from "../pages/1/spm/indexPage";
import Role1SPMScan from "../pages/1/spm-scan/indexPage";
import Role1Rekap from "../pages/1/rekap/indexPage";
import Role1Realisasi from "../pages/1/realisasi/indexPage";
import Role1Laporan from "../pages/1/laporanharian/indexPage";
import Role1LaporanKaryawan from "../pages/1/laporanhariankaryawan/indexPage";

import Role2Dashboard from "../pages/2/dashboard/DashboardPage";
import Role2Profile from "../pages/2/profile/indexPage";
import Role2Absensi from "../pages/2/absensi/indexPage";
import Role2Kantor from "../pages/2/kantor/indexPage";
import Role2Gudang from "../pages/2/gudang/indexPage";
import Role2User from "../pages/2/user/indexPage";
import Role2Driver from "../pages/2/driver/indexPage";
import Role2Armada from "../pages/2/armada/indexPage";
import Role2WO from "../pages/2/wo/indexPage";
import Role2SPM from "../pages/2/spm/indexPage";
import Role2SPMScan from "../pages/2/spm-scan/indexPage";
import Role2Rekap from "../pages/2/rekap/indexPage";
import Role2Realisasi from "../pages/2/realisasi/indexPage";
import Role2LaporanKaryawan from "../pages/2/laporanhariankaryawan/indexPage";

import Role3Dashboard from "../pages/3/dashboard/DashboardPage";
import Role3Profile from "../pages/3/profile/indexPage";
import Role3Driver from "../pages/3/driver/indexPage";
import Role3Armada from "../pages/3/armada/indexPage";
import Role3WO from "../pages/3/wo/indexPage";
import Role3SPM from "../pages/3/spm/indexPage";
import Role3Laporan from "../pages/3/laporanharian/indexPage";
import Role3Rekap from "../pages/3/rekap/indexPage";
import Role3Realisasi from "../pages/3/realisasi/indexPage";

import Role4Dashboard from "../pages/4/dashboard/DashboardPage";
import Role4Profile from "../pages/4/profile/indexPage";
import Role4Driver from "../pages/4/driver/indexPage";
import Role4Armada from "../pages/4/armada/indexPage";
import Role4SPM from "../pages/4/spm/indexPage";
import Role4Laporan from "../pages/4/laporanharian/indexPage";
import Role4Rekap from "../pages/4/rekap/indexPage";
import Role4Realisasi from "../pages/4/realisasi/indexPage";

import Role5Dashboard from "../pages/5/dashboard/DashboardPage";
import Role5Profile from "../pages/5/profile/indexPage";
import Role5Driver from "../pages/5/driver/indexPage";
import Role5Armada from "../pages/5/armada/indexPage";
import Role5SPM from "../pages/5/spm/indexPage";
import Role5Laporan from "../pages/5/laporanharian/indexPage";
import Role5Rekap from "../pages/5/rekap/indexPage";
import Role5Realisasi from "../pages/5/realisasi/indexPage";

const AppRoutes = () => {
  const id_role = localStorage.getItem("id_role");
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      {id_role == "1" && (
        <>
          <Route path="/1/dashboard" element={<Role1Dashboard />} />
          <Route path="/1/profile" element={<Role1Profile />} />
          <Route path="/1/absensi" element={<Role1Absensi />} />
          <Route path="/1/kantor" element={<Role1Kantor />} />
          <Route path="/1/gudang" element={<Role1Gudang />} />
          <Route path="/1/user" element={<Role1User />} />
          <Route path="/1/driver" element={<Role1Driver />} />
          <Route path="/1/armada" element={<Role1Armada />} />
          <Route path="/1/wo" element={<Role1WO />} />
          <Route path="/1/spm" element={<Role1SPM />} />
          <Route path="/1/spm-scan" element={<Role1SPMScan />} />
          <Route path="/1/rekap" element={<Role1Rekap />} />
          <Route path="/1/realisasi" element={<Role1Realisasi />} />
          <Route path="/1/laporan" element={<Role1Laporan />} />
          <Route
            path="/1/laporan-karyawan"
            element={<Role1LaporanKaryawan />}
          />
        </>
      )}
      {id_role == "2" && (
        <>
          <Route path="/2/dashboard" element={<Role2Dashboard />} />
          <Route path="/2/profile" element={<Role2Profile />} />
          <Route path="/2/absensi" element={<Role2Absensi />} />
          <Route path="/2/kantor" element={<Role2Kantor />} />
          <Route path="/2/gudang" element={<Role2Gudang />} />
          <Route path="/2/user" element={<Role2User />} />
          <Route path="/2/driver" element={<Role2Driver />} />
          <Route path="/2/armada" element={<Role2Armada />} />
          <Route path="/2/wo" element={<Role2WO />} />
          <Route path="/2/spm" element={<Role2SPM />} />
          <Route path="/2/spm-scan" element={<Role2SPMScan />} />
          <Route path="/2/rekap" element={<Role2Rekap />} />
          <Route path="/2/realisasi" element={<Role2Realisasi />} />
          <Route
            path="/2/laporan-karyawan"
            element={<Role2LaporanKaryawan />}
          />
        </>
      )}
      {id_role == "3" && (
        <>
          <Route path="/3/dashboard" element={<Role3Dashboard />} />
          <Route path="/3/profile" element={<Role3Profile />} />
          <Route path="/3/driver" element={<Role3Driver />} />
          <Route path="/3/armada" element={<Role3Armada />} />
          <Route path="/3/wo" element={<Role3WO />} />
          <Route path="/3/spm" element={<Role3SPM />} />
          <Route path="/3/laporan" element={<Role3Laporan />} />
          <Route path="/3/rekap" element={<Role3Rekap />} />
          <Route path="/3/realisasi" element={<Role3Realisasi />} />
        </>
      )}
      {id_role == "4" && (
        <>
          <Route path="/4/dashboard" element={<Role4Dashboard />} />
          <Route path="/4/profile" element={<Role4Profile />} />
          <Route path="/4/driver" element={<Role4Driver />} />
          <Route path="/4/armada" element={<Role4Armada />} />
          <Route path="/4/spm" element={<Role4SPM />} />
          <Route path="/4/laporan" element={<Role4Laporan />} />
          <Route path="/4/rekap" element={<Role4Rekap />} />
          <Route path="/4/realisasi" element={<Role4Realisasi />} />
        </>
      )}
      {id_role == "5" && (
        <>
          <Route path="/5/dashboard" element={<Role5Dashboard />} />
          <Route path="/5/profile" element={<Role5Profile />} />
          <Route path="/5/driver" element={<Role5Driver />} />
          <Route path="/5/armada" element={<Role5Armada />} />
          <Route path="/5/spm" element={<Role5SPM />} />
          <Route path="/5/laporan" element={<Role5Laporan />} />
          <Route path="/5/rekap" element={<Role5Rekap />} />
          <Route path="/5/realisasi" element={<Role5Realisasi />} />
        </>
      )}

      <Route path="*" element={<MaintenancePage />} />
    </Routes>
  );
};
export default AppRoutes;
