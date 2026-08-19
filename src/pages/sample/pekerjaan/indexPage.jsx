import { useState, useEffect, useCallback } from "react";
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
  const [optionsJenisPekerjaan, setOptionsJenisPekerjaan] = useState([]);
  const [optionsMitra, setOptionsMitra] = useState([]);
  const [optionsKantor, setOptionsKantor] = useState([]);

  const optionsStatus = [
    { value: "On Going", label: "On Going" },
    { value: "Done", label: "Done" },
    { value: "Dihapus/Dibatalkan", label: "Dihapus/Dibatalkan" },
  ];

  const [filters, setFilters] = useState({
    id_jenis_pekerjaan: [],
    id_mitra: [],
    id_kantor: [],
    awal_tanggal_mulai: null,
    akhir_tanggal_mulai: null,
    status: [],
    nama_pekerjaan: null,
    nomor_spk: null,
  });

  const [tempFilters, setTempFilters] = useState({
    ...filters,
  });

  const handleAddClick = () => setCurrentView("add");

  const handlePageChange = (item) => {
    setDetailId(item.id);
    setCurrentView("detail");
  };

  const handleBackClick = () => {
    setCurrentView("index");
    reloadTable();
  };

  const fetchJenisPekerjaan = useCallback(
    async (id = [], jenisPekerjaanName = "", status = []) => {
      let loadingTimeout;
      let loadingShown = false;

      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading(),
          });
        }, 1000);

        const response = await axios.post(
          `${API_BASE_URL}/jenispekerjaan/filtered`,
          {
            id,
            jenis_pekerjaan: jenisPekerjaanName,
            status,
            paginate: false,
          },
          {
            headers: { Authorization: token },
          },
        );

        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

        const options = response.data.data.map((item) => ({
          value: item.id,
          label: item.jenis_pekerjaan,
        }));

        setOptionsJenisPekerjaan(options);
      } catch (error) {
        console.error("Error fetching all jenis pekerjaan:", error);

        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

        if (error.response?.status === 404) {
          setOptionsJenisPekerjaan([]);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );
  const fetchMitra = useCallback(
    async (
      id = [],
      mitraName = "",
      penanggung_jawab = "",
      telpon = "",
      status = [],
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
            didOpen: () => Swal.showLoading(),
          });
        }, 1000);

        const response = await axios.post(
          `${API_BASE_URL}/mitra/filtered`,
          {
            id,
            mitra: mitraName,
            penanggung_jawab,
            telpon,
            status,
            paginate: false,
          },
          {
            headers: { Authorization: token },
          },
        );

        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

        const options = response.data.data.map((item) => ({
          value: item.id,
          label: item.mitra,
        }));

        setOptionsMitra(options);
      } catch (error) {
        console.error("Error fetching all mitra:", error);

        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

        if (error.response?.status === 404) {
          setOptionsMitra([]);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );
  const fetchKantor = useCallback(
    async (id = [], kantorName = "", alamat = "", status = []) => {
      let loadingTimeout;
      let loadingShown = false;

      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading(),
          });
        }, 1000);

        const response = await axios.post(
          `${API_BASE_URL}/kantor/filtered`,
          {
            id,
            kantor: kantorName,
            alamat,
            status,
            paginate: false,
          },
          {
            headers: { Authorization: token },
          },
        );

        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

        const options = response.data.data.map((item) => ({
          value: item.id,
          label: item.kantor,
        }));

        setOptionsKantor(options);
      } catch (error) {
        console.error("Error fetching all kantor:", error);

        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

        if (error.response?.status === 404) {
          setOptionsKantor([]);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );
  const fetchPekerjaan = useCallback(
    async (
      page = 1,
      perPage = 10,
      {
        id = [],
        id_jenis_pekerjaan = [],
        id_mitra = [],
        id_kantor = [],
        awal_tanggal_mulai = "",
        akhir_tanggal_mulai = "",
        status = [],
        nama_pekerjaan = "",
        nomor_spk = "",
      } = {},
      paginate = true,
    ) => {
      try {
        setLoading(true);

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
            page,
            perPage,
            paginate,
          },
          {
            headers: { Authorization: token },
          },
        );

        setData(response.data.data);
        setTotalRows(response.data.total);
        setCurrentPage(page);
      } catch (error) {
        console.error("Error fetching pekerjaan:", error);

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
    fetchPekerjaan(
      1,
      perPage,
      {
        id: [],
        id_jenis_pekerjaan: filters.id_jenis_pekerjaan,
        id_mitra: filters.id_mitra,
        id_kantor: filters.id_kantor,
        awal_tanggal_mulai: filters.awal_tanggal_mulai,
        akhir_tanggal_mulai: filters.akhir_tanggal_mulai,
        status: filters.status,
        nama_pekerjaan: filters.nama_pekerjaan,
        nomor_spk: filters.nomor_spk,
      },
      true,
    );

    fetchJenisPekerjaan([], "", []);
    fetchMitra([], "", "", "", []);
    fetchKantor([], "", "", []);
  }, [
    fetchPekerjaan,
    fetchJenisPekerjaan,
    fetchMitra,
    fetchKantor,
    perPage,
    filters,
  ]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);

    fetchPekerjaan(
      1,
      perPage,
      {
        id: [],
        id_jenis_pekerjaan: tempFilters.id_jenis_pekerjaan,
        id_mitra: tempFilters.id_mitra,
        id_kantor: tempFilters.id_kantor,
        awal_tanggal_mulai: tempFilters.awal_tanggal_mulai,
        akhir_tanggal_mulai: tempFilters.akhir_tanggal_mulai,
        status: tempFilters.status,
        nama_pekerjaan: tempFilters.nama_pekerjaan,
        nomor_spk: tempFilters.nomor_spk,
      },
      true,
    );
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

  const reloadTable = () => {
    fetchPekerjaan(currentPage, perPage, {
      id: [],
      id_jenis_pekerjaan: filters.id_jenis_pekerjaan || [],
      id_mitra: filters.id_mitra || [],
      id_kantor: filters.id_kantor || [],
      awal_tanggal_mulai: filters.awal_tanggal_mulai || "",
      akhir_tanggal_mulai: filters.akhir_tanggal_mulai || "",
      status: filters.status || [],
      nama_pekerjaan: filters.nama_pekerjaan || "",
      nomor_spk: filters.nomor_spk || "",
    });
  };

  const columns = [
    {
      name: "No",
      width: "70px",
      cell: (row, index) => (currentPage - 1) * perPage + index + 1,
    },
    {
      name: "Nama Pekerjaan",
      selector: (row) => row.nama_pekerjaan,
      sortable: true,
      nowrap: true,
    },
    {
      name: "Jenis Pekerjaan",
      selector: (row) => row.jenis_pekerjaan,
      sortable: true,
      nowrap: true,
    },
    {
      name: "Mitra",
      selector: (row) => row.nama_mitra,
      sortable: true,
      nowrap: true,
    },
    {
      name: "Kantor",
      selector: (row) => row.nama_kantor,
      sortable: true,
      nowrap: true,
    },
    {
      name: "Nomor SPK",
      selector: (row) => row.nomor_spk,
      sortable: true,
      nowrap: true,
    },
    {
      name: "Tanggal Mulai",
      selector: (row) => row.tanggal_mulai,
      sortable: true,
      cell: (row) => formatTanggalID(row.tanggal_mulai),
    },
    {
      name: "Tanggal Selesai",
      selector: (row) => row.tanggal_selesai,
      sortable: true,
      cell: (row) => formatTanggalID(row.tanggal_selesai),
    },
    {
      name: "Status",
      selector: (row) => row.status,
      sortable: true,
      nowrap: true,
    },
  ];

  const customStyles = {
    table: {
      style: {
        backgroundColor: "transparent",
      },
    },
    tableWrapper: {
      style: {
        backgroundColor: "transparent",
      },
    },
    responsiveWrapper: {
      style: {
        backgroundColor: "transparent",
      },
    },
    headRow: {
      style: {
        backgroundColor: "transparent",
      },
    },
    headCells: {
      style: {
        backgroundColor: "transparent",
      },
    },
    rows: {
      style: {
        backgroundColor: "transparent",
        "&:hover": {
          backgroundColor: "rgba(255,255,255,0.05)",
        },
      },
    },
    cells: {
      style: {
        backgroundColor: "transparent",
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
        "&:hover": {
          backgroundColor: "rgba(255,255,255,0.1)",
        },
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
                      Data Pekerjaan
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
                untuk menambahkan data Pekerjaan.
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
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label
                        htmlFor="id_jenis_pekerjaan"
                        className="form-label"
                      >
                        Pilih Jenis Pekerjaan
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
                        placeholder="Pilih Jenis Pekerjaan"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_mitra" className="form-label">
                        Pilih Mitra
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
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_kantor" className="form-label">
                        Pilih Kantor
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
                      <label htmlFor="nama_pekerjaan" className="form-label">
                        Nama Pekerjaan
                      </label>
                      <input
                        id="nama_pekerjaan"
                        type="text"
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="nomor_spk" className="form-label">
                        Nomor SPK
                      </label>
                      <input
                        id="nomor_spk"
                        type="text"
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="status" className="form-label">
                        Status
                      </label>
                      <Select
                        id="status"
                        options={optionsStatus}
                        value={optionsStatus.filter((opt) =>
                          tempFilters.status.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            status: selectedOptions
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
                onChangePage={(page) =>
                  fetchPekerjaan(page, perPage, {
                    id: [],
                    id_jenis_pekerjaan: filters.id_jenis_pekerjaan,
                    id_mitra: filters.id_mitra,
                    id_kantor: filters.id_kantor,
                    awal_tanggal_mulai: filters.awal_tanggal_mulai,
                    akhir_tanggal_mulai: filters.akhir_tanggal_mulai,
                    status: filters.status,
                    nama_pekerjaan: filters.nama_pekerjaan,
                    nomor_spk: filters.nomor_spk,
                  })
                }
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);

                  fetchPekerjaan(page, newPerPage, {
                    id: [],
                    id_jenis_pekerjaan: filters.id_jenis_pekerjaan,
                    id_mitra: filters.id_mitra,
                    id_kantor: filters.id_kantor,
                    awal_tanggal_mulai: filters.awal_tanggal_mulai,
                    akhir_tanggal_mulai: filters.akhir_tanggal_mulai,
                    status: filters.status,
                    nama_pekerjaan: filters.nama_pekerjaan,
                    nomor_spk: filters.nomor_spk,
                  });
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
