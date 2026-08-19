import axios from "axios";
import PropTypes from "prop-types";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const AddPage = ({ handleBackClick, handlePageChange }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const id_user = localStorage.getItem("id_user");

  const [formData, setFormData] = useState({
    batch_number: "",
    supplier_name: "",
    doc_photo: null,
  });

  const handleChange = (e) => {
    const { id, value, type, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: type === "file" ? files[0] : value,
    }));
  };

  const handleSave = async () => {
    if (!formData.batch_number || !formData.supplier_name) {
      Swal.fire({
        title: "Peringatan",
        text: "Nomor Batch dan Nama Supplier wajib diisi!",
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
          text: "Sedang memproses dokumen penerimaan",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });
      }, 1000);

      const payload = new FormData();
      payload.append("batch_number", formData.batch_number);
      payload.append("supplier_name", formData.supplier_name);
      payload.append("created_by", id_user);
      if (formData.doc_photo) payload.append("image", formData.doc_photo);

      const response = await axios.post(
        `${API_BASE_URL}/inbound-batch`,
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
        text: "Dokumen penerimaan berhasil dibuat",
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
              Buat Dokumen Barang Masuk
            </span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke daftar Barang Masuk.
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="batch_number" className="form-label">
          Nomor Batch / Dokumen / PO <span className="text-danger">*</span>
        </label>
        <input
          type="text"
          className="form-control"
          id="batch_number"
          placeholder="CONTOH: PO-2023-10-001"
          onChange={handleChange}
          value={formData.batch_number}
        />
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="supplier_name" className="form-label">
          Nama Supplier <span className="text-danger">*</span>
        </label>
        <input
          type="text"
          className="form-control"
          id="supplier_name"
          placeholder="CONTOH: PT BINTANG SPAREPART"
          onChange={handleChange}
          value={formData.supplier_name}
        />
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="doc_photo" className="form-label">
          Foto Nota / Surat Jalan (Opsional)
        </label>
        <input
          type="file"
          className="form-control"
          id="doc_photo"
          accept="image/*"
          onChange={handleChange}
        />
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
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
