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

  const [optionsPekerjaan, setOptionsPekerjaan] = useState([]);
  const [optionsDetailPekerjaan, setOptionsDetailPekerjaan] = useState([]);
  const [optionsDriver, setOptionsDriver] = useState([]);
  const [optionsKendaraan, setOptionsKendaraan] = useState([]);
  const [jenisPekerjaan, setJenisPekerjaan] = useState("");
  const [tarifTonase, setTarifTonase] = useState(0);

  const [formData, setFormData] = useState({
    nomor_wo: "",
    id_pekerjaan: null,
    id_detail_pekerjaan: null,
    tanggal_wo: "",
    id_driver: null,
    id_kendaraan: null,
    id_vendor: null,
    muatan: "",
    km_isi: "",
    km_kosong: "",
    gaji_driver: "",
    tol: "",
    lain_lain: "",
    keterangan_lain_lain: "",
    tonase_total: "",
    tarif_total: "",
    status_dokumen: "BELUM KEMBALI",
    status_wo: "ON GOING",
    status_pembayaran: "BELUM TRANSFER",
    status_invoice: "BELUM DITAGIHKAN",
    rute: "",
  });

  const fetchPekerjaan = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/pekerjaan/filtered`,
        { paginate: false, status: ["On Going"] },
        {
          headers: { Authorization: token },
        },
      );
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: `${data.nama_pekerjaan} (${data.nomor_spk})`,
      }));
      setOptionsPekerjaan(options);
    } catch (error) {
      console.error("Error fetching pekerjaan:", error);
      setOptionsPekerjaan([]);
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    }
  }, [API_BASE_URL, token, navigate]);

  const fetchDetailPekerjaan = useCallback(
    async (id, id_pekerjaan) => {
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
          `${API_BASE_URL}/detailpekerjaan/filtered`,
          {
            id,
            id_pekerjaan,
            paginate: false,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.deskripsi,
          jenis_pekerjaan: data.jenis_pekerjaan,
          tarif_tonase: data.tarif_tonase,
          id_vendor: data.id_vendor,
        }));
        setOptionsDetailPekerjaan(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setOptionsDetailPekerjaan([]);
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchDriver = useCallback(
    async (id, id_role, id_vendor, nama_lengkap) => {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/driver/filtered`,
          {
            id,
            id_role,
            id_vendor,
            nama_lengkap,
            paginate: false,
          },
          {
            headers: { Authorization: token },
          },
        );
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.nama_lengkap,
        }));
        setOptionsDriver(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        setOptionsDriver([]);
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchKendaraan = useCallback(
    async (id, nopol, id_jenis_kendaraan, id_vendor, status) => {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/kendaraan/filtered`,
          {
            id,
            nopol,
            id_jenis_kendaraan,
            id_vendor,
            status,
            paginate: false,
          },
          {
            headers: { Authorization: token },
          },
        );
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.nopol,
        }));
        setOptionsKendaraan(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        setOptionsKendaraan([]);
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  useEffect(() => {
    const generateWoNumber = () => {
      const timestamp = new Date().getTime();
      const woNumber = `WO${timestamp}`;
      setFormData((prev) => ({ ...prev, nomor_wo: woNumber }));
    };

    generateWoNumber();
    fetchPekerjaan();
  }, [fetchPekerjaan]);

  useEffect(() => {
    if (formData.id_pekerjaan) {
      fetchDetailPekerjaan([], [formData.id_pekerjaan]);
    } else {
      setOptionsDetailPekerjaan([]);
    }
  }, [formData.id_pekerjaan, fetchDetailPekerjaan]);

  useEffect(() => {
    const vendorFilter = formData.id_vendor ? [formData.id_vendor] : [];
    fetchDriver([], [6], vendorFilter, "");
    fetchKendaraan([], "", [], vendorFilter, []);
  }, [fetchDriver, fetchKendaraan, formData.id_vendor]);

  useEffect(() => {
    if (formData.tonase_total && tarifTonase) {
      const total = parseFloat(formData.tonase_total) * parseFloat(tarifTonase);
      setFormData((prev) => ({ ...prev, tarif_total: total }));
    } else {
      setFormData((prev) => ({ ...prev, tarif_total: "" }));
    }
  }, [formData.tonase_total, tarifTonase]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    // Basic validation
    const requiredFields = [
      "nomor_wo",
      "id_detail_pekerjaan",
      "tanggal_wo",
      "id_driver",
      "id_kendaraan",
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

    const payload = {
      nomor_wo: formData.nomor_wo,
      id_detail_pekerjaan: formData.id_detail_pekerjaan,
      tanggal_wo: formData.tanggal_wo,
      id_driver: formData.id_driver,
      id_kendaraan: formData.id_kendaraan,
      muatan: formData.muatan,
      km_isi: formData.km_isi || 0,
      km_kosong: formData.km_kosong || 0,
      gaji_driver: formData.gaji_driver || 0,
      tol: formData.tol || 0,
      lain_lain: formData.lain_lain || 0,
      keterangan_lain_lain: formData.keterangan_lain_lain,
      tonase_total: formData.tonase_total || 0,
      tarif_total: formData.tarif_total || 0,
      status_dokumen: formData.status_dokumen,
      status_wo: formData.status_wo,
      status_pembayaran: formData.status_pembayaran,
      status_invoice: formData.status_invoice,
      rute: formData.rute,
    };

    try {
      Swal.fire({
        title: "Mohon tunggu...",
        text: "Sedang memproses data",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const response = await axios.post(`${API_BASE_URL}/wo`, payload, {
        headers: {
          Authorization: token,
        },
      });

      Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handlePageChange({ id: response.data.data.id }));
    } catch (error) {
      console.error("Error create data:", error);
      Swal.close();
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
              Tambah Data Working Order
            </span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Working Order.
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nomor_wo" className="form-label">
          Nomor WO
        </label>
        <input
          type="text"
          className="form-control"
          id="nomor_wo"
          placeholder="Nomor WO"
          value={formData.nomor_wo}
          disabled
          readOnly
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_pekerjaan" className="form-label">
          Pekerjaan
        </label>
        <Select
          id="id_pekerjaan"
          options={optionsPekerjaan}
          value={
            optionsPekerjaan.find(
              (opt) => opt.value === formData.id_pekerjaan,
            ) || null
          }
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_pekerjaan: selected?.value || null,
              id_detail_pekerjaan: null,
              id_vendor: null,
              id_driver: null,
              id_kendaraan: null,
            }));
            setJenisPekerjaan("");
            setTarifTonase(0);
          }}
          placeholder="Pilih Pekerjaan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_detail_pekerjaan" className="form-label">
          Detail Pekerjaan
        </label>
        <Select
          id="id_detail_pekerjaan"
          options={optionsDetailPekerjaan}
          value={
            optionsDetailPekerjaan.find(
              (opt) => opt.value === formData.id_detail_pekerjaan,
            ) || null
          }
          isDisabled={!formData.id_pekerjaan}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_detail_pekerjaan: selected?.value || null,
              id_vendor: selected?.id_vendor || null,
              id_driver: null,
              id_kendaraan: null,
            }));
            setJenisPekerjaan(selected?.jenis_pekerjaan || "");
            setTarifTonase(selected?.tarif_tonase || 0);
          }}
          placeholder="Pilih Detail Pekerjaan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_wo" className="form-label">
          Tanggal WO
        </label>
        <input
          type="date"
          className="form-control"
          id="tanggal_wo"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_driver" className="form-label">
          Driver
        </label>
        <Select
          id="id_driver"
          options={optionsDriver}
          value={
            optionsDriver.find((opt) => opt.value === formData.id_driver) ||
            null
          }
          onChange={(selected) =>
            setFormData((prev) => ({
              ...prev,
              id_driver: selected?.value || null,
            }))
          }
          placeholder="Pilih Driver"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_kendaraan" className="form-label">
          Kendaraan
        </label>
        <Select
          id="id_kendaraan"
          options={optionsKendaraan}
          value={
            optionsKendaraan.find(
              (opt) => opt.value === formData.id_kendaraan,
            ) || null
          }
          onChange={(selected) =>
            setFormData((prev) => ({
              ...prev,
              id_kendaraan: selected?.value || null,
            }))
          }
          placeholder="Pilih Kendaraan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="muatan" className="form-label">
          Muatan
        </label>
        <input
          type="text"
          className="form-control"
          id="muatan"
          placeholder="Muatan"
          onChange={handleChange}
        />
      </div>
      {jenisPekerjaan !== "Project" && (
        <>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="km_isi" className="form-label">
              KM Isi
            </label>
            <input
              type="number"
              className="form-control"
              id="km_isi"
              placeholder="KM Isi"
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="km_kosong" className="form-label">
              KM Kosong
            </label>
            <input
              type="number"
              className="form-control"
              id="km_kosong"
              placeholder="KM Kosong"
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="gaji_driver" className="form-label">
              Gaji Driver
            </label>
            <input
              type="number"
              className="form-control"
              id="gaji_driver"
              placeholder="Gaji Driver"
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="tol" className="form-label">
              Tol
            </label>
            <input
              type="number"
              className="form-control"
              id="tol"
              placeholder="Tol"
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="lain_lain" className="form-label">
              Lain-lain
            </label>
            <input
              type="number"
              className="form-control"
              id="lain_lain"
              placeholder="Lain-lain"
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="keterangan_lain_lain" className="form-label">
              Keterangan Lain-lain
            </label>
            <input
              type="text"
              className="form-control"
              id="keterangan_lain_lain"
              placeholder="Keterangan Lain-lain"
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="rute" className="form-label">
              Rute
            </label>
            <input
              type="text"
              className="form-control"
              id="rute"
              placeholder="Rute"
              onChange={handleChange}
            />
          </div>
        </>
      )}
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tonase_total" className="form-label">
          Tonase Total
        </label>
        <input
          type="number"
          className="form-control"
          id="tonase_total"
          placeholder="Tonase Total"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tarif_total" className="form-label">
          Tarif Total
        </label>
        <input
          type="number"
          className="form-control"
          id="tarif_total"
          placeholder="Tarif Total"
          value={formData.tarif_total}
          disabled
          readOnly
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
