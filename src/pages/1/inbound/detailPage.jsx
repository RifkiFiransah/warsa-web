import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

const DetailPage = ({ detailId, handleBackClick }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    batch_number: "",
    supplier_name: "",
    doc_photo_url: null,
    created_at: "",
  });
  const [transactions, setTransactions] = useState([]);
  
  const [showModal, setShowModal] = useState(false);
  const [modalImage, setModalImage] = useState(null);

  const fetchInbound = useCallback(async () => {
    let loadingTimeout;
    let loadingShown = false;
    try {
      loadingTimeout = setTimeout(() => {
        loadingShown = true;
        Swal.fire({
          title: "Mohon tunggu...",
          text: "Sedang memuat data",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });
      }, 1000);

      const response = await axios.post(
        `${API_BASE_URL}/inbound-batch/filtered`,
        { id: [detailId], page: 1, perPage: 1 },
        { headers: { Authorization: token } },
      );

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      if (response.data.data && response.data.data.length > 0) {
        setFormData(response.data.data[0]);
      }
    } catch (error) {
      console.error("Error fetching inbound data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  }, [API_BASE_URL, token, detailId, navigate]);

  const fetchTransactions = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/stock-transaction/filtered`,
        { batch_id: detailId, page: 1, perPage: 100 },
        { headers: { Authorization: token } },
      );

      if (response.data.data) {
        setTransactions(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  }, [API_BASE_URL, token, detailId]);

  useEffect(() => {
    fetchInbound();
    fetchTransactions();
  }, [fetchInbound, fetchTransactions]);

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Apakah Anda Yakin?",
      text: "Dokumen penerimaan ini akan dihapus. Lanjutkan?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      try {
        Swal.fire({
          title: "Menghapus...",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });

        await axios.delete(`${API_BASE_URL}/inbound/${detailId}`, {
          headers: { Authorization: token },
        });

        Swal.fire({
          title: "Terhapus!",
          text: "Dokumen berhasil dihapus.",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        }).then(() => handleBackClick());
      } catch (error) {
        console.error("Error deleting data:", error);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menghapus data.",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    }
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Detail Barang Masuk (Inbound)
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
            onClick={handleBackClick}
          >
            disini
          </button>{" "}
          untuk kembali ke daftar Barang Masuk.
        </div>
      </div>

      {/* Info Card Dokumen */}
      <div className="col-md-4 mb-3">
        <label className="form-label">Nomor Dokumen/PO</label>
        <input
          type="text"
          className="form-control fw-bold"
          value={formData.batch_number || ""}
          disabled
        />
      </div>
      <div className="col-md-4 mb-3">
        <label className="form-label">Supplier</label>
        <input
          type="text"
          className="form-control"
          value={formData.supplier_name || ""}
          disabled
        />
      </div>
      <div className="col-md-4 mb-3">
        <label className="form-label">Tanggal Buat</label>
        <input
          type="text"
          className="form-control"
          value={
            formData.created_at
              ? format(new Date(formData.created_at), "dd MMMM yyyy HH:mm", {
                  locale: localeId,
                })
              : "-"
          }
          disabled
        />
      </div>

      {/* Accordion Lihat Foto Nota */}
      <div className="col-lg-12 mb-4 mt-3">
        <div className="accordion" id="accordionPreview">
          <div className="accordion-item card">
            <h2 className="accordion-header" id="headingPreview">
              <button
                className="accordion-button collapsed"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#collapsePreview"
                aria-expanded="false"
                aria-controls="collapsePreview"
              >
                <i className="bx bx-file-blank me-2"></i> Lihat Foto Nota /
                Surat Jalan
              </button>
            </h2>
            <div
              id="collapsePreview"
              className="accordion-collapse collapse"
              data-bs-parent="#accordionPreview"
            >
              <div className="accordion-body text-center pt-3">
                {formData.doc_photo_url ? (
                  <img
                    src={`${FILE_BASE_URL}${formData.doc_photo_url}`}
                    alt="Nota"
                    className="img-fluid rounded border p-1"
                    style={{ maxHeight: "400px", objectFit: "contain" }}
                  />
                ) : (
                  <div
                    className="d-flex justify-content-center align-items-center bg-light border border-dashed rounded"
                    style={{ height: "150px" }}
                  >
                    <span className="text-muted">
                      Tidak ada lampiran foto nota
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3 mt-2">
        <button className="btn btn-danger w-100" onClick={handleDelete}>
          HAPUS DOKUMEN
        </button>
      </div>

      {/* TBD: Tabel List Barang Yang Discan */}
      <div className="col-lg-12 mb-3">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">
              Daftar Barang Diterima (Scan Mobile)
            </span>
          </div>
        </div>
      </div>
      <div className="col-lg-12 mb-4">
        {transactions.length > 0 ? (
          <div className="table-responsive text-nowrap">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Barang</th>
                  <th>Qty</th>
                  <th>Lokasi Rak</th>
                  <th>Penerima (Staf)</th>
                  <th>Waktu Scan</th>
                  <th>Bukti Foto</th>
                </tr>
              </thead>
              <tbody className="table-border-bottom-0">
                {transactions.map((trx, idx) => (
                  <tr key={trx.id}>
                    <td>{idx + 1}</td>
                    <td>
                      <strong>{trx.item_name}</strong>
                      {trx.unique_qr_code && (
                        <div className="text-muted small">
                          QR: {trx.unique_qr_code}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="badge bg-label-success">
                        +{trx.quantity}
                      </span>
                    </td>
                    <td>{trx.rack_code || "-"}</td>
                    <td>{trx.user_name || "-"}</td>
                    <td>
                      {format(new Date(trx.created_at), "dd MMM yyyy HH:mm", {
                        locale: localeId,
                      })}
                    </td>
                    <td>
                      {trx.photo_evidence_url ? (
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => {
                            setModalImage(`${FILE_BASE_URL}${trx.photo_evidence_url}`);
                            setShowModal(true);
                          }}
                        >
                          <i className="bx bx-image-alt me-1"></i> Lihat
                        </button>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-5">
            <i className="bx bx-barcode-reader fs-1 text-muted mb-3"></i>
            <h6 className="text-muted">
              Gunakan Aplikasi Mobile Gudang untuk melakukan Scan QR / Input
              Kuantitas Barang yang masuk untuk dokumen ini.
            </h6>
            <p className="mb-0 text-secondary small">
              (Riwayat barang yang masuk ke dokumen ini akan muncul di sini
              otomatis)
            </p>
          </div>
        )}
      </div>

      {/* Modal View Image */}
      {showModal && (
        <div
          className="modal fade show"
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Bukti Foto Scan</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body text-center">
                {modalImage && (
                  <img
                    src={modalImage}
                    alt="Bukti Scan"
                    className="img-fluid rounded"
                    style={{ maxHeight: "70vh", objectFit: "contain" }}
                  />
                )}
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
