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
  const optionsStatus = [
    { value: "Aktif", label: "AKTIF" },
    { value: "Tidak Aktif", label: "TIDAK AKTIF" },
  ];

  const [filters, setFilters] = useState({
    mitra: "",
    penanggung_jawab: "",
    telpon: "",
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

  const fetchMitra = useCallback(
    async (
      page = 1,
      perPage = 10,
      { id = [], mitra = "", penanggung_jawab = "", telpon = "", status = [] } = {},
      paginate = true
    ) => {
      let loadingTimeout;
      let loadingShown = false;

      try {
        setLoading(true);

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
            mitra,
            penanggung_jawab,
            telpon,
            status,
            page,
            perPage,
            paginate,
          },
          {
            headers: { Authorization: token },
          }
        );

        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

        setData(response.data.data);
        setTotalRows(response.data.total);
        setCurrentPage(page);
      } catch (error) {
        console.error("Error fetching mitra:", error);

        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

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
    [API_BASE_URL, token, navigate]
  );

  const handleApplyFilter = () => {
    setFilters(tempFilters);

    fetchMitra(1, perPage, {
      id: [],
      mitra: tempFilters.mitra,
      penanggung_jawab: tempFilters.penanggung_jawab,
      telpon: tempFilters.telpon,
      status: tempFilters.status,
    });
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setTempFilters((prev) => ({ ...prev, [id]: value }));
  };

  const reloadTable = () => {
    fetchMitra(currentPage, perPage, {
      id: [],
      mitra: filters.mitra,
      penanggung_jawab: filters.penanggung_jawab,
      telpon: filters.telpon,
      status: filters.status,
    });
  };

  useEffect(() => {
    fetchMitra(1, perPage, {
      id: [],
      mitra: filters.mitra,
      penanggung_jawab: filters.penanggung_jawab,
      telpon: filters.telpon,
      status: filters.status,
    });
  }, [fetchMitra, perPage, filters]);

  const columns = [
    {
      name: "No",
      width: "70px",
      cell: (row, index) => (currentPage - 1) * perPage + index + 1,
    },
    {
      name: "Mitra",
      selector: (row) => row.mitra,
      sortable: true,
      nowrap: true,
    },
    {
      name: "Penanggung Jawab",
      selector: (row) => row.penanggung_jawab,
      sortable: true,
      nowrap: true,
    },
    {
      name: "Telpon",
      selector: (row) => row.telpon,
      sortable: true,
      nowrap: true,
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
                    <span className="menu-header-text fs-6">Data Mitra</span>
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
                untuk menambahkan data Mitra.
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
                      <label htmlFor="mitra" className="form-label">
                        Mitra
                      </label>
                      <input
                        id="mitra"
                        type="text"
                        value={tempFilters.mitra}
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="penanggung_jawab" className="form-label">
                        Penanggung Jawab
                      </label>
                      <input
                        id="penanggung_jawab"
                        type="text"
                        value={tempFilters.penanggung_jawab}
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="telpon" className="form-label">
                        Nomor Telpon
                      </label>
                      <input
                        id="telpon"
                        type="text"
                        value={tempFilters.telpon}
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
                  fetchMitra(page, perPage, {
                    id: [],
                    mitra: filters.mitra,
                    penanggung_jawab: filters.penanggung_jawab,
                    telpon: filters.telpon,
                    status: filters.status,
                  })
                }
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);

                  fetchMitra(page, newPerPage, {
                    id: [],
                    mitra: filters.mitra,
                    penanggung_jawab: filters.penanggung_jawab,
                    telpon: filters.telpon,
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
