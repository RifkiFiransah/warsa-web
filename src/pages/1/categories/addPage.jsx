import axios from "axios";
import PropTypes from "prop-types";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const AddPage = ({ handleBackClick, handlePageChange }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    name: "",
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    if (!formData.name) {
      Swal.fire({
        title: "Peringatan",
        text: "Nama kategori tidak boleh kosong",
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

      const response = await axios.post(`${API_BASE_URL}/category`, formData, {
        headers: {
          Authorization: token,
        },
      });

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil ditambahkan",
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
        text: "Terjadi kesalahan saat menambahkan data",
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
              Tambah Kategori Barang
            </span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Kategori.
      </div>

      <div className="col-lg-9 col-md-9 col-sm-12 mb-3">
        <label htmlFor="name" className="form-label">
          Nama Kategori
        </label>
        <input
          type="text"
          className="form-control text-uppercase"
          id="name"
          placeholder="CONTOH: BAN, OLI, SPAREPART"
          onChange={handleChange}
          value={formData.name}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3 mt-2">
        <label htmlFor="proses" className="form-label">
          Proses
        </label>
        <button className="btn btn-primary w-100" onClick={handleSave}>
          SIMPAN DATA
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
