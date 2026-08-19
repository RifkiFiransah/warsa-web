import { useState, useCallback, useEffect } from "react";
import axios from "axios";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
);

export default function DashboardPage() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/dashboard/summary`, {
        headers: { Authorization: token },
      });
      setSummary(response.data.data);
    } catch (error) {
      console.error("Error fetching dashboard summary:", error);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, token]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const formatAngka = (angka) => {
    return new Intl.NumberFormat("id-ID").format(angka || 0);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="alert alert-danger text-center" role="alert">
        Gagal memuat data dashboard. Silakan coba lagi nanti.
      </div>
    );
  }

  const getOutboundQty = () => {
    const outTrx = summary.transactions_this_month?.find(
      (t) => t.type === "OUT",
    );
    return outTrx ? outTrx.total_qty : 0;
  };

  // Data Dummy untuk Chart Pie
  const pieChartData = {
    labels: ["Baru", "Bekas", "Scrap"],
    datasets: [
      {
        label: "Jumlah Barang",
        data: [350, 120, 45], // Angka dummy (silakan ganti nanti dengan data API)
        backgroundColor: [
          "rgba(113, 221, 55, 0.85)", // Hijau (Baru)
          "rgba(3, 195, 236, 0.85)", // Biru (Bekas)
          "rgba(255, 62, 29, 0.85)", // Merah (Scrap)
        ],
        hoverOffset: 4,
        borderColor: ["#fff", "#fff", "#fff"],
        borderWidth: 2,
      },
    ],
  };

  // Menghitung total keseluruhan barang dari data Pie Chart
  const totalPieChart = pieChartData.datasets[0].data.reduce(
    (a, b) => a + b,
    0,
  );

  return (
    <>
      <div className="row">
        <div className="col-lg-12">
          <div className="mb-3">
            <div className="divider text-start fw-bold">
              <div className="divider-text">
                <span className="menu-header-text fs-6">
                  Ringkasan Gudang & Stok
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card bg-primary h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <i className="bx bx-package text-white fs-1 me-3"></i>
                <div>
                  <h6 className="text-white mb-1">Total Master Barang</h6>
                  <h4 className="text-white mb-0">
                    {formatAngka(summary.total_items)}
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card bg-success h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <i className="bx bx-log-in-circle text-white fs-1 me-3"></i>
                <div>
                  <h6 className="text-white mb-1">Penerimaan (Bulan Ini)</h6>
                  <h3 className="text-white mb-0">
                    {formatAngka(summary.inbound_this_month)}
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card bg-warning h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <i className="bx bx-log-out-circle text-white fs-1 me-3"></i>
                <div>
                  <h6 className="text-white mb-1">Pengeluaran (Bulan Ini)</h6>
                  <h3 className="text-white mb-0">
                    {formatAngka(getOutboundQty())}
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card bg-danger h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <i className="bx bx-scan text-white fs-1 me-3"></i>
                <div>
                  <h6 className="text-white mb-1">Sesi Opname Aktif</h6>
                  <h3 className="text-white mb-0">
                    {formatAngka(summary.active_opnames)}
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="row">
        <div className="col-lg-6 col-sm-12 mb-4">
          <div className="col-lg-12">
            <div className="mb-3">
              <div className="divider text-start fw-bold">
                <div className="divider-text">
                  <span className="menu-header-text fs-6">
                    Barang Stok Menipis
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body">
                <div className="table-responsive text-nowrap">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Nama Barang</th>
                        <th>Kode</th>
                        <th>Stok Saat Ini</th>
                        <th>Min. Stok</th>
                      </tr>
                    </thead>
                    <tbody className="table-border-bottom-0">
                      {summary.low_stock_items.length > 0 ? (
                        summary.low_stock_items.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <div className="d-flex align-items-center">
                                <div className="avatar me-3">
                                  <img
                                    src={
                                      item.image_url ||
                                      "https://cdn-icons-png.flaticon.com/512/1554/1554406.png"
                                    }
                                    alt={item.name}
                                    className="rounded-circle"
                                  />
                                </div>
                                <strong>{item.name}</strong>
                              </div>
                            </td>
                            <td>{item.sku}</td>
                            <td>
                              <span className="badge bg-label-danger">
                                {formatAngka(item.current_stock)}
                              </span>
                            </td>
                            <td>{formatAngka(item.min_stock)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="text-center">
                            Tidak ada barang dengan stok menipis.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-6 col-sm-12">
          <div className="col-lg-12">
            <div className="mb-3">
              <div className="divider text-start fw-bold">
                <div className="divider-text">
                  <span className="menu-header-text fs-6">
                    Aktivitas Terkini
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-12 mb-4">
            <div className="card">
              <div className="card-body">
                <ul className="p-0 m-0">
                  {summary.recent_activities.length > 0 ? (
                    summary.recent_activities.map((act, index) => (
                      <li
                        key={index}
                        className="d-flex mb-4 pb-1 align-items-center"
                      >
                        <div className="avatar flex-shrink-0 me-3">
                          <span
                            className={`avatar-initial rounded bg-label-${
                              act.type === "IN" ? "success" : "danger"
                            }`}
                          >
                            <i
                              className={`bx ${
                                act.type === "IN" ? "bx-log-in" : "bx-log-out"
                              }`}
                            ></i>
                          </span>
                        </div>
                        <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
                          <div className="me-2">
                            <h6 className="mb-0">{act.item_name}</h6>
                            <small className="text-muted">
                              {act.type === "IN" ? "Masuk" : "Keluar"}:{" "}
                              {formatAngka(act.quantity)} unit
                            </small>
                          </div>
                          <div className="user-progress">
                            <small className="text-muted">
                              {formatDistanceToNow(new Date(act.created_at), {
                                addSuffix: true,
                                locale: id,
                              })}
                            </small>
                          </div>
                        </div>
                      </li>
                    ))
                  ) : (
                    <p className="text-center">Tidak ada aktivitas terkini.</p>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DISNI MAU DIISI SAMA CHART SEMUA ITEM DIMANA DALEMNYA ADALAH CHART PIE YANG MENJELASKAN BARANG BARU BEKAS SAMA SCRAP */}
      <div className="row">
        <div className="col-lg-3 col-sm-12 mb-4">
          <div className="row">
            <div className="col-lg-12">
              <div className="divider text-start fw-bold">
                <div className="divider-text">
                  <span className="menu-header-text fs-6">
                    Komposisi Kondisi Barang ({formatAngka(totalPieChart)} Pcs)
                  </span>
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="card h-100">
                <div className="card-body d-flex justify-content-center align-items-center">
                  <div style={{ width: "100%", maxWidth: "300px" }}>
                    <Pie
                      data={pieChartData}
                      options={{
                        responsive: true,
                        plugins: { legend: { position: "bottom" } },
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-sm-12 mb-4">
          <div className="row">
            <div className="col-lg-12">
              <div className="divider text-start fw-bold">
                <div className="divider-text">
                  <span className="menu-header-text fs-6">
                    Komposisi Kondisi Barang ({formatAngka(totalPieChart)} Pcs)
                  </span>
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="card h-100">
                <div className="card-body d-flex justify-content-center align-items-center">
                  <div style={{ width: "100%", maxWidth: "300px" }}>
                    <Pie
                      data={pieChartData}
                      options={{
                        responsive: true,
                        plugins: { legend: { position: "bottom" } },
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-sm-12 mb-4">
          <div className="row">
            <div className="col-lg-12">
              <div className="divider text-start fw-bold">
                <div className="divider-text">
                  <span className="menu-header-text fs-6">
                    Komposisi Kondisi Barang ({formatAngka(totalPieChart)} Pcs)
                  </span>
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="card h-100">
                <div className="card-body d-flex justify-content-center align-items-center">
                  <div style={{ width: "100%", maxWidth: "300px" }}>
                    <Pie
                      data={pieChartData}
                      options={{
                        responsive: true,
                        plugins: { legend: { position: "bottom" } },
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-sm-12 mb-4">
          <div className="row">
            <div className="col-lg-12">
              <div className="divider text-start fw-bold">
                <div className="divider-text">
                  <span className="menu-header-text fs-6">
                    Komposisi Kondisi Barang ({formatAngka(totalPieChart)} Pcs)
                  </span>
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="card h-100">
                <div className="card-body d-flex justify-content-center align-items-center">
                  <div style={{ width: "100%", maxWidth: "300px" }}>
                    <Pie
                      data={pieChartData}
                      options={{
                        responsive: true,
                        plugins: { legend: { position: "bottom" } },
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
