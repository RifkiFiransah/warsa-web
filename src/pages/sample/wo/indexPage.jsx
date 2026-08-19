import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AddPage from "./addPage";
import DetailPage from "./detailPage";
import axios from "axios";
import Select from "react-select";
import Swal from "sweetalert2";
import DataTable from "react-data-table-component";

const IndexPage = () => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [data, setData] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [detailId, setDetailId] = useState(null);
  const [currentView, setCurrentView] = useState("index");
  const [showFilters, setShowFilters] = useState(false);
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [optionsVendor, setOptionsVendor] = useState([]);
  const [optionsDriver, setOptionsDriver] = useState([]);
  const [optionsKendaraan, setOptionsKendaraan] = useState([]);
  const [optionsJenisPekerjaan, setOptionsJenisPekerjaan] = useState([]);
  const [optionsPekerjaan, setOptionsPekerjaan] = useState([]);
  const [optionsMitra, setOptionsMitra] = useState([]);
  const [optionsDetailPekerjaan, setOptionsDetailPekerjaan] = useState([]);
  const [optionsJenisArmada, setOptionsJenisArmada] = useState([]);

  const optionsStatus = [
    { value: "ON GOING", label: "ON GOING" },
    { value: "SELESAI", label: "SELESAI" },
    { value: "CANCLE", label: "CANCLE" },
  ];

  const [filters, setFilters] = useState({
    id: [],
    id_kantor: [],
    id_driver: [],
    id_vendor: [],
    id_jenis_kendaraan: [],
    id_kendaraan: [],
    id_jenis_pekerjaan: [],
    id_pekerjaan: [],
    id_mitra: [],
    id_detail_pekerjaan: [],
    nomor_wo: "",
    awal_tanggal_mulai: null,
    akhir_tanggal_mulai: null,
    status_dokumen: [],
    status_wo: "",
    status_pembayaran: [],
    status_invoice: [],
  });

  const [tempFilters, setTempFilters] = useState({
    ...filters,
  });

  const handleAddClick = () => setCurrentView("add");

  const handlePageChange = (item) => {
    setDetailId(item.id);
    setCurrentView("detail");
  };

  const reloadTable = () => {
    fetchWO(currentPage, perPage, filters, true);
  };

  const handleBackClick = () => {
    setCurrentView("index");
    reloadTable();
  };

  const fetchKantor = useCallback(
    async (id, kantor, alamat, status) => {
      let loadingTimeout;
      let loadingShown = false;
      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            },
          });
        }, 1000);
        const response = await axios.post(
          `${API_BASE_URL}/kantor/filtered`,
          {
            id,
            kantor,
            alamat,
            status,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.kantor,
        }));
        setOptionsKantor(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setOptionsKantor([]);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menampilkan data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchVendor = useCallback(
    async (id, vendor, penanggung_jawab, status, telpon) => {
      let loadingTimeout;
      let loadingShown = false;
      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            },
          });
        }, 1000);
        const response = await axios.post(
          `${API_BASE_URL}/vendor/filtered`,
          {
            id,
            vendor,
            penanggung_jawab,
            status,
            telpon,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.vendor,
        }));
        setOptionsVendor(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setOptionsVendor([]);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menampilkan data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchDriver = useCallback(
    async (id, id_role, id_vendor, nama_lengkap) => {
      let loadingTimeout;
      let loadingShown = false;
      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            },
          });
        }, 1000);
        const response = await axios.post(
          `${API_BASE_URL}/driver/filtered`,
          {
            id,
            id_role,
            id_vendor,
            nama_lengkap,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.nama_lengkap,
        }));
        setOptionsDriver(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setOptionsDriver([]);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menampilkan data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchKendaraan = useCallback(
    async (id, nopol, id_jenis_kendaraan, id_vendor, status) => {
      let loadingTimeout;
      let loadingShown = false;
      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            },
          });
        }, 1000);
        const response = await axios.post(
          `${API_BASE_URL}/kendaraan/filtered`,
          {
            id,
            nopol,
            id_jenis_kendaraan,
            id_vendor,
            status,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.nopol,
        }));
        setOptionsKendaraan(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setOptionsKendaraan([]);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menampilkan data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchJenisPekerjaan = useCallback(
    async (id, jenis_pekerjaan, status) => {
      let loadingTimeout;
      let loadingShown = false;
      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            },
          });
        }, 1000);
        const response = await axios.post(
          `${API_BASE_URL}/jenispekerjaan/filtered`,
          {
            id,
            jenis_pekerjaan,
            status,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.jenis_pekerjaan,
        }));
        setOptionsJenisPekerjaan(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setOptionsJenisPekerjaan([]);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menampilkan data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchMitra = useCallback(
    async (id, mitra, penanggung_jawab, telpon, status) => {
      let loadingTimeout;
      let loadingShown = false;
      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            },
          });
        }, 1000);
        const response = await axios.post(
          `${API_BASE_URL}/mitra/filtered`,
          {
            id,
            mitra,
            penanggung_jawab,
            telpon,
            status,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.mitra,
        }));
        setOptionsMitra(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setOptionsMitra([]);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menampilkan data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchPekerjaan = useCallback(
    async (
      id,
      id_jenis_pekerjaan,
      id_mitra,
      id_kantor,
      awal_tanggal_mulai,
      akhir_tanggal_mulai,
      status,
      nama_pekerjaan,
      nomor_spk,
    ) => {
      let loadingTimeout;
      let loadingShown = false;
      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            },
          });
        }, 1000);
        const response = await axios.post(
          `${API_BASE_URL}/pekerjaan/filtered`,
          {
            id,
            id_jenis_pekerjaan,
            id_mitra,
            id_kantor,
            awal_tanggal_mulai,
            akhir_tanggal_mulai,
            status,
            nama_pekerjaan,
            nomor_spk,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.nama_pekerjaan + " (" + data.nomor_spk + ")",
        }));
        setOptionsPekerjaan(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setOptionsPekerjaan([]);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menampilkan data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchDetailPekerjaan = useCallback(
    async (id, id_pekerjaan) => {
      let loadingTimeout;
      let loadingShown = false;
      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            },
          });
        }, 1000);
        const response = await axios.post(
          `${API_BASE_URL}/detailpekerjaan/filtered`,
          {
            id,
            id_pekerjaan,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.deskripsi,
        }));
        setOptionsDetailPekerjaan(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setOptionsDetailPekerjaan([]);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menampilkan data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchJenisArmada = useCallback(
    async (id, jenis_kendaraan, status) => {
      let loadingTimeout;
      let loadingShown = false;
      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            },
          });
        }, 1000);
        const response = await axios.post(
          `${API_BASE_URL}/jeniskendaraan/filtered`,
          {
            id,
            jenis_kendaraan,
            status,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.jenis_kendaraan,
        }));
        setOptionsJenisArmada(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setOptionsJenisArmada([]);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menampilkan data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchWO = useCallback(
    async (
      page = 1,
      perPage = 10,
      {
        id_kantor,
        id_driver,
        id_vendor,
        id_jenis_kendaraan,
        id_kendaraan,
        id_jenis_pekerjaan,
        id_pekerjaan,
        id_mitra,
        id_detail_pekerjaan,
        nomor_wo,
        awal_tanggal_mulai,
        akhir_tanggal_mulai,
        status_dokumen,
        status_wo,
        status_pembayaran,
        status_invoice,
      } = {},
      paginate = true,
    ) => {
      try {
        setLoading(true);

        const response = await axios.post(
          `${API_BASE_URL}/wo/filtered`,
          {
            id_kantor,
            id_driver,
            id_vendor,
            id_jenis_kendaraan,
            id_kendaraan,
            id_jenis_pekerjaan,
            id_pekerjaan,
            id_mitra,
            id_detail_pekerjaan,
            nomor_wo,
            awal_tanggal_mulai,
            akhir_tanggal_mulai,
            status_dokumen,
            status_wo,
            status_pembayaran,
            status_invoice,
            page,
            perPage,
            paginate,
          },
          {
            headers: { Authorization: token },
          },
        );

        console.log("WO Response:", response.data);

        setData(response.data.data);
        setTotalRows(response.data.total);
        setCurrentPage(page);
      } catch (error) {
        console.error("Error fetching wo:", error);

        if (error.response?.status === 404) {
          setData([]);
          setTotalRows(0);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    },
    [API_BASE_URL, token, navigate],
  );

  useEffect(() => {
    fetchWO(1, perPage, filters, true);
    fetchKantor([], "", "", []);
    fetchVendor([], "", "", [], "");
    fetchDriver([], [6], [], "");
    fetchKendaraan([], "", [], [], []);
    fetchMitra([], "", "", "", []);
    fetchJenisPekerjaan([], "", []);
    fetchPekerjaan([], [], [], [], null, null, [], "", "");
    fetchDetailPekerjaan([], []);
    fetchJenisArmada([], "", []);
  }, [
    token,
    fetchWO,
    fetchKantor,
    fetchVendor,
    fetchDriver,
    fetchKendaraan,
    fetchMitra,
    fetchJenisPekerjaan,
    fetchPekerjaan,
    fetchDetailPekerjaan,
    fetchJenisArmada,
    perPage,
    filters,
  ]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);
    console.log("Applied Filters:", tempFilters);
    fetchWO(1, perPage, tempFilters, true);
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setTempFilters((prev) => ({ ...prev, [id]: value }));
  };

  const formatTanggalID = (tanggal) => {
    if (!tanggal) return "-";
    const date = new Date(tanggal);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const columns = [
    {
      name: "No",
      width: "70px",
      cell: (row, index) => (currentPage - 1) * perPage + index + 1,
      style: { whiteSpace: "nowrap", textAlign: "center", padding: "0.5rem" },
    },
    {
      name: "Tanggal WO",
      selector: (row) => formatTanggalID(row.tanggal_wo),
      sortable: true,
      width: "140px",
    },
    {
      name: "Jenis Pekerjaan",
      selector: (row) => row.jenis_pekerjaan,
      wrap: true,
      sortable: true,
      width: "160px",
    },
    {
      name: "Pekerjaan (Nomor SPK)",
      selector: (row) => `${row.nama_pekerjaan} (${row.nomor_spk})`,
      wrap: true,
      sortable: true,
      width: "250px",
    },
    {
      name: "Detail Pekerjaan",
      selector: (row) => row.deskripsi,
      wrap: true,
      sortable: true,
      width: "300px",
    },
    {
      name: "Mitra",
      selector: (row) => row.mitra,
      sortable: true,
      wrap: true,
      width: "200px",
    },
    {
      name: "Vendor",
      selector: (row) => row.vendor,
      sortable: true,
      wrap: true,
      width: "200px",
    },
    {
      name: "Nopol",
      selector: (row) => row.nopol,
      sortable: true,
      wrap: true,
      width: "150px",
    },
    {
      name: "Driver (Telpon)",
      selector: (row) => `${row.nama_lengkap} (${row.telpon})`,
      wrap: true,
      sortable: true,
      width: "200px",
    },
    {
      name: "Origin",
      selector: (row) => row.status_muat_summary.origin,
      wrap: true,
      sortable: true,
      width: "170px",
    },
    {
      name: "Destination",
      selector: (row) => row.status_bongkar_summary.destinasi,
      sortable: true,
      wrap: true,
      width: "170px",
    },
    {
      name: "Muatan",
      selector: (row) => row.muatan,
      sortable: true,
      wrap: true,
      width: "150px",
    },
    {
      name: "Status",
      selector: (row) => row.status_wo,
      sortable: true,
      wrap: true,
      width: "150px",
    },
    {
      name: "Target Tonase",
      selector: (row) => row.tonase_total,
      sortable: true,
      width: "140px",
    },
    {
      name: "Tonase Belum Muat",
      selector: (row) => row.status_muat_summary.tonase_belum,
      sortable: true,
      width: "160px",
    },
    {
      name: "Tonase Sudah Muat",
      selector: (row) => row.status_muat_summary.tonase_sudah,
      sortable: true,
      width: "160px",
    },
    {
      name: "Tonase Belum Bongkar",
      selector: (row) => row.status_bongkar_summary.tonase_belum,
      sortable: true,
      width: "160px",
    },
    {
      name: "Tonase Sudah Bongkar",
      selector: (row) => row.status_bongkar_summary.tonase_sudah,
      sortable: true,
      width: "160px",
    },
    {
      name: "Status Muat",
      selector: (row) => row.status_muat_summary.titik,
      sortable: true,
      width: "120px",
    },
    {
      name: "Status Bongkar",
      selector: (row) => row.status_bongkar_summary.titik,
      sortable: true,
      width: "120px",
    },
    {
      name: "Status Pembayaran",
      selector: () => "Menunggu Pembayaran",
      sortable: true,
      width: "180px",
    },
    {
      name: "Status Invoice",
      selector: () => "Pengiriman Belum Selesai",
      sortable: true,
      width: "200px",
    },
  ];

  const customStyles = {
    table: { style: { backgroundColor: "transparent" } },
    tableWrapper: { style: { backgroundColor: "transparent", padding: 0 } },
    responsiveWrapper: { style: { backgroundColor: "transparent" } },
    headRow: { style: { backgroundColor: "transparent" } },
    headCells: {
      style: {
        backgroundColor: "transparent",
        whiteSpace: "normal",
        wordBreak: "break-word",
        textAlign: "left",
        padding: "0.5rem",
      },
    },
    rows: {
      style: {
        backgroundColor: "transparent",
        "&:hover": { backgroundColor: "rgba(255,255,255,0.05)" },
      },
    },
    cells: {
      style: {
        backgroundColor: "transparent",
        whiteSpace: "normal",
        wordBreak: "break-word",
        padding: "0.5rem",
      },
    },
    pagination: {
      style: {
        backgroundColor: "transparent",
        color: "inherit",
        borderTop: "none",
        minHeight: "56px",
      },
      pageButtonsStyle: {
        backgroundColor: "transparent",
        fill: "currentColor",
        "&:hover": { backgroundColor: "rgba(255,255,255,0.1)" },
      },
    },
  };

  return (
    <div>
      {currentView === "index" && (
        <>
          <div className="row">
            <div className="col-lg-12">
              <div className="mb-3">
                <div className="divider text-start fw-bold">
                  <div className="divider-text">
                    <span className="menu-header-text fs-6">
                      Data Working Order
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-12 mb-3">
              <div className="">
                Klik{" "}
                <button
                  className="fw-bold btn btn-link p-0"
                  onClick={() => handleAddClick()}
                >
                  disini
                </button>{" "}
                untuk menambahkan data Working Order.
              </div>
            </div>
            <div className="col-md-3 col-sm-12 mb-3">
              <label htmlFor="" className="form-label">
                FILTER
              </label>
              <button
                className="btn btn-primary w-100"
                onClick={() => setShowFilters((prev) => !prev)}
              >
                {showFilters ? "SEMBUNYIKAN FILTER" : "TAMPILKAN FILTER"}
              </button>
            </div>
            {showFilters && (
              <>
                <div className="col-lg-12 mb-3">
                  <div className="row">
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_kantor" className="form-label">
                        Kantor
                      </label>
                      <Select
                        options={optionsKantor}
                        value={optionsKantor.filter((opt) =>
                          tempFilters.id_kantor?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_kantor: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Kantor"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_vendor" className="form-label">
                        Vendor Armada
                      </label>
                      <Select
                        options={optionsVendor}
                        value={optionsVendor.filter((opt) =>
                          tempFilters.id_vendor?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_vendor: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Vendor Armada"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_driver" className="form-label">
                        Driver
                      </label>
                      <Select
                        options={optionsDriver}
                        value={optionsDriver.filter((opt) =>
                          tempFilters.id_driver?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_driver: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Driver"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label
                        htmlFor="id_jenis_kendaraan"
                        className="form-label"
                      >
                        Jenis Armada
                      </label>
                      <Select
                        options={optionsJenisArmada}
                        value={optionsJenisArmada.filter((opt) =>
                          tempFilters.id_jenis_kendaraan?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_jenis_kendaraan: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Jenis Armada"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_kendaraan" className="form-label">
                        Armada
                      </label>
                      <Select
                        options={optionsKendaraan}
                        value={optionsKendaraan.filter((opt) =>
                          tempFilters.id_kendaraan?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_kendaraan: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Armada"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label
                        htmlFor="id_jenis_pekerjaan"
                        className="form-label"
                      >
                        Jenis Pekerjaan
                      </label>
                      <Select
                        options={optionsJenisPekerjaan}
                        value={optionsJenisPekerjaan.filter((opt) =>
                          tempFilters.id_jenis_pekerjaan?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_jenis_pekerjaan: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Jenis Pekerjaan"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_mitra" className="form-label">
                        Mitra
                      </label>
                      <Select
                        options={optionsMitra}
                        value={optionsMitra.filter((opt) =>
                          tempFilters.id_mitra?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_mitra: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Mitra"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_pekerjaan" className="form-label">
                        Pekerjaan
                      </label>
                      <Select
                        options={optionsPekerjaan}
                        value={optionsPekerjaan.filter((opt) =>
                          tempFilters.id_pekerjaan?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_pekerjaan: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Pekerjaan"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label
                        htmlFor="id_detail_pekerjaan"
                        className="form-label"
                      >
                        Detail Pekerjaan
                      </label>
                      <Select
                        options={optionsDetailPekerjaan}
                        value={optionsDetailPekerjaan.filter((opt) =>
                          tempFilters.id_detail_pekerjaan?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_detail_pekerjaan: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Detail Pekerjaan"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="nomor_wo" className="form-label">
                        Nomor WO
                      </label>
                      <input
                        id="nomor_wo"
                        type="text"
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="muatan" className="form-label">
                        Muatan
                      </label>
                      <input
                        id="muatan"
                        type="text"
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="status_wo" className="form-label">
                        Status
                      </label>
                      <Select
                        id="status_wo"
                        options={optionsStatus}
                        value={optionsStatus.filter((opt) =>
                          tempFilters.status_wo.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            status_wo: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        placeholder="Pilih Status"
                        isClearable
                        isMulti
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label
                        htmlFor="awal_tanggal_mulai"
                        className="form-label"
                      >
                        Tanggal Range Mulai
                      </label>
                      <input
                        id="awal_tanggal_mulai"
                        type="date"
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label
                        htmlFor="akhir_tanggal_mulai"
                        className="form-label"
                      >
                        Tanggal Range Selesai
                      </label>
                      <input
                        id="akhir_tanggal_mulai"
                        type="date"
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="" className="form-label">
                        Proses
                      </label>
                      <button
                        className="btn btn-primary w-100"
                        onClick={handleApplyFilter}
                      >
                        TAMPILKAN DATA
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
            <div className="col-lg-12 mt-3">
              <DataTable
                columns={columns}
                data={data}
                pagination
                paginationServer
                paginationTotalRows={totalRows}
                paginationPerPage={perPage}
                progressPending={loading}
                highlightOnHover
                pointerOnHover
                responsive
                customStyles={customStyles}
                onRowClicked={(row) => handlePageChange(row)}
                onChangePage={(page) => fetchWO(page, perPage, filters, true)}
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);
                  fetchWO(page, newPerPage, filters, true);
                }}
                progressComponent={
                  <div className="py-3 text-center w-100 text-muted">
                    Memuat data...
                  </div>
                }
              />
            </div>
          </div>
        </>
      )}
      {currentView === "detail" && (
        <DetailPage
          detailId={detailId}
          handlePageChange={handlePageChange}
          handleBackClick={handleBackClick}
        />
      )}
      {currentView === "add" && (
        <AddPage
          handlePageChange={handlePageChange}
          handleBackClick={handleBackClick}
        />
      )}
    </div>
  );
};

export default IndexPage;
