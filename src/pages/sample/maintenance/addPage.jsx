import axios from "axios";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import Select from "react-select";
import Swal from "sweetalert2";

const AddPage = ({ handleBackClick, handlePageChange }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionsPetugas, setOptionsPetugas] = useState([]);
  const [optionsJenisMaintenance, setOptionsJenisMaintenance] = useState([]);
  const [optionsKantor, setOptionsKantor] = useState([]);

  const [formData, setFormData] = useState({
    id_petugas_maintenance: [],
    id_kantor: [],
    id_jenis_maintenance: "",
    tanggal_maintenance: "",
    status: "Aktif",
  });

  const fetchKantor = async (id, kantor, status) => {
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
            ``;
            Swal.showLoading();
          },
        });
      }, 1000);
      const response = await axios.post(
        `${API_BASE_URL}/kantor/filtered`,
        {
          id: [],
          kantor,
          status,
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: data.kantor,
      }));
      setOptionsKantor(options);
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
        // eslint-disable-next-line no-undef
        navigate("/login");
        return;
      }
    }
  };

  const fetchJenisMaintenance = async (id, maintenance, status) => {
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
        `${API_BASE_URL}/jenismaintenance/filtered`,
        {
          id: [],
          maintenance,
          status,
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: data.maintenance,
      }));
      setOptionsJenisMaintenance(options);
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
        // eslint-disable-next-line no-undef
        navigate("/login");
        return;
      }
    }
  };

  const fetchPetugasMaintenance = async (
    id,
    id_role,
    id_kantor,
    nama_lengkap,
  ) => {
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
        `${API_BASE_URL}/nondriver/filtered`,
        {
          id: [],
          id_role,
          id_kantor,
          nama_lengkap,
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: data.nama_lengkap,
      }));
      setOptionsPetugas(options);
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
        // eslint-disable-next-line no-undef
        navigate("/login");
        return;
      }
    }
  };

  useEffect(() => {
    fetchKantor();
    fetchJenisMaintenance();
    fetchPetugasMaintenance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    if (!formData.id_jenis_maintenance || !formData.id_kantor || !formData.id_petugas_maintenance || !formData.tanggal_maintenance) {
      Swal.fire({
        title: "Peringatan",
        text: "Data Maintenance tidak boleh kosong",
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

      const response = await axios.post(
        `${API_BASE_URL}/maintenance`,
        formData,
        {
          headers: {
            Authorization: token,
          },
        },
      );

      console.log(response.data.result.id);

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handlePageChange({ id: response.data.result.id }));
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
      <div className="col-12">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">
              Tambah Data Maintenance
            </span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Maintenance.
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_jenis_maintenance" className="form-label">
          Jenis Maintenance
        </label>
        <Select
          id="id_jenis_maintenance"
          options={optionsJenisMaintenance}
          value={optionsJenisMaintenance.find(
            (option) => option.value === formData.id_jenis_maintenance,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_jenis_maintenance: selected?.value || null,
              jenis_maintenance: selected?.label || null,
            }));
          }}
          placeholder="Pilih Jenis Maintenance"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_kantor" className="form-label">
          Kantor
        </label>
        <Select
          id="id_kantor"
          options={optionsKantor}
          value={optionsKantor.find(
            (option) => option.value === formData.id_kantor,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_kantor: selected?.value || null,
              kantor: selected?.label || null,
            }));
          }}
          placeholder="Pilih Kantor"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_petugas_maintenance" className="form-label">
          Petugas Maintenance
        </label>
        <Select
          id="id_petugas_maintenance"
          options={optionsPetugas}
          value={optionsPetugas.find(
            (option) => option.value === formData.id_petugas_maintenance,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_petugas_maintenance: selected?.value || null,
              petugas_maintenance: selected?.label || null,
            }));
          }}
          placeholder="Pilih Petugas Maintenance"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_maintenance" className="form-label">
          Tanggal Maintenance
        </label>
        <input
          type="date"
          className="form-control"
          id="tanggal_maintenance"
          placeholder="Tanggal Maintenance"
          onChange={handleChange}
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
