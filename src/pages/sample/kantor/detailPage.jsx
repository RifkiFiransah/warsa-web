import axios from "axios";
import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import Select from "react-select";

const DetailPage = ({ detailId, handleBackClick }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const statusOptions = [
    { value: "Aktif", label: "AKTIF" },
    { value: "Tidak Aktif", label: "TIDAK AKTIF" },
  ];

  const [formData, setFormData] = useState({
    kantor: "",
    alamat: "",
    status: "",
  });

  const fetchKantor = async (id, kantor, alamat) => {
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
        `${API_BASE_URL}/kantor/filtered`,
        {
          id,
          kantor,
          alamat,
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
    const id = [detailId];
    fetchKantor(id);
  }, [token, detailId]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };
  const handleSave = async () => {
    if (!formData.kantor || !formData.alamat) {
      Swal.fire({
        title: "Peringatan",
        text: "Data Jenis Pekerjaan dan Deskripsi tidak boleh kosong",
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
        `${API_BASE_URL}/kantor/${detailId}`,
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
              <span className="menu-header-text fs-6">Detail Data Kantor</span>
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
          untuk kembali ke menu utama Kantor.
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="kantor" className="form-label">
          Kantor
        </label>
        <input
          type="text"
          className="form-control"
          id="kantor"
          placeholder="Kantor"
          value={formData.kantor || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="alamat" className="form-label">
          Alamat
        </label>
        <input
          type="text"
          className="form-control"
          id="alamat"
          placeholder="Alamat"
          value={formData.alamat || ""}
          onChange={handleChange}
        />
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="status" className="form-label">
          Status
        </label>
        <Select
          id="status"
          name="status"
          options={statusOptions}
          value={
            statusOptions.find((option) => option.value === formData.status) ||
            statusOptions[0]
          }
          onChange={(selectedOption) => {
            setFormData((prev) => ({ ...prev, status: selectedOption.value }));
          }}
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
