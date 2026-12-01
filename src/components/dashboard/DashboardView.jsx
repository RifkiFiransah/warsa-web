import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Bar, Doughnut, Pie } from "react-chartjs-2";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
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

const ROLE_META = {
  1: {
    name: "IT Support",
    title: "Dashboard IT Support",
    subtitle: "Ringkasan master data, stok, dan operasional gudang.",
    accent: "primary",
  },
  2: {
    name: "Administrator",
    title: "Dashboard Administrator",
    subtitle: "Pantau stok, transaksi, permintaan, dan aktivitas gudang.",
    accent: "info",
  },
  3: {
    name: "Checker",
    title: "Dashboard Checker",
    subtitle: "Fokus pada inbound, exchange, dan stock opname.",
    accent: "success",
  },
  4: {
    name: "Reviewer",
    title: "Dashboard Reviewer",
    subtitle: "Review stok, selisih opname, dan status permintaan.",
    accent: "warning",
  },
};

const CHART_BY_ROLE = {
  1: ["transactions", "conditions", "units"],
  2: ["transactions", "conditions"],
  3: ["transactions", "units"],
  4: ["conditions", "exchange"],
};

const CONDITION_COLORS = {
  BARU: "rgba(113, 221, 55, 0.85)",
  BEKAS: "rgba(3, 195, 236, 0.85)",
  SCRAP: "rgba(255, 62, 29, 0.85)",
};

const UNIT_COLORS = {
  AVAILABLE: "rgba(113, 221, 55, 0.85)",
  IN_USE: "rgba(3, 195, 236, 0.85)",
  SCRAP: "rgba(255, 62, 29, 0.85)",
  LOST: "rgba(255, 159, 67, 0.85)",
};

const EXCHANGE_COLORS = {
  PENDING: "rgba(255, 159, 67, 0.85)",
  IN_PROGRESS: "rgba(3, 195, 236, 0.85)",
  COMPLETED: "rgba(113, 221, 55, 0.85)",
};

const EXCHANGE_LABELS = {
  PENDING: "Menunggu",
  IN_PROGRESS: "Diproses",
  COMPLETED: "Selesai",
};

const EXCHANGE_ICONS = {
  PENDING: "bx-time-five",
  IN_PROGRESS: "bx-loader-circle",
  COMPLETED: "bx-check-circle",
};

const EXCHANGE_BADGES = {
  PENDING: "warning",
  IN_PROGRESS: "info",
  COMPLETED: "success",
};

const EXCHANGE_STATUS_ORDER = ["PENDING", "IN_PROGRESS", "COMPLETED"];

const ACTIVITY_META = {
  IN: { label: "Masuk", icon: "bx-log-in", badge: "success" },
  OUT: { label: "Keluar", icon: "bx-log-out", badge: "danger" },
  RETURN: { label: "Retur", icon: "bx-revision", badge: "info" },
  ADJUST: { label: "Penyesuaian", icon: "bx-slider", badge: "warning" },
};

const TRX_TYPES = ["IN", "OUT", "RETURN", "ADJUST"];
const TRX_LABELS = ["Masuk", "Keluar", "Retur", "Penyesuaian"];
const TRX_COLORS = [
  "rgba(113, 221, 55, 0.85)",
  "rgba(255, 62, 29, 0.85)",
  "rgba(3, 195, 236, 0.85)",
  "rgba(108, 117, 125, 0.85)",
];

const barOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false } },
    y: { beginAtZero: true, ticks: { precision: 0 } },
  },
};

const pieOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: "bottom" } },
};

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatAngka = (value) =>
  new Intl.NumberFormat("id-ID").format(toNumber(value));

