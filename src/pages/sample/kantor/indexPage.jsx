import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AddPage from "./addPage";
import DetailPage from "./detailPage";
import axios from "axios";
import Select from "react-select";
import DataTable from "react-data-table-component";

// npm install react-data-table-component

// 1 TAMBAH
// import DataTable from "react-data-table-component";

// 2 TAMBAH
//   const [totalRows, setTotalRows] = useState(0);
//   const [perPage, setPerPage] = useState(10);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [loading, setLoading] = useState(false);

// 3 UBAH INI fetchKantor

// 4 BUAT INI
// const reloadTable = () => {
//   fetchKantor(currentPage, perPage, {
//     id: [],
//     kantor: filters.kantor,
//     alamat: filters.alamat,
//     status: filters.status,
//   });
// };

// 5 UBAH INITIAL LOAD
// useEffect(() => {
//   fetchKantor(1, perPage, {
//     id: [],
//     kantor: filters.kantor,
//     alamat: filters.alamat,
//     status: filters.status,
//   });
// }, [fetchKantor, perPage, filters]);

// 6 UBAH handleApplyFilter

// 7 UBAH INI
// const handleBackClick = () => {
//   setCurrentView("index");
//   reloadTable();
// };

// 8 UBAH DATA TABLE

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
    kantor: "",
    alamat: "",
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

  const fetchKantor = useCallback(
    async (
      page = 1,
      perPage = 10,
      { id = [], kantor = "", alamat = "", status = [] } = {},
      paginate = true,
    ) => {
      try {
        setLoading(true);
        const response = await axios.post(
          `${API_BASE_URL}/kantor/filtered`,
          {
            id,
            kantor,
            alamat,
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
        console.error("Error fetching kantor:", error);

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
    fetchKantor(currentPage, perPage, {
      id: [],
      kantor: filters.kantor,
      alamat: filters.alamat,
      status: filters.status,
    });
  };

  useEffect(() => {
    fetchKantor(1, perPage, {
      id: [],
      kantor: filters.kantor,
      alamat: filters.alamat,
      status: filters.status,
    });
  }, [fetchKantor, perPage, filters]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);

    fetchKantor(1, perPage, {
      id: [],
      kantor: tempFilters.kantor,
      alamat: tempFilters.alamat,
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
    },
    {
      name: "Kantor",
      selector: (row) => row.kantor,
      nowrap: true,
      sortable: true,
    },
    {
      name: "Alamat",
      selector: (row) => row.alamat,
      nowrap: true,
      sortable: true,
    },
    {
      name: "Status",
      selector: (row) => row.status,
      nowrap: true,
      sortable: true,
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
                    <span className="menu-header-text fs-6">Data Kantor</span>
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
                untuk menambahkan data Kantor.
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
                <div className="col-lg-12">
                  <div className="row">
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="kantor" className="form-label">
                        Kantor
                      </label>
                      <input
                        id="kantor"
                        type="text"
                        value={tempFilters?.kantor || ""}
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="alamat" className="form-label">
                        Alamat
                      </label>
                      <input
                        id="alamat"
                        type="text"
                        value={tempFilters?.alamat}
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
                  fetchKantor(page, perPage, {
                    id: [],
                    kantor: filters.kantor,
                    alamat: filters.alamat,
                    status: filters.status,
                  })
                }
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);

                  fetchKantor(page, newPerPage, {
                    id: [],
                    kantor: filters.kantor,
                    alamat: filters.alamat,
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
