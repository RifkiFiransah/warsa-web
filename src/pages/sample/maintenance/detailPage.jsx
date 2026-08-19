import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import Select from "react-select";

const DetailPage = ({ detailId, handleBackClick }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionsPetugas, setOptionsPetugas] = useState([]);
  const [optionsJenisMaintenance, setOptionsJenisMaintenance] = useState([]);
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [data, setData] = useState([]);
  const [formData, setFormData] = useState({
    id_petugas_maintenance: [],
    id_kantor: [],
    id_jenis_maintenance: "",
    tanggal_maintenance: "",
    status: "Aktif",
  });

  const statusOptions = [
    { value: "Aktif", label: "AKTIF" },
    { value: "Tidak Aktif", label: "TIDAK AKTIF" },
  ];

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
            Swal.showLoading();
          },
        });
      }, 1000);
      const response = await axios.post(
        `${API_BASE_URL}/kantor/filtered`,
        {
          id,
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
          id,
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
          id,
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
  const fetchMaintenance = async (
    id,
    id_petugas_maintenance = [],
    id_kantor = [],
    id_jenis_maintenance = [],
    tanggal_maintenance = "",
    status = [],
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
        `${API_BASE_URL}/maintenance/filtered`,
        {
          id,
          id_petugas_maintenance,
          id_kantor,
          id_jenis_maintenance,
          tanggal_maintenance,
          status,
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      setData(response.data.data);
      const item = response.data.data[0];

      setFormData({
        id_jenis_maintenance: item.jenis_maintenance?.id || null,
        id_kantor: item.kantor?.id || null,
        id_petugas_maintenance: item.petugas_maintenance?.id || null,
        tanggal_maintenance: item.tanggal_maintenance,
        status: item.status,
      });
    } catch (error) {
      console.error("Error fetching:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  useEffect(() => {
    fetchKantor([], "", ["Aktif"]);
    fetchJenisMaintenance([], "", ["Aktif"]);
    fetchPetugasMaintenance([], [], [], "");
    fetchMaintenance([detailId]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, detailId]);

  // useEffect(() => {
  //   if (!formData.id_jenis_maintenance) return;
  //   fetchMaintenance([], [formData.id_jenis_maintenance], [], ["Aktif"]);
  //   if (!formData.id_kantor) return;
  //   fetchMaintenance([], [], [formData.id_kantor], ["Aktif"]);
  //   if (!formData.id_petugas_maintenance) return;
  //   fetchMaintenance([], [], [], [formData.id_petugas_maintenance], ["Aktif"]);
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [formData.id_jenis_maintenance]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  // eslint-disable-next-line no-unused-vars
  const handleDeleteMaintenance = async (item) => {
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: `Apakah data Detail Sparepart akan dihapus?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    });
    if (result.isConfirmed) {
      let loadingTimeout;
      let loadingShown = false;
      const dataDetailSparepart = { status: "Tidak Aktif" };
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
          `${API_BASE_URL}/itemsparepart/update/${item.id}`,
          dataDetailSparepart,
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
          text: "Data berhasil dihapus",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
        setData([]);
        await fetchMaintenance([detailId]);
      } catch (error) {
        console.error("Error update data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menghapus data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    }
  };

  const handleSave = async () => {
    if (
      !formData.id_jenis_maintenance ||
      !formData.id_kantor ||
      !formData.id_petugas_maintenance ||
      !formData.tanggal_maintenance ||
      !formData.status
    ) {
      Swal.fire({
        title: "Peringatan",
        text: "Data Maintenance dan Kantor tidak boleh kosong",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }
    console.log("formData", formData);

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

      const url = detailId
        ? `${API_BASE_URL}/maintenance/${detailId}`
        : `${API_BASE_URL}/maintenance`;

      const method = detailId ? "put" : "post";

      await axios({
        method,
        url,
        data: formData,
        headers: {
          Authorization: token,
        },
      });

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: detailId
          ? "Data Maintenance berhasil diperbarui"
          : "Data Maintenance berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handleBackClick());
    } catch (error) {
      console.error("Error Maintenance Data", error);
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

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Detail Data Maintenance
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
          untuk kembali ke menu utama Maintenance.
        </div>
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
          value={formData.tanggal_maintenance || ""}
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
