import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import PropTypes from "prop-types";

const AddPage = ({ handleBackClick, handlePageChange }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    vehicle_id: "",
    requester_name: "",
    req_doc: null,
  });

  const handleChange = (e) => {
    const { id, value, type, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: type === "file" ? files[0] : value,
    }));
  };

  const handleSave = async () => {
    if (!formData.vehicle_id || !formData.requester_name) {
      Swal.fire({
        title: "Peringatan",
        text: "Plat Kendaraan dan Nama Peminta wajib diisi!",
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
          text: "Sedang memproses permintaan",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });
      }, 1000);

      const payload = new FormData();
      payload.append("vehicle_id", formData.vehicle_id);
      payload.append("requester_name", formData.requester_name);
      if (formData.req_doc) payload.append("image", formData.req_doc);

      const response = await axios.post(
        `${API_BASE_URL}/exchange-request`,
        payload,
        {
          headers: {
            Authorization: token,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Dokumen permintaan berhasil dibuat",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handlePageChange({ id: response.data.data.id }));
    } catch (error) {
      console.error("Error save data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menyimpan dokumen",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  return (
    <div className="row">
      <div className="col-12">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">
              Buat Permintaan Barang (SPK)
            </span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke daftar Permintaan Barang.
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="vehicle_id" className="form-label">
          Nopol Kendaraan <span className="text-danger">*</span>
        </label>
        <input
          type="text"
          className="form-control"
          id="vehicle_id"
          placeholder="CONTOH: B 1234 ABC"
          onChange={handleChange}
          value={formData.vehicle_id}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="requester_name" className="form-label">
          Nama Peminta <span className="text-danger">*</span>
        </label>
        <input
          type="text"
          className="form-control"
          id="requester_name"
          placeholder="CONTOH: BUDI MEKANIK"
          onChange={handleChange}
          value={formData.requester_name}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="req_doc" className="form-label">
          Foto SPK / Memo Permintaan (Opsional)
        </label>
        <input
          type="file"
          className="form-control"
          id="req_doc"
          accept="image/*"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-4 col-sm-12 mb-3">
        <label className="form-label">Proses</label>
        <button className="btn btn-primary w-100" onClick={handleSave}>
          SIMPAN DOKUMEN
        </button>
      </div>
    </div>
  );
};
AddPage.propTypes = {
  handleBackClick: PropTypes.func.isRequired,
  handlePageChange: PropTypes.func.isRequired,
};
export default AddPage;
