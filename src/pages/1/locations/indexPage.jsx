import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AddPage from "./addPage";
import DetailPage from "./detailPage";
import axios from "axios";
import DataTable from "react-data-table-component";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import Swal from "sweetalert2";

const IndexPage = () => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [data, setData] = useState([]);
  const [detailId, setDetailId] = useState(null);
  const [currentView, setCurrentView] = useState("index");
  const [showFilters, setShowFilters] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [filters, setFilters] = useState({
    room_name: "",
    rack_code: "",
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

  const fetchLocations = useCallback(
    async (page = 1, perPageLimit = 10, currentFilters = {}) => {
      try {
        setLoading(true);
        const response = await axios.post(
          `${API_BASE_URL}/location/filtered`,
          {
            room_name: currentFilters.room_name,
            rack_code: currentFilters.rack_code,
            page,
            perPage: perPageLimit,
          },
          {
            headers: { Authorization: token },
          },
        );

        setData(response.data.data);
        setTotalRows(response.data.total);
        setCurrentPage(page);
      } catch (error) {
        console.error("Error fetching locations:", error);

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
    fetchLocations(currentPage, perPage, filters);
  };

  useEffect(() => {
    fetchLocations(1, perPage, filters);
  }, [fetchLocations, perPage, filters]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);
    fetchLocations(1, perPage, tempFilters);
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setTempFilters((prev) => ({ ...prev, [id]: value }));
  };

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    Swal.fire({
      title: "Mempersiapkan PDF...",
      text: "Mohon tunggu, sedang mengambil data dan membuat QR Code.",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const response = await axios.post(
        `${API_BASE_URL}/location/filtered`,
        { ...filters, page: 1, perPage: 1000 },
        { headers: { Authorization: token } },
      );

      const items = response.data.data;
      const doc = new jsPDF();

      doc.setFontSize(18);
      doc.text("Master Data Lokasi / Rak", 14, 20);

      doc.setFontSize(12);
      doc.text("No", 14, 35);
      doc.text("Nama Ruangan", 25, 35);
      doc.text("Kode Rak", 90, 35);
      doc.text("QR Code", 150, 35);
      doc.line(14, 38, 196, 38);

      let y = 45;
      for (let i = 0; i < items.length; i++) {
        if (y > 260) {
          doc.addPage();
          y = 20;
          doc.text("No", 14, y);
          doc.text("Nama Ruangan", 25, y);
          doc.text("Kode Rak", 90, y);
          doc.text("QR Code", 150, y);
          doc.line(14, y + 3, 196, y + 3);
          y += 10;
        }
        doc.text((i + 1).toString(), 14, y + 12);
        doc.text(items[i].room_name || "-", 25, y + 12);
        doc.text(items[i].rack_code || "-", 90, y + 12);
        if (items[i].rack_code) {
          const qrDataUrl = await QRCode.toDataURL(items[i].rack_code, {
            margin: 1,
          });
          doc.addImage(qrDataUrl, "PNG", 150, y, 20, 20);
        }
        y += 25;
      }
      doc.save("Master_Data_Lokasi.pdf");
      Swal.close();
    } catch (error) {
      console.error("Error generating PDF:", error);
      Swal.fire("Gagal", "Terjadi kesalahan saat membuat PDF", "error");
    } finally {
      setIsDownloading(false);
    }
  };

  const columns = [
    {
      name: "No",
      width: "70px",
      cell: (row, index) => (currentPage - 1) * perPage + index + 1,
    },
    {
      name: "Nama Ruangan",
      selector: (row) => row.room_name,
      nowrap: true,
      sortable: true,
    },
    {
      name: "Kode Rak",
      selector: (row) => row.rack_code,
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
                    <span className="menu-header-text fs-6">
                      Master Data Lokasi / Rak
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
                untuk menambahkan Lokasi / Rak baru.
              </div>
            </div>
            <div className="col-md-3 col-sm-12 mb-3">
              <label htmlFor="" className="form-label">
                FILTER PENCARIAN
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
                      <label htmlFor="room_name" className="form-label">
                        Nama Ruangan
                      </label>
                      <input
                        id="room_name"
                        type="text"
                        className="form-control text-uppercase"
                        placeholder="Cari ruangan..."
                        onChange={handleChange}
                        value={tempFilters.room_name}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="rack_code" className="form-label">
                        Kode Rak
                      </label>
                      <input
                        id="rack_code"
                        type="text"
                        className="form-control text-uppercase"
                        placeholder="Cari kode rak..."
                        onChange={handleChange}
                        value={tempFilters.rack_code}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="" className="form-label">
                        Proses
                      </label>
                      <button
                        className="btn btn-primary w-100"
                        onClick={handleApplyFilter}
                      >
                        TAMPILKAN
                      </button>
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="" className="form-label">
                        Cetak
                      </label>
                      <button
                        className="btn btn-danger w-100"
                        onClick={handleDownloadPDF}
                        disabled={isDownloading}
                      >
                        <i className="bx bxs-file-pdf me-1"></i> PDF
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
                onChangePage={(page) => fetchLocations(page, perPage, filters)}
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);
                  fetchLocations(page, newPerPage, filters);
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
