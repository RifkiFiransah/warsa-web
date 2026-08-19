import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AddPage from "./addPage";
import DetailPage from "./detailPage";
import axios from "axios";
import DataTable from "react-data-table-component";
import Select from "react-select";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import Swal from "sweetalert2";

const IndexPage = () => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
  const token = localStorage.getItem("token");

  const [optionsCategory, setOptionsCategory] = useState([]);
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
    name: "",
    sku: "",
    category_id: null,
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

  const fetchItems = useCallback(
    async (page = 1, perPageLimit = 10, currentFilters = {}) => {
      try {
        setLoading(true);
        const response = await axios.post(
          `${API_BASE_URL}/item/filtered`,
          {
            name: currentFilters.name,
            sku: currentFilters.sku,
            category_id: currentFilters.category_id,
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
        console.error("Error fetching items:", error);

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
    fetchItems(currentPage, perPage, filters);
  };

  useEffect(() => {
    fetchItems(1, perPage, filters);

    const fetchCategories = async () => {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/category/filtered`,
          { page: 1, perPage: 1000 },
          { headers: { Authorization: token } },
        );
        setOptionsCategory(
          response.data.data.map((c) => ({ value: c.id, label: c.name })),
        );
      } catch (error) {
        console.error(error);
      }
    };
    fetchCategories();
  }, [fetchItems, API_BASE_URL, token, perPage, filters]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);
    fetchItems(1, perPage, tempFilters);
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
        `${API_BASE_URL}/item/filtered`,
        { ...filters, page: 1, perPage: 1000 },
        { headers: { Authorization: token } },
      );

      const items = response.data.data;
      const doc = new jsPDF();

      doc.setFontSize(18);
      doc.text("Master Data Barang (Katalog)", 14, 20);

      doc.setFontSize(11);
      doc.text("No", 14, 35);
      doc.text("Foto", 25, 35);
      doc.text("Nama Barang", 55, 35);
      doc.text("Kategori", 115, 35);
      doc.text("SKU", 150, 35);
      doc.text("QR Code", 175, 35);
      doc.line(14, 38, 196, 38);

      let y = 45;
      for (let i = 0; i < items.length; i++) {
        if (y > 250) {
          doc.addPage();
          y = 20;
          doc.setFontSize(11);
          doc.text("No", 14, y);
          doc.text("Foto", 25, y);
          doc.text("Nama Barang", 55, y);
          doc.text("Kategori", 115, y);
          doc.text("SKU", 150, y);
          doc.text("QR Code", 175, y);
          doc.line(14, y + 3, 196, y + 3);
          y += 10;
        }

        doc.setFontSize(10);
        doc.text((i + 1).toString(), 14, y + 12);

        // Fetch & Add Item Image (If exists)
        if (items[i].image_url) {
          try {
            const res = await axios.get(
              `${FILE_BASE_URL}${items[i].image_url}`,
              { responseType: "blob" },
            );
            const base64 = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result);
              reader.readAsDataURL(res.data);
            });
            doc.addImage(base64, "JPEG", 25, y, 20, 20);
          } catch (err) {
            doc.text("-", 33, y + 12); // Fallback if image failed to load
          }
        } else {
          doc.text("-", 33, y + 12);
        }

        // Name and Brand
        const itemName = String(items[i].name || "-");
        const itemNameLines = doc.splitTextToSize(itemName, 55);
        doc.text(itemNameLines, 55, y + 8);

        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.text(
          String(items[i].brand || "-"),
          55,
          y + 8 + itemNameLines.length * 4,
        );
        doc.setTextColor(0);
        doc.setFontSize(10);

        // Category
        const categoryName = String(items[i].category_name || "-");
        const categoryNameLines = doc.splitTextToSize(categoryName, 30);
        doc.text(categoryNameLines, 115, y + 8);

        // SKU
        const sku = String(items[i].sku || "-");
        const skuLines = doc.splitTextToSize(sku, 22);
        doc.text(skuLines, 150, y + 8);

        // Add QR Code for Internal Barcode
        if (items[i].internal_barcode) {
          const qrDataUrl = await QRCode.toDataURL(items[i].internal_barcode, {
            margin: 1,
          });
          doc.addImage(qrDataUrl, "PNG", 175, y, 20, 20);
        } else {
          doc.text("-", 182, y + 12);
        }

        // Jarak baris (Y) merenggang otomatis mengikuti jumlah teks paling panjang
        const maxLines = Math.max(
          itemNameLines.length + 1,
          categoryNameLines.length,
          skuLines.length,
        );
        const rowHeight = Math.max(25, maxLines * 5 + 5);
        y += rowHeight;
      }

      doc.save("Master_Data_Barang.pdf");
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
      name: "Barang",
      selector: (row) => row.name,
      cell: (row) => (
        <div
          className="d-flex align-items-center"
          style={{ whiteSpace: "nowrap" }}
        >
          <div className="avatar me-3 flex-shrink-0">
            {row.image_url ? (
              <img
                src={`${FILE_BASE_URL}${row.image_url}`}
                alt={row.name}
                className="rounded-circle"
                style={{ objectFit: "cover", width: "100%", height: "100%" }}
              />
            ) : (
              <span className="avatar-initial rounded-circle bg-label-primary">
                <i className="bx bx-package"></i>
              </span>
            )}
          </div>
          <div className="d-flex flex-column">
            <span className="fw-bold">{row.name}</span>
            <small className="text-muted">{row.brand || "-"}</small>
          </div>
        </div>
      ),
      sortable: true,
      minWidth: "350px",
    },
    {
      name: "Kategori",
      selector: (row) => row.category_name || "-",
      nowrap: true,
      sortable: true,
    },
    {
      name: "SKU",
      selector: (row) => row.sku || "-",
      nowrap: true,
      sortable: true,
    },
    {
      name: "Tipe",
      selector: (row) => row.is_serialized,
      cell: (row) =>
        row.is_serialized === 1 ? (
          <span className="badge bg-label-info">UNIT / BIJIAN</span>
        ) : (
          <span className="badge bg-label-secondary">GROSIR</span>
        ),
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
                      Master Data Barang (Katalog)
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
                untuk menambahkan Katalog Barang baru.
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
                    <div className="col-lg-3 col-md-4 col-sm-12 mb-2">
                      <label htmlFor="name" className="form-label">
                        Nama Barang
                      </label>
                      <input
                        id="name"
                        type="text"
                        className="form-control text-uppercase"
                        placeholder="Cari nama barang..."
                        onChange={handleChange}
                        value={tempFilters.name}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-2">
                      <label htmlFor="category_id" className="form-label">
                        Kategori
                      </label>
                      <Select
                        options={optionsCategory}
                        value={
                          optionsCategory.find(
                            (opt) => opt.value === tempFilters.category_id,
                          ) || null
                        }
                        onChange={(sel) =>
                          setTempFilters((prev) => ({
                            ...prev,
                            category_id: sel ? sel.value : null,
                          }))
                        }
                        isClearable
                        placeholder="Semua Kategori"
                      />
                    </div>
                    <div className="col-lg-2 col-md-3 col-sm-12 mb-2">
                      <label htmlFor="sku" className="form-label">
                        SKU
                      </label>
                      <input
                        id="sku"
                        type="text"
                        className="form-control text-uppercase"
                        placeholder="Cari SKU..."
                        onChange={handleChange}
                        value={tempFilters.sku}
                      />
                    </div>
                    <div className="col-lg-2 col-md-6 col-sm-12 mb-2">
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
                    <div className="col-lg-2 col-md-6 col-sm-12 mb-2">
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
                onChangePage={(page) => fetchItems(page, perPage, filters)}
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);
                  fetchItems(page, newPerPage, filters);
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
