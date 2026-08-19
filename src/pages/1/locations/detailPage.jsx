import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import QRCode from "qrcode";

const DetailPage = ({ detailId, handleBackClick }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    room_name: "",
    rack_code: "",
  });

  const [qrCodeUrl, setQrCodeUrl] = useState("");

  useEffect(() => {
    if (formData.rack_code) {
      QRCode.toDataURL(formData.rack_code, { width: 300, margin: 2 })
        .then((url) => setQrCodeUrl(url))
        .catch((err) => console.error("Error generating QR:", err));
    } else {
      setQrCodeUrl("");
    }
  }, [formData.rack_code]);

  const fetchLocation = useCallback(async () => {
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
        `${API_BASE_URL}/location/filtered`,
        {
          id: [detailId],
          page: 1,
          perPage: 1,
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      if (response.data.data && response.data.data.length > 0) {
        setFormData(response.data.data[0]);
      }
    } catch (error) {
      console.error("Error fetching location:", error);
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

  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    if (!formData.rack_code) {
      Swal.fire({
        title: "Peringatan",
        text: "Kode rak wajib diisi",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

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

      await axios.put(
        `${API_BASE_URL}/location/${detailId}`,
        { room_name: formData.room_name, rack_code: formData.rack_code },
        {
          headers: {
            Authorization: token,
          },
        },
      );

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil diperbarui",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handleBackClick());
    } catch (error) {
      console.error("Error updating data", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menyimpan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Apakah Anda Yakin?",
      text: "Data lokasi/rak ini akan dihapus secara permanen!",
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

        await axios.delete(`${API_BASE_URL}/location/${detailId}`, {
          headers: { Authorization: token },
        });

        Swal.fire({
          title: "Terhapus!",
          text: "Lokasi berhasil dihapus.",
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

  const handleDownloadQR = () => {
    if (!qrCodeUrl) return;
    const link = document.createElement("a");
    link.href = qrCodeUrl;
    link.download = `QR_RAK_${formData.rack_code || "Gudang"}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Detail Lokasi / Rak Gudang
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
          untuk kembali ke menu utama Lokasi Gudang.
        </div>
      </div>

      <div className="col-lg-6 col-md-6 col-sm-12 mb-3">
        <label htmlFor="room_name" className="form-label">
          Nama Ruangan
        </label>
        <input
          type="text"
          className="form-control"
          id="room_name"
          placeholder="NAMA RUANGAN"
          value={formData.room_name || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-6 col-md-6 col-sm-12 mb-3">
        <label htmlFor="rack_code" className="form-label">
          Kode Rak
        </label>
        <input
          type="text"
          className="form-control"
          id="rack_code"
          placeholder="KODE RAK"
          value={formData.rack_code || ""}
          onChange={handleChange}
        />
      </div>

      {/* Accordion Preview QR Code */}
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
                <i className="bx bx-qr-scan me-2"></i> Lihat QR Code Rak
              </button>
            </h2>
            <div
              id="collapsePreview"
              className="accordion-collapse collapse"
              aria-labelledby="headingPreview"
              data-bs-parent="#accordionPreview"
            >
              <div className="accordion-body text-center pt-3">
                <h6 className="mb-2">QR Code (Kode Rak)</h6>
                <div
                  className="d-flex justify-content-center align-items-center bg-light border border-dashed rounded mx-auto"
                  style={{ height: "250px", maxWidth: "250px" }}
                >
                  {qrCodeUrl ? (
                    <img
                      src={qrCodeUrl}
                      alt="QR Code Rak"
                      className="img-fluid rounded"
                      style={{ maxHeight: "200px" }}
                    />
                  ) : formData.rack_code ? (
                    <span className="text-muted">Memuat QR...</span>
                  ) : (
                    <span className="text-muted">Kode Rak belum diatur</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3 mt-3">
        <button className="btn btn-primary w-100" onClick={handleSave}>
          SIMPAN PERUBAHAN
        </button>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3 mt-3">
        <button className="btn btn-danger w-100" onClick={handleDelete}>
          HAPUS DATA
        </button>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3 mt-3">
        <button
          className="btn btn-success w-100"
          onClick={handleDownloadQR}
          disabled={!qrCodeUrl}
        >
          DOWNLOAD QR
        </button>
      </div>
    </div>
  );
};

DetailPage.propTypes = {
  detailId: PropTypes.number.isRequired,
  handleBackClick: PropTypes.func.isRequired,
};

export default DetailPage;
