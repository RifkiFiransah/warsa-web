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
  const [filters, setFilters] = useState({
    id: [],
    jenis_kendaraan: [],
    status: [],
  });
  const [tempFilters, setTempFilters] = useState({
    ...filters,
  });

  const optionsStatus = [
    { value: "Aktif", label: "AKTIF" },
    { value: "Tidak Aktif", label: "TIDAK AKTIF" },
  ];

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
      paginate = true,
    ) => {
      try {
        setLoading(true);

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

        setData(response.data.data);
        setTotalRows(response.data.total);
        setCurrentPage(page);
      } catch (error) {
        console.error("Error fetching jenis kendaraan:", error);

        if (error.response?.status === 404) {
          setData([]);
          setTotalRows(0);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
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
      } finally {
        setLoading(false);
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const handleApplyFilter = () => {
    setFilters(tempFilters);

    fetchJenisKendaraan(1, perPage, {
      id: tempFilters.id || [],
      jenis_kendaraan: tempFilters.jenis_kendaraan || "",
      status: tempFilters.status || [],
    });
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setTempFilters((prev) => ({ ...prev, [id]: value }));
  };

  useEffect(() => {
    fetchJenisKendaraan(1, perPage, {
      id: [],
      jenis_kendaraan: filters.jenis_kendaraan,
      status: filters.status,
    });
  }, [fetchJenisKendaraan, perPage, filters]);

  const reloadTable = () => {
    fetchJenisKendaraan(currentPage, perPage, {
      id: [],
      jenis_kendaraan: filters.jenis_kendaraan,
      status: filters.status,
    });
  };

  const columns = [
    {
      name: "No",
      width: "70px",
      cell: (row, index) => (currentPage - 1) * perPage + index + 1,
      style: { whiteSpace: "nowrap", textAlign: "center", padding: "0.5rem" },
    },
    {
      name: "Jenis Kendaraan",
      selector: (row) => row.jenis_kendaraan,
      sortable: true,
      wrap: true,
      style: {
        whiteSpace: "normal",
        wordBreak: "break-word",
        padding: "0.5rem",
      },
      grow: 0.3,
    },
    {
      name: "Deskripsi",
      selector: (row) => row.deskripsi,
      sortable: true,
      wrap: true,
      style: {
        whiteSpace: "normal",
        wordBreak: "break-word",
        padding: "0.5rem",
      },
      grow: 3,
    },
    {
      name: "Status",
      selector: (row) => row.status,
      sortable: true,
      width: "100px",
      style: { whiteSpace: "nowrap", textAlign: "center", padding: "0.5rem" },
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
                      Data Jenis Kendaraan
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
                untuk menambahkan data Jenis Kendaraan.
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
                      <label htmlFor="jenis_kendaraan" className="form-label">
                        Jenis Kendaraan
                      </label>
                      <input
                        id="jenis_kendaraan"
                        type="text"
                        value={tempFilters?.jenis_kendaraan || ""}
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
                  fetchJenisKendaraan(page, perPage, {
                    id: [],
                    jenis_kendaraan: filters.jenis_kendaraan,
                    status: filters.status,
                  })
                }
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);
                  fetchJenisKendaraan(page, newPerPage, {
                    id: [],
                    jenis_kendaraan: filters.jenis_kendaraan,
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
