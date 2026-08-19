import axios from "axios";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import Select from "react-select";
import Swal from "sweetalert2";

const AddPage = ({ handleBackClick }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionsJenisKendaraan, setOptionsJenisKendaraan] = useState([]);

  const [formData, setFormData] = useState({
    id_jenis_kendaraan: null,
    tarif_kosongan: null,
    tarif_isi_basah: null,
    tarif_isi_kering: null,
    tarif_jam_tunggu: null,
    tarif_gaji: null,
    rasio_perkalian_1: null,
    rasio_perkalian_2: null,
    status: "Aktif",
  });

  const fetchJenisKendaraan = async () => {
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
        `${API_BASE_URL}/jeniskendaraan/filtered`,
        {
          id: [],
          jenis_kendaraan: "",
          status: ["Aktif"],
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: data.jenis_kendaraan,
      }));
      setOptionsJenisKendaraan(options);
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
    fetchJenisKendaraan();
  }, [token]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };
  const handleSave = async () => {
    if (
      !formData.id_jenis_kendaraan ||
      !formData.tarif_kosongan ||
      !formData.tarif_isi_basah ||
      !formData.tarif_isi_kering ||
      !formData.tarif_jam_tunggu ||
      !formData.tarif_gaji ||
      !formData.rasio_perkalian_1 ||
      !formData.rasio_perkalian_2
    ) {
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
      const response = await axios.post(
        `${API_BASE_URL}/rumusperhitungan`,
        formData,
        {
          headers: { Authorization: token },
        },
      );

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

  return (
    <div className="row">
      <div className="col-12">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">
              Tambah Data Rumus Perhitungan
            </span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Rumus Perhitungan.
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_jenis_kendaraan" className="form-label">
          Jenis Kendaraan
        </label>
        <Select
          id="id_jenis_kendaraan"
          options={optionsJenisKendaraan}
          value={optionsJenisKendaraan.find(
            (option) => option.value === formData.id_jenis_kendaraan,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_jenis_kendaraan: selected?.value || null,
              jenis_kendaraan: selected?.label || null,
            }));
          }}
          placeholder="Pilih Jenis Kendaraan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tarif_kosongan" className="form-label">
          Tarif Kosongan
        </label>
        <input
          type="number"
          className="form-control"
          id="tarif_kosongan"
          placeholder="0000000000000"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tarif_isi_basah" className="form-label">
          Tarif Isi Basah
        </label>
        <input
          type="number"
          className="form-control"
          id="tarif_isi_basah"
          placeholder="0000000000000"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tarif_isi_kering" className="form-label">
          Tarif Isi Kering
        </label>
        <input
          type="number"
          className="form-control"
          id="tarif_isi_kering"
          placeholder="0000000000000"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tarif_jam_tunggu" className="form-label">
          Tarif Jam Tunggu
        </label>
        <input
          type="number"
          className="form-control"
          id="tarif_jam_tunggu"
          placeholder="0000000000000"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tarif_gaji" className="form-label">
          Tarif Gaji
        </label>
        <input
          type="number"
          className="form-control"
          id="tarif_gaji"
          placeholder="0000000000000"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="rasio_perkalian_1" className="form-label">
          Rasio Perkalian 1
        </label>
        <input
          type="number"
          className="form-control"
          id="rasio_perkalian_1"
          placeholder="0000000000000"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="rasio_perkalian_2" className="form-label">
          Rasio Perkalian 2
        </label>
        <input
          type="number"
          className="form-control"
          id="rasio_perkalian_2"
          placeholder="0000000000000"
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
