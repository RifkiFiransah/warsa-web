import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import DataTable from "react-data-table-component";
import Swal from "sweetalert2";
import QRCode from "qrcode";

const DetailPage = ({ detailId, handleBackClick }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
  const token = localStorage.getItem("token");

  const [data, setData] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [itemName, setItemName] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [qrUrl, setQrUrl] = useState("");

  const fetchDetail = useCallback(
    async (page = 1, perPageLimit = 10) => {
      if (!detailId) return;
      try {
        setLoading(true);
        const response = await axios.post(
          `${API_BASE_URL}/item-unit/filtered`,
          { item_id: detailId, page, perPage: perPageLimit },
          { headers: { Authorization: token } },
        );

        setData(response.data.data || []);
        setTotalRows(response.data.total || 0);
        setCurrentPage(page);

        if (response.data.data && response.data.data.length > 0) {
          setItemName(response.data.data[0].item_name);
        }
      } catch (error) {
        console.error("Error fetching detail data:", error);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat memuat detail unit",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
      } finally {
        setLoading(false);
      }
    },
    [API_BASE_URL, token, detailId],
  );

  useEffect(() => {
    fetchDetail(1, perPage);
  }, [fetchDetail, perPage]);

  const handleOpenModal = (row) => {
    setModalData(row);
    if (row.unique_qr_code) {
      QRCode.toDataURL(row.unique_qr_code, { width: 300, margin: 2 })
        .then((url) => {
          setQrUrl(url);
          setShowModal(true);
        })
        .catch((err) => console.error("Error generating QR:", err));
    } else {
      setQrUrl("");
      setShowModal(true);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setModalData(null);
    setQrUrl("");
  };

  const columns = [
    {
      name: "No",
      width: "70px",
      cell: (row, index) => (currentPage - 1) * perPage + index + 1,
    },
    {
      name: "QR Code / SN Unit",
      selector: (row) => row.unique_qr_code,
      sortable: true,
      wrap: true,
      style: { fontWeight: "bold" },
    },
    {
      name: "Lokasi Gudang",
      cell: (row) =>
        row.room_name && row.rack_code
          ? `${row.room_name} - ${row.rack_code}`
          : "-",
      sortable: true,
      wrap: true,
    },
    {
      name: "Kondisi",
      selector: (row) => row.condition_name,
      cell: (row) => (
        <span className="badge bg-label-secondary">
          {row.condition_name || "-"}
        </span>
      ),
      sortable: true,
    },
    {
      name: "Status Unit",
      selector: (row) => row.status,
      cell: (row) => {
        switch (row.status) {
          case "AVAILABLE":
            return <span className="badge bg-label-success">AVAILABLE</span>;
          case "IN_USE":
            return <span className="badge bg-label-info">IN USE</span>;
          case "SCRAP":
            return <span className="badge bg-label-danger">SCRAP</span>;
          case "LOST":
            return <span className="badge bg-label-dark">LOST</span>;
          default:
            return (
              <span className="badge bg-label-secondary">{row.status}</span>
            );
        }
      },
      sortable: true,
    },
    {
      name: "QR & Foto",
      cell: (row) => (
        <button
          className="btn btn-sm btn-info"
          onClick={() => handleOpenModal(row)}
        >
          <i className="bx bx-show me-1"></i> Lihat
        </button>
      ),
      center: true,
    },
  ];

  const customStyles = {
    table: { style: { backgroundColor: "transparent" } },
    headRow: { style: { backgroundColor: "transparent" } },
    rows: {
      style: {
        backgroundColor: "transparent",
        "&:hover": { backgroundColor: "rgba(255,255,255,0.05)" },
      },
    },
    pagination: {
      style: {
        backgroundColor: "transparent",
        borderTop: "none",
      },
      pageButtonsStyle: {
        backgroundColor: "transparent",
        fill: "currentColor",
        "&:hover": { backgroundColor: "rgba(255,255,255,0.1)" },
      },
    },
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Detail List Unit:{" "}
                <span className="text-primary">{itemName || "Loading..."}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="col-lg-12 mb-3">
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          <i className="bx bx-arrow-back me-1"></i> Kembali ke Data Inventory
        </button>
      </div>

      <div className="col-lg-12 mt-2">
        <DataTable
          columns={columns}
          data={data}
          pagination
          paginationServer
          paginationTotalRows={totalRows}
          paginationPerPage={perPage}
          progressPending={loading}
          highlightOnHover
          responsive
          customStyles={customStyles}
          onChangePage={(page) => fetchDetail(page, perPage)}
          onChangeRowsPerPage={(newPerPage, page) => {
            setPerPage(newPerPage);
            fetchDetail(page, newPerPage);
          }}
          progressComponent={
            <div className="py-3 text-center w-100 text-muted">
              Memuat data...
            </div>
          }
        />
      </div>

      {/* Modal QR & Foto */}
      {showModal && modalData && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={handleCloseModal}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">QR Code & Foto Terakhir</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleCloseModal}
                ></button>
              </div>
              <div className="modal-body text-center">
                <div className="row">
                  <div className="col-12 mb-3">
                    <h6 className="fw-bold">QR Code / SN Unit</h6>
                    <p className="mb-2">{modalData.unique_qr_code || "-"}</p>
                    {qrUrl ? (
                      <img
                        src={qrUrl}
                        alt="QR Code"
                        className="img-fluid rounded border p-1"
                        style={{ maxHeight: "200px", objectFit: "contain" }}
                      />
                    ) : (
                      <div className="text-muted">Tidak ada QR Code</div>
                    )}
                  </div>
                  <div className="col-12">
                    <h6 className="fw-bold">Foto Terakhir (Evidence)</h6>
                    {modalData.latest_photo_url ? (
                      <img
                        src={`${FILE_BASE_URL}${modalData.latest_photo_url}`}
                        alt="Foto Evidence"
                        className="img-fluid rounded border p-1"
                        style={{ maxHeight: "300px", objectFit: "contain" }}
                      />
                    ) : (
                      <div
                        className="d-flex justify-content-center align-items-center bg-light border border-dashed rounded mx-auto"
                        style={{ height: "150px" }}
                      >
                        <span className="text-muted">Tidak ada foto</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

DetailPage.propTypes = {
  detailId: PropTypes.number.isRequired,
  handleBackClick: PropTypes.func.isRequired,
};

export default DetailPage;