function StatCard({ label, value, icon, color }) {
  return (
    <div className="col-xl-3 col-md-6 mb-4">
      <div className={`card h-100 border-0 bg-${color}`}>
        <div className="card-body d-flex align-items-center gap-3">
          <i className={`bx ${icon} text-white fs-1`}></i>
          <div>
            <h6 className="text-white-50 mb-1">{label}</h6>
            <h3 className="text-white mb-0">{formatAngka(value)}</h3>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChartCard({ className, title, subtitle, isEmpty, children }) {
  return (
    <div className={className}>
      <div className="card h-100">
        <div className="card-header pb-2">
          <h6 className="mb-0">{title}</h6>
          {subtitle ? <small className="text-muted">{subtitle}</small> : null}
        </div>
        <div className="card-body">
          {isEmpty ? (
            <div className="text-center text-muted py-5">Belum ada data.</div>
          ) : (
            <div style={{ height: 280 }}>{children}</div>
          )}
        </div>
      </div>
    </div>
  );
}

function LowStockTable({ items }) {
  return (
    <div className="card h-100">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h6 className="mb-0">Barang Stok Menipis</h6>
        <span className="badge bg-label-danger">{items.length} item</span>
      </div>
      <div className="card-body p-0">
        <div className="table-responsive text-nowrap">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Nama Barang</th>
                <th>Kode</th>
                <th className="text-end">Stok</th>
                <th className="text-end">Min.</th>
              </tr>
            </thead>
            <tbody className="table-border-bottom-0">
              {items.length > 0 ? (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={
                            item.image_url ||
                            "/assets/img/avatars/1.png"
                          }
                          alt={item.name}
                          width="34"
                          height="34"
                          className="rounded"
                          style={{ objectFit: "cover" }}
                        />
                        <strong>{item.name}</strong>
                      </div>
                    </td>
                    <td className="text-muted">{item.sku || "-"}</td>
                    <td className="text-end">
                      <span className="badge bg-label-danger">
                        {formatAngka(item.current_stock)}
                      </span>
                    </td>
                    <td className="text-end">{formatAngka(item.min_stock)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center text-muted py-4">
                    Tidak ada barang dengan stok menipis.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function RecentActivities({ items }) {
  return (
    <div className="card h-100">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h6 className="mb-0">Aktivitas Terkini</h6>
        <span className="badge bg-label-primary">{items.length} transaksi</span>
      </div>
      <div className="card-body">
        {items.length > 0 ? (
          <ul className="list-unstyled mb-0">
            {items.map((act, index) => {
              const meta = ACTIVITY_META[act.type] || ACTIVITY_META.ADJUST;
              return (
                <li
                  key={index}
                  className="d-flex align-items-start gap-3 mb-3 pb-1"
                >
                  <span
                    className={`badge bg-label-${meta.badge} rounded p-2`}
                  >
                    <i className={`bx ${meta.icon} fs-5`}></i>
                  </span>
                  <div className="d-flex flex-grow-1 flex-wrap align-items-center justify-content-between gap-2">
                    <div className="me-2">
                      <h6 className="mb-0">{act.item_name || "-"}</h6>
                      <small className="text-muted">
                        {meta.label}: {formatAngka(act.quantity)} unit
                      </small>
                    </div>
                    <small className="text-muted">
                      {act.created_at
                        ? formatDistanceToNow(new Date(act.created_at), {
                            addSuffix: true,
                            locale: localeId,
                          })
                        : "-"}
                    </small>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-center text-muted mb-0">
            Tidak ada aktivitas terkini.
          </p>
        )}
      </div>
    </div>
  );
}

function ExchangeSummary({ getCount }) {
  return (
    <div className="card mb-4">
      <div className="card-header">
        <h6 className="mb-0">Status Permintaan Exchange</h6>
      </div>
      <div className="card-body">
        <div className="row g-3">
          {EXCHANGE_STATUS_ORDER.map((status) => (
            <div className="col-md-4" key={status}>
              <div className="border rounded-3 p-3 h-100 d-flex justify-content-between align-items-center">
                <div>
                  <small className="text-muted d-block">
                    {EXCHANGE_LABELS[status]}
                  </small>
                  <h4 className="mb-0">{formatAngka(getCount(status))}</h4>
                </div>
                <i
                  className={`bx ${EXCHANGE_ICONS[status]} fs-2 text-${EXCHANGE_BADGES[status]}`}
                ></i>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OpnameReview({ review }) {
  const stats = [
    {
      label: "Detail Diperiksa",
      value: review.total_details,
      icon: "bx-list-check",
      color: "primary",
    },
    {
      label: "Temuan Selisih",
      value: review.mismatch_count,
      icon: "bx-error-circle",
      color: "warning",
    },
    {
      label: "Total Selisih Qty",
      value: review.total_discrepancy,
      icon: "bx-git-compare",
      color: "danger",
    },
  ];

  return (
    <div className="card mb-4">
      <div className="card-header">
        <h6 className="mb-0">Ringkasan Review Stock Opname</h6>
      </div>
      <div className="card-body">
        <div className="row g-3">
          {stats.map((stat) => (
            <div className="col-md-4" key={stat.label}>
              <div className="border rounded-3 p-3 h-100 d-flex justify-content-between align-items-center">
                <div>
                  <small className="text-muted d-block">{stat.label}</small>
                  <h4 className="mb-0">{formatAngka(stat.value)}</h4>
                </div>
                <i className={`bx ${stat.icon} fs-2 text-${stat.color}`}></i>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function DashboardView({ role = 1 }) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSummary = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get(`${API_BASE_URL}/dashboard/summary`, {
        headers: { Authorization: token },
      });
      setSummary(response.data.data);
    } catch (err) {
      console.error("Error fetching dashboard summary:", err);
      setSummary(null);
      setError("Gagal memuat data dashboard. Silakan coba lagi nanti.");
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, token]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="alert alert-danger text-center" role="alert">
        {error || "Gagal memuat data dashboard. Silakan coba lagi nanti."}
        <div className="mt-2">
          <button className="btn btn-sm btn-danger" onClick={fetchSummary}>
            Muat Ulang
          </button>
        </div>
      </div>
    );
  }

  const roleKey = Number(role) || 1;
  const meta = ROLE_META[roleKey] || ROLE_META[1];
  const activeCharts = CHART_BY_ROLE[roleKey] || CHART_BY_ROLE[1];
  const chartColClass =
    activeCharts.length >= 3
      ? "col-xl-4 col-lg-6 mb-4"
      : activeCharts.length === 2
        ? "col-xl-6 col-lg-6 mb-4"
        : "col-xl-12 mb-4";

  const transactions =
    summary.transactions_by_type || summary.transactions_this_month || [];
  const exchangeStats = summary.exchange_stats || [];
  const lowStockItems = summary.low_stock_items || [];
  const recentActivities = summary.recent_activities || [];
  const stockConditions = summary.stock_conditions || [];
  const unitStatus = summary.unit_status || [];
  const opnameReview = summary.opname_review || {
    total_details: 0,
    mismatch_count: 0,
    total_discrepancy: 0,
  };

  const getTrxQty = (type) =>
    toNumber(
      transactions.find((trx) => trx.type === type)?.total_qty,
    );
  const getExchange = (status) =>
    toNumber(
      exchangeStats.find((exchange) => exchange.status === status)?.total,
    );

  const outboundQty = getTrxQty("OUT");
  const exchangeCompleted = getExchange("COMPLETED");

  const cardsByRole = {
    1: [
      {
        label: "Total Master Barang",
        value: summary.total_items,
        icon: "bx-package",
        color: "primary",
      },
      {
        label: "Total Stok",
        value: summary.total_stock,
        icon: "bx-archive",
        color: "info",
      },
      {
        label: "Total Lokasi",
        value: summary.total_locations,
        icon: "bx-map",
        color: "warning",
      },
      {
        label: "Total Pengguna",
        value: summary.total_users,
        icon: "bx-group",
        color: "success",
      },
    ],
    2: [
      {
        label: "Total Master Barang",
        value: summary.total_items,
        icon: "bx-package",
        color: "primary",
      },
      {
        label: "Batch Penerimaan",
        value: summary.inbound_total,
        icon: "bx-log-in-circle",
        color: "success",
      },
      {
        label: "Barang Keluar",
        value: outboundQty,
        icon: "bx-log-out-circle",
        color: "warning",
      },
      {
        label: "Sesi Opname Aktif",
        value: summary.active_opnames,
        icon: "bx-scan",
        color: "danger",
      },
    ],
    3: [
      {
        label: "Sesi Opname Aktif",
        value: summary.active_opnames,
        icon: "bx-scan",
        color: "primary",
      },
      {
        label: "Batch Penerimaan",
        value: summary.inbound_total,
        icon: "bx-log-in-circle",
        color: "success",
      },
      {
        label: "Barang Keluar",
        value: outboundQty,
        icon: "bx-log-out-circle",
        color: "warning",
      },
      {
        label: "Stok Menipis",
        value: summary.low_stock_count,
        icon: "bx-error",
        color: "danger",
      },
    ],
    4: [
      {
        label: "Total Stok",
        value: summary.total_stock,
        icon: "bx-archive",
        color: "primary",
      },
      {
        label: "Selisih Opname",
        value: opnameReview.total_discrepancy,
        icon: "bx-git-compare",
        color: "warning",
      },
      {
        label: "Sesi Opname Aktif",
        value: summary.active_opnames,
        icon: "bx-scan",
        color: "info",
      },
      {
        label: "Permintaan Selesai",
        value: exchangeCompleted,
        icon: "bx-check-double",
        color: "success",
      },
    ],
  };

  const cards = cardsByRole[roleKey] || cardsByRole[1];

  const transactionData = {
    labels: TRX_LABELS,
    datasets: [
      {
        label: "Qty",
        data: TRX_TYPES.map(getTrxQty),
        backgroundColor: TRX_COLORS,
        borderRadius: 6,
        maxBarThickness: 42,
      },
    ],
  };
  const isTransactionEmpty = TRX_TYPES.every((type) => getTrxQty(type) === 0);

  const conditionData = {
    labels: stockConditions.map((condition) => condition.condition_name),
    datasets: [
      {
        data: stockConditions.map((condition) =>
          toNumber(condition.total_qty),
        ),
        backgroundColor: stockConditions.map(
          (condition, index) =>
            CONDITION_COLORS[String(condition.condition_name).toUpperCase()] ||
            TRX_COLORS[index % TRX_COLORS.length],
        ),
        borderColor: "#fff",
        borderWidth: 2,
      },
    ],
  };
  const isConditionEmpty =
    stockConditions.length === 0 ||
    stockConditions.every((condition) => toNumber(condition.total_qty) === 0);

  const unitData = {
    labels: unitStatus.map((unit) => unit.status),
    datasets: [
      {
        data: unitStatus.map((unit) => toNumber(unit.total)),
        backgroundColor: unitStatus.map(
          (unit, index) =>
            UNIT_COLORS[String(unit.status).toUpperCase()] ||
            TRX_COLORS[index % TRX_COLORS.length],
        ),
        borderColor: "#fff",
        borderWidth: 2,
      },
    ],
  };
  const isUnitEmpty = unitStatus.length === 0;

  const exchangeData = {
    labels: exchangeStats.map(
      (exchange) => EXCHANGE_LABELS[exchange.status] || exchange.status,
    ),
    datasets: [
      {
        data: exchangeStats.map((exchange) => toNumber(exchange.total)),
        backgroundColor: exchangeStats.map(
          (exchange, index) =>
            EXCHANGE_COLORS[String(exchange.status).toUpperCase()] ||
            TRX_COLORS[index % TRX_COLORS.length],
        ),
        borderColor: "#fff",
        borderWidth: 2,
      },
    ],
  };
  const isExchangeEmpty = exchangeStats.length === 0;

  const renderChart = (key) => {
    if (key === "transactions") {
      return (
        <ChartCard
          key={key}
          className={chartColClass}
          title="Ringkasan Transaksi"
          subtitle="Total qty masuk, keluar, retur, dan penyesuaian"
          isEmpty={isTransactionEmpty}
        >
          <Bar data={transactionData} options={barOptions} />
        </ChartCard>
      );
    }

    if (key === "conditions") {
      return (
        <ChartCard
          key={key}
          className={chartColClass}
          title="Komposisi Kondisi Stok"
          subtitle={`Total ${formatAngka(summary.total_stock)} pcs`}
          isEmpty={isConditionEmpty}
        >
          <Pie data={conditionData} options={pieOptions} />
        </ChartCard>
      );
    }

    if (key === "units") {
      return (
        <ChartCard
          key={key}
          className={chartColClass}
          title="Status Unit Serial"
          subtitle="Unit ber-QR (ban/aki)"
          isEmpty={isUnitEmpty}
        >
          <Doughnut data={unitData} options={pieOptions} />
        </ChartCard>
      );
    }

    if (key === "exchange") {
      return (
        <ChartCard
          key={key}
          className={chartColClass}
          title="Status Permintaan Exchange"
          subtitle="Distribusi status permintaan"
          isEmpty={isExchangeEmpty}
        >
          <Doughnut data={exchangeData} options={pieOptions} />
        </ChartCard>
      );
    }

    return null;
  };

  return (
    <>
      <div className="row mb-2">
        <div className="col-12">
          <div className={`card border-0 bg-label-${meta.accent} mb-3`}>
            <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <h4 className="mb-1">{meta.title}</h4>
                <p className="text-muted mb-0">{meta.subtitle}</p>
              </div>
              <span className={`badge bg-${meta.accent} fs-6`}>
                {meta.name}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="row">{activeCharts.map(renderChart)}</div>

      {roleKey === 4 ? (
        <OpnameReview review={opnameReview} />
      ) : (
        <ExchangeSummary getCount={getExchange} />
      )}

      <div className="row">
        <div className="col-xl-6 mb-4">
          <LowStockTable items={lowStockItems} />
        </div>
        <div className="col-xl-6 mb-4">
          <RecentActivities items={recentActivities} />
        </div>
      </div>
    </>
  );
}
