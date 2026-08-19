import axios from "axios";
import PropTypes from "prop-types";
import { useState } from "react";
import Swal from "sweetalert2";
import Select from "react-select";

const AddPage = ({ handleBackClick }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    vendor: "",
    penanggung_jawab: "",
    telpon: "",
    status: "",
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };
  const handleSave = async () => {
    if (!formData.vendor || !formData.penanggung_jawab || !formData.telpon || !formData.status) {
      Swal.fire({
        title: "Peringatan",
        text: "Data tidak boleh kosong",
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
      const response = await axios.post(`${API_BASE_URL}/vendor`, formData, {
        headers: { Authorization: token },
      });

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(handleBackClick);
    } catch (error) {
      console.error("Error save data:", error);

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text:
          error?.response?.data?.message ||
          "Terjadi kesalahan saat menambahkan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const optionsStatus = [
    { value: "Aktif", label: "AKTIF" },
    { value: "Tidak Aktif", label: "TIDAK AKTIF" },
  ];
  return (
    <div className="row">
      <div className="col-12">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">Tambah Data Vendor</span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Vendor.
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="vendor" className="form-label">
          VENDOR
        </label>
        <input
          type="text"
          className="form-control"
          id="vendor"
          placeholder="Vendor"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="penanggung_jawab" className="form-label">
          Penanggung Jawab
        </label>
        <input
          type="text"
          className="form-control"
          id="penanggung_jawab"
          placeholder="Penanggung Jawab"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="telpon" className="form-label">
          Telpon
        </label>
        <input
          type="number"
          className="form-control"
          id="telpon"
          placeholder=""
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
          value={optionsStatus.find((opt) => opt.value === formData.status)}
          onChange={(selectedOption) =>
            setFormData({
              ...formData,
              status: selectedOption ? selectedOption.value : "",
            })
          }
          placeholder="Pilih Status"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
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
};
export default AddPage;
