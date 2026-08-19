import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import Select from "react-select";

const DetailPage = ({ detailId, handleBackClick }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
  const token = localStorage.getItem("token");

  const optionsStatus = [
    { value: "Aktif", label: "AKTIF" },
    { value: "Tidak Aktif", label: "TIDAK AKTIF" },
  ];

  const [formData, setFormData] = useState({
    jenis_pembayaran: "",
    deskripsi: "",
    status: [],
  });

  const fetchJenisPembayaran = async (id, jenis_pembayaran, status) => {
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
        `${API_BASE_URL}/jenispembayaran/filtered`,
        {
          id,
          jenis_pembayaran,
          status
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      setFormData(response.data.data[0]);
    } catch (error) {
      console.error("Error fetching data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
    }
  };

  useEffect(() => {
    const jenis_pembayaran = "";
    const id = [detailId];
    fetchJenisPembayaran(id, jenis_pembayaran, status);
  }, [token, detailId]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    if (!formData.jenis_pembayaran || !formData.deskripsi || !formData.status) {
      Swal.fire({
        title: "Peringatan",
        text: "Data Jenis Pembayaran, Deskripsi, dan Status tidak boleh kosong",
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

      const response = await axios.put(
        `${API_BASE_URL}/jenispembayaran/${detailId}`,
        formData,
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
        text: "Data berhasil diubah",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handleBackClick());
    } catch (error) {
      console.error("Error update data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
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
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Detail Data Jenis Pembayaran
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
          untuk kembali ke menu utama Jenis Pembayaran.
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="jenis_pembayaran" className="form-label">
          Jenis Pembayaran
        </label>
        <input
          type="text"
          className="form-control"
          id="jenis_pembayaran"
          placeholder="Jenis Pembayaran"
          value={formData.jenis_pembayaran || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-6 col-md-3 col-sm-12 mb-3">
        <label htmlFor="deskripsi" className="form-label">
          Deskripsi
        </label>
        <input
          type="text"
          className="form-control"
          id="deskripsi"
          placeholder="Deskripsi"
          value={formData.deskripsi || ""}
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
        <label htmlFor="preview" className="form-label">
          Proses
        </label>
        <button className="btn btn-primary w-100" onClick={handleSave}>
          SIMPAN DATA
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
