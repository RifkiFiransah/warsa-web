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
  const [detailId, setDetailId] = useState(null);
  const [currentView, setCurrentView] = useState("index");
  const [showFilters, setShowFilters] = useState(false);
  const [optionsJenisKendaraan, setOptionsJenisKendaraan] = useState([]);
  const [optionsVendor, setOptionsVendor] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const optionsStatus = [
    { value: "Aktif", label: "AKTIF" },
    { value: "Tidak Aktif", label: "TIDAK AKTIF" },
  ];

  const [filters, setFilters] = useState({
    id_jenis_kendaraan: [],
    id_vendor: [],
    nopol: "",
    status: [],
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

  const fetchJenisKendaraan = useCallback(
    async (
      page = 1,
      perPage = 10,
      { id = [], jenis_kendaraan = "", status = [] } = {},
      paginate = false, // default false karena untuk options
    ) => {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/jeniskendaraan/filtered`,
          {
            id,
            jenis_kendaraan,
            status,
            page,
            perPage,
            paginate,
          },
          {
            headers: { Authorization: token },
          },
        );

        const options = response.data.data.map((item) => ({
          value: item.id,
          label: item.jenis_kendaraan,
        }));

        setOptionsJenisKendaraan(options);
      } catch (error) {
        console.error("Error fetching jenis kendaraan:", error);

        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
        } else {
          Swal.fire({
            title: "Gagal",
            text: "Terjadi kesalahan saat mengambil jenis kendaraan",
            icon: "error",
            timer: 2000,
            showConfirmButton: false,
          });
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchVendor = useCallback(
    async (
      page = 1,
      perPage = 10,
      {
        id = [],
        vendor = "",
        penanggung_jawab = "",
        status = [],
        telpon = "",
      } = {},
      paginate = false,
    ) => {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/vendor/filtered`,
          {
            id,
            vendor,
            penanggung_jawab,
            status,
            telpon,
            page,
            perPage,
            paginate,
          },
          {
            headers: { Authorization: token },
          },
        );
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.vendor,
        }));
        setOptionsVendor(options);
      } catch (error) {
        console.error("Error fetching vendor:", error);
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
        } else {
          Swal.fire({
            title: "Gagal",
            text: "Terjadi kesalahan saat menampilkan data",
            icon: "error",
            timer: 2000,
            showConfirmButton: false,
          });
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchArmada = useCallback(
    async (
      page = 1,
      perPage = 10,
      {
        id = [],
        nopol = "",
        id_jenis_kendaraan = [],
        id_vendor = [],
        status = [],
      } = {},
      paginate = true,
    ) => {
      try {
        setLoading(true);
        const response = await axios.post(
          `${API_BASE_URL}/kendaraan/filtered`,
          {
            id,
            nopol,
            id_jenis_kendaraan,
            id_vendor,
            status,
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
        console.error("Error fetching:", error);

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

  const reloadTable = () => {
    fetchArmada(currentPage, perPage, {
      id: [],
      nopol: filters.nopol,
      id_jenis_kendaraan: filters.id_jenis_kendaraan,
      id_vendor: filters.id_vendor,
      status: filters.status,
    });
  };

  useEffect(() => {
    fetchArmada(1, perPage, filters);
  }, [fetchArmada, perPage, filters]);

  useEffect(() => {
    fetchJenisKendaraan(undefined, undefined, {}, false);
    fetchVendor(undefined, undefined, {}, false);
  }, [fetchJenisKendaraan, fetchVendor]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);
    fetchArmada(1, perPage, {
      id: [],
      nopol: tempFilters.nopol,
      id_jenis_kendaraan: tempFilters.id_jenis_kendaraan,
      id_vendor: tempFilters.id_vendor,
      status: tempFilters.status,
    });
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setTempFilters((prev) => ({ ...prev, [id]: value }));
  };

  const columns = [
    {
      name: "No",
      width: "70px",
      cell: (row, index) => (currentPage - 1) * perPage + index + 1,
      style: { whiteSpace: "nowrap", textAlign: "center", padding: "0.5rem" },
    },
    {
      name: "Vendor",
      selector: (row) => row.nama_vendor,
      sortable: true,
      style: { whiteSpace: "nowrap", padding: "0.5rem" },
    },
    {
      name: "Jenis Kendaraan",
      selector: (row) => row.jenis_kendaraan,
      sortable: true,
      style: { whiteSpace: "nowrap", padding: "0.5rem" },
    },
    {
      name: "Nopol",
      selector: (row) => row.nopol,
      sortable: true,
      style: { whiteSpace: "nowrap", padding: "0.5rem" },
    },
    {
      name: "Status",
      selector: (row) => row.status,
      sortable: true,
      width: "100px",
      style: { whiteSpace: "nowrap", textAlign: "right", padding: "0.5rem" },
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
                    <span className="menu-header-text fs-6">Data Armada</span>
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
                untuk menambahkan data Armada.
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
                      <label htmlFor="id_vendor" className="form-label">
                        Pilih Vendor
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
                        placeholder="Pilih Vendor"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label
                        htmlFor="id_jenis_kendaraan"
                        className="form-label"
                      >
                        Pilih Jenis Kendaraan
                      </label>
                      <Select
                        options={optionsJenisKendaraan}
                        value={optionsJenisKendaraan.filter((opt) =>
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
                        placeholder="Pilih Jenis Kendaraan"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="nopol" className="form-label">
                        Nopol
                      </label>
                      <input
                        id="nopol"
                        type="text"
                        className="form-control text-uppercase"
                        onChange={handleChange}
                        value={tempFilters.nopol}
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
                  fetchArmada(page, perPage, {
                    id: [],
                    nopol: filters.nopol,
                    id_jenis_kendaraan: filters.id_jenis_kendaraan,
                    id_vendor: filters.id_vendor,
                    status: filters.status,
                  })
                }
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);
                  fetchArmada(page, newPerPage, {
                    id: [],
                    nopol: filters.nopol,
                    id_jenis_kendaraan: filters.id_jenis_kendaraan,
                    id_vendor: filters.id_vendor,
                    status: filters.status,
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
