import axios from "axios";
import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import Swal from "sweetalert2";

const AddPage = ({ handleBackClick, handlePageChange }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionsJenisPekerjaan, setOptionsJenisPekerjaan] = useState([]);
  const [optionsMitra, setOptionsMitra] = useState([]);
  const [optionsKantor, setOptionsKantor] = useState([]);
  const optionsSatuan = [
    { value: "Ritase", label: "Ritase" },
    { value: "Tonase", label: "Tonase" },
    { value: "Project", label: "Project" },
  ];

  const [formData, setFormData] = useState({
    id_jenis_pekerjaan: null,
    id_mitra: null,
    id_kantor: null,
    nama_pekerjaan: "",
    tanggal_mulai: null,
    estimasi_tanggal_selesai: null,
    tanggal_selesai: null,
    deskripsi: "",
    file_spk: null,
    path_spk: null,
    nomor_spk: null,
    satuan: null,
    harga_satuan: null,
    nominal: null,
    total_tonase: null,
    status: "",
    nama_mitra: "",
    nama_kantor: "",
    jenis_pekerjaan: "",
  });

  const fetchJenisPekerjaan = useCallback(
    async (id, jenis_pekerjaan, status) => {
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
          `${API_BASE_URL}/jenispekerjaan/filtered`,
          {
            id,
            jenis_pekerjaan,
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
          label: data.jenis_pekerjaan,
        }));
        setOptionsJenisPekerjaan(options);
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
    },
    [API_BASE_URL, token, navigate],
  );
  const fetchMitra = useCallback(
    async (id, mitra, penanggung_jawab, telpon, status) => {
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
          `${API_BASE_URL}/mitra/filtered`,
          {
            id,
            mitra,
            penanggung_jawab,
            telpon,
            status,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.mitra,
        }));
        setOptionsMitra(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        if (error.response?.status === 404) {
          setOptionsMitra([]);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );
  const fetchKantor = useCallback(
    async (id, kantor, alamat, status) => {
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
            status,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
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
        if (error.response?.status === 404) {
          setOptionsMitra([]);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  useEffect(() => {
    fetchJenisPekerjaan([], "", []);
    fetchMitra([], "", "", "", []);
    fetchKantor([], "", "", []);
  }, [fetchJenisPekerjaan, fetchMitra, fetchKantor]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    const requiredFields = [
      "id_jenis_pekerjaan",
      "id_mitra",
      "id_kantor",
      "nama_pekerjaan",
      "tanggal_mulai",
      "estimasi_tanggal_selesai",
      "tanggal_selesai",
      "deskripsi",
      "satuan",
      "harga_satuan",
      "total_tonase",
      "nominal",
    ];

    if (requiredFields.some((field) => !formData[field])) {
      Swal.fire({
        title: "Peringatan",
        text: "Data tidak boleh kosong",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    const payload = new FormData();
    payload.append("id_jenis_pekerjaan", formData.id_jenis_pekerjaan);
    payload.append("jenis_pekerjaan", formData.jenis_pekerjaan);
    payload.append("id_mitra", formData.id_mitra);
    payload.append("nama_mitra", formData.nama_mitra);
    payload.append("id_kantor", formData.id_kantor);
    payload.append("nama_kantor", formData.nama_kantor);
    payload.append("nama_pekerjaan", formData.nama_pekerjaan);
    payload.append("tanggal_mulai", formData.tanggal_mulai);
    payload.append(
      "estimasi_tanggal_selesai",
      formData.estimasi_tanggal_selesai,
    );
    payload.append("tanggal_selesai", formData.tanggal_selesai);
    payload.append("deskripsi", formData.deskripsi);
    payload.append("satuan", formData.satuan);
    payload.append("harga_satuan", formData.harga_satuan);
    payload.append("total_tonase", formData.total_tonase);
    payload.append("nominal", formData.nominal);
    payload.append("nomor_spk", formData.nomor_spk);
    if (formData.file_spk) payload.append("file_spk", formData.file_spk);
    payload.append("status", "On Going");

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

      const response = await axios.post(`${API_BASE_URL}/pekerjaan`, payload, {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });

      console.log(response.data.result);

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
      console.error("Error create data:", error);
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
            <span className="menu-header-text fs-6">Tambah Data Working </span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Pekerjaan.
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_jenis_pekerjaan" className="form-label">
          Jenis Pekerjaan
        </label>
        <Select
          id="id_jenis_pekerjaan"
          options={optionsJenisPekerjaan}
          value={optionsJenisPekerjaan.find(
            (option) => option.value === formData.id_jenis_pekerjaan,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_jenis_pekerjaan: selected?.value || null,
              jenis_pekerjaan: selected?.label || null,
            }));
          }}
          placeholder="Pilih Pekerjaan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_mitra" className="form-label">
          Mitra
        </label>
        <Select
          id="id_mitra"
          options={optionsMitra}
          value={optionsMitra.find(
            (option) => option.value === formData.id_mitra,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_mitra: selected?.value || null,
              nama_mitra: selected?.label || null,
            }));
          }}
          placeholder="Pilih Pekerjaan"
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
              nama_kantor: selected?.label || null,
            }));
          }}
          placeholder="Pilih Pekerjaan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nama_pekerjaan" className="form-label">
          Nama Pekerjaan
        </label>
        <input
          type="text"
          className="form-control"
          id="nama_pekerjaan"
          placeholder="Nama Pekerjaan"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_mulai" className="form-label">
          Tanggal Mulai
        </label>
        <input
          type="date"
          className="form-control text-uppercase"
          id="tanggal_mulai"
          placeholder=""
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_selesai" className="form-label">
          Tanggal Selesai
        </label>
        <input
          type="date"
          className="form-control text-uppercase"
          id="tanggal_selesai"
          placeholder=""
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="estimasi_tanggal_selesai" className="form-label">
          Estimasi Tanggal Selesai
        </label>
        <input
          type="date"
          className="form-control text-uppercase"
          id="estimasi_tanggal_selesai"
          placeholder=""
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="deskripsi" className="form-label">
          Deskripsi
        </label>
        <input
          type="text"
          className="form-control"
          id="deskripsi"
          placeholder=""
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nomor_spk" className="form-label">
          Nomor SPK
        </label>
        <input
          type="text"
          className="form-control"
          id="nomor_spk"
          placeholder="Nomor SPK"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="file_spk" className="form-label">
          File SPK
        </label>
        <input
          type="file"
          className="form-control"
          id="file_spk"
          onChange={(e) => {
            const file = e.target.files[0];
            setFormData((prev) => ({ ...prev, file_spk: file }));
          }}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="satuan" className="form-label">
          Satuan Pekerjaan
        </label>
        <Select
          id="satuan"
          options={optionsSatuan}
          value={optionsSatuan.find(
            (option) => option.value === formData.satuan,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              satuan: selected?.value || null,
            }));
          }}
          placeholder="Pilih Sauanan Pekerjaan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="harga_satuan" className="form-label">
          Harga Satuan
        </label>
        <input
          type="number"
          className="form-control"
          id="harga_satuan"
          placeholder="0000000000"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="total_tonase" className="form-label">
          Total Tonase (kg)
        </label>
        <input
          type="number"
          className="form-control"
          id="total_tonase"
          placeholder="0000000000"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nominal" className="form-label">
          Nominal
        </label>
        <input
          type="number"
          className="form-control"
          id="nominal"
          placeholder="0000000000"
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
  handlePageChange: PropTypes.func.isRequired,
};
export default AddPage;
