import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import Select from "react-select";

const DetailPage = ({ detailId, handleBackClick }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const id_user = localStorage.getItem("id_user");
  const [optionsAlokasi, setOptionsAlokasi] = useState([]);
  const [optionsKomoditas, setOptionsKomoditas] = useState([]);
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [optionsGudang, setOptionsGudang] = useState([]);
  const [optionsPIC, setOptionsPIC] = useState([]);
  const [optionsProvinsi, setOptionsProvinsi] = useState([]);
  const [optionsKabupatenKota, setOptionsKabupatenKota] = useState([]);
  const [optionsKecamatan, setOptionsKecamatan] = useState([]);
  const [optionsDesaKelurahan, setOptionsDesaKelurahan] = useState([]);
  const [optionsDesaKelurahanWO, setOptionsDesaKelurahanWO] = useState([]);

  const [dataWO, setDataWO] = useState({
    id_alokasi: null,
    id_komoditas: null,
    id_kantor: [],
    id_gudang: [],
    id_pic: [],
    nomor_wo: null,
    tanggal_dokumen: null,
    tanggal_muat: null,
    path_scan_wo: null,
    created_by: null,
    updated_by: id_user,
  });

  const [dataItemWO, setDataItemWO] = useState({
    id_provinsi: [],
    id_kabupaten_kota: [],
    id_kecamatan: [],
    wo_detail: [],
  });

  const [dataPetugas, setDataPetugas] = useState({
    nama_petugas: null,
  });

  const fetchWO = async () => {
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

      const response = await axios.get(`${API_BASE_URL}/wo/${detailId}`, {
        headers: { Authorization: token },
      });

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      const woData = response.data;

      setDataWO((prev) => ({
        ...prev,
        ...woData,
        id_kantor: woData.id_kantor ? [woData.id_kantor] : [],
        id_gudang: woData.id_gudang ? [woData.id_gudang] : [],
        id_pic: woData.id_pic ? [woData.id_pic] : [],
      }));

      setDataItemWO((prev) => ({
        ...prev,
        ...woData,
        wo_detail: woData.wo_detail || [],
      }));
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

  const fetchAlokasi = async () => {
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
      const response = await axios.get(`${API_BASE_URL}/alokasi`, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_alokasi,
        label: data.alokasi,
      }));
      setOptionsAlokasi(options);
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

  const fetchKomoditas = async () => {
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
      const response = await axios.get(`${API_BASE_URL}/komoditas`, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_komoditas,
        label: data.komoditas,
      }));
      setOptionsKomoditas(options);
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

  const fetchKantor = async () => {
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
      const response = await axios.get(`${API_BASE_URL}/kantor`, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_kantor,
        label: data.nama_kantor,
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
        navigate("/login");
        return;
      }
    }
  };

  const fetchGudang = async (id_kantor_list = []) => {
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
        `${API_BASE_URL}/gudang/kantor`,
        { id_kantor: id_kantor_list },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_gudang,
        label: data.nama_gudang,
      }));
      setOptionsGudang(options);
    } catch (error) {
      console.error("Error fetching gudang:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data unit/gudang",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const fetchUser = async (id_kantor_list = [], id_role_list = [4]) => {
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
        `${API_BASE_URL}/user/filters`,
        { id_kantor: id_kantor_list, id_role: id_role_list },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_user,
        label: data.nama_lengkap,
      }));
      setOptionsPIC(options);
    } catch (error) {
      console.error("Error fetching data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const fetchPovinsi = async () => {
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
      const response = await axios.get(`${API_BASE_URL}/provinsi`, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_provinsi,
        label: data.provinsi,
      }));
      setOptionsProvinsi(options);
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

  const fetchKabupatenKota = async (id_provinsi_list = []) => {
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
        `${API_BASE_URL}/kabupatenkota/provinsi`,
        { id_provinsi: id_provinsi_list },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_kabupaten_kota,
        label: data.kabupaten_kota,
      }));
      setOptionsKabupatenKota(options);
    } catch (error) {
      console.error("Error fetching gudang:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data unit/gudang",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const fetchKecamatan = async (id_kabupaten_kota_list = []) => {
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
        `${API_BASE_URL}/kecamatan/kabupatenkota`,
        { id_kabupaten_kota: id_kabupaten_kota_list },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_kecamatan,
        label: data.kecamatan,
      }));
      setOptionsKecamatan(options);
    } catch (error) {
      console.error("Error fetching kecamatan:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data kecamatan",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const fetchDesaKelurahan = async (id_kecamatan_list = []) => {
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
        `${API_BASE_URL}/desakelurahan/kecamatan`,
        { id_kecamatan: id_kecamatan_list },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => data.id_desa_kelurahan);
      setOptionsDesaKelurahan(options);
    } catch (error) {
      console.error("Error fetching desa kelurahan:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data desa kelurahan",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const fetchTargetPenyaluran = async (id_desa_kelurahan_list = []) => {
    if (optionsDesaKelurahan && optionsDesaKelurahan.length <= 0) {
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
          didOpen: () => {
            Swal.showLoading();
          },
        });
      }, 1000);
      const response = await axios.post(
        `${API_BASE_URL}/targetpenyaluran/filtered`,
        {
          id_alokasi: dataWO.id_alokasi,
          id_komoditas: dataWO.id_komoditas,
          id_desa_kelurahan: id_desa_kelurahan_list,
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      setOptionsDesaKelurahanWO(response.data.data);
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
    fetchWO();
    fetchAlokasi();
    fetchKomoditas();
    fetchKantor();
    fetchPovinsi();
  }, [token]);

  useEffect(() => {
    if (dataWO.id_kantor && dataWO.id_kantor.length > 0) {
      fetchGudang(dataWO.id_kantor);
      const id_kantor_list = dataWO.id_kantor?.length ? dataWO.id_kantor : [];
      const id_role_list = [];
      fetchUser(id_kantor_list, id_role_list);
    } else {
      setOptionsGudang([]);
      setOptionsPIC([]);
    }
  }, [dataWO.id_kantor]);

  useEffect(() => {
    if (dataItemWO.id_provinsi && dataItemWO.id_provinsi.length > 0) {
      fetchKabupatenKota(dataItemWO.id_provinsi);
    } else {
      setOptionsKabupatenKota([]);
    }
  }, [dataItemWO.id_provinsi]);

  useEffect(() => {
    if (
      dataItemWO.id_kabupaten_kota &&
      dataItemWO.id_kabupaten_kota.length > 0
    ) {
      fetchKecamatan(dataItemWO.id_kabupaten_kota);
    } else {
      setOptionsKecamatan([]);
    }
  }, [dataItemWO.id_kabupaten_kota]);

  useEffect(() => {
    if (dataItemWO.id_kecamatan && dataItemWO.id_kecamatan.length > 0) {
      fetchDesaKelurahan(dataItemWO.id_kecamatan);
    } else {
      setOptionsDesaKelurahan([]);
    }
  }, [dataItemWO.id_kecamatan]);

  useEffect(() => {
    if (optionsDesaKelurahan && optionsDesaKelurahan.length > 0) {
      fetchTargetPenyaluran(optionsDesaKelurahan);
    } else {
      return;
    }
  }, [optionsDesaKelurahan]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setDataPetugas((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    if (
      !dataWO.id_alokasi ||
      !dataWO.id_komoditas ||
      !dataWO.id_kantor[0] ||
      !dataWO.id_gudang[0] ||
      !dataWO.id_pic[0] ||
      !dataWO.tanggal_dokumen ||
      !dataWO.tanggal_muat ||
      !dataWO.created_by ||
      !dataWO.updated_by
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
    const payload = {
      id_alokasi: dataWO.id_alokasi,
      id_komoditas: dataWO.id_komoditas,
      id_gudang: dataWO.id_gudang[0],
      id_pic: dataWO.id_pic[0],
      nomor_wo: dataWO.nomor_wo,
      tanggal_dokumen: dataWO.tanggal_dokumen,
      tanggal_muat: dataWO.tanggal_muat,
      created_by: dataWO.created_by,
      updated_by: dataWO.updated_by,
    };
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
      const response = await axios.put(
        `${API_BASE_URL}/wo/${detailId}`,
        payload,
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil diperbarui",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error update data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat memperbarui data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const handleDelete = async () => {
    if (dataItemWO.wo_detail.length > 0) {
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menghapus data, WO masih memiliki Item WO",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: `Apakah data WO akan dihapus?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    });
    if (result.isConfirmed) {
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
        const response = await axios.delete(`${API_BASE_URL}/wo/${detailId}`, {
          headers: { Authorization: token },
        });
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        Swal.fire({
          title: "Berhasil",
          text: "Data WO dihapus",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        }).then(() => {
          handleBackClick();
        });
      } catch (error) {
        console.error("Error delete data:", error);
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

  const handleTambahPBP = async (item) => {
    if (!item.pbp_akan_salur || item.pbp_akan_salur <= 0) {
      Swal.fire({
        icon: "warning",
        title: "Peringatan",
        text: "Mohon isi jumlah PBP terlebih dahulu",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    const payload = {
      id_wo: dataWO.id_wo,
      id_desa_kelurahan: item.id_desa_kelurahan,
      pbp: item.pbp_akan_salur,
      nama_petugas: dataPetugas?.nama_petugas || null,
    };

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

      const response = await axios.post(`${API_BASE_URL}/detailwo`, payload, {
        headers: { Authorization: token },
      });

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        icon: "success",
        title: "Berhasil menambahkan!",
        text: `Data PBP di ${item.desa_kelurahan} berhasil ditambahkan.`,
        timer: 2000,
        showConfirmButton: false,
      });
      await fetchWO();
      await fetchTargetPenyaluran(optionsDesaKelurahan);
    } catch (error) {
      console.error("Error menambahkan data:", error);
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

  const handleHapusPBP = async (item) => {
    const result = await Swal.fire({
      title: "Yakin hapus?",
      text: `Data PBP di ${item.desa_kelurahan} akan dihapus.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
    });

    if (!result.isConfirmed) return;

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
      const response = await axios.delete(
        `${API_BASE_URL}/detailwo/${item.id_wo_detail}`,
        { headers: { Authorization: token } },
      );

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        icon: "success",
        title: "Berhasil dihapus!",
        text: `Data PBP di ${item.desa_kelurahan} berhasil dihapus.`,
        timer: 2000,
        showConfirmButton: false,
      });
      await fetchTargetPenyaluran(optionsDesaKelurahan);
      setDataItemWO((prev) => ({
        ...prev,
        wo_detail: prev.wo_detail.filter(
          (d) => d.id_wo_detail !== item.id_wo_detail,
        ),
      }));
    } catch (error) {
      console.error("Error hapus data:", error);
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
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Detail Data Working Order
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
          untuk kembali ke menu utama Working Order.
        </div>
      </div>
      <div className="col-lg-12">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">Data Working Order</span>
          </div>
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_alokasi" className="form-label">
          Alokasi
        </label>
        <Select
          id="id_alokasi"
          options={optionsAlokasi}
          value={optionsAlokasi.find(
            (option) => option.value === dataWO.id_alokasi,
          )}
          onChange={(selected) => {
            setDataWO((prev) => ({
              ...prev,
              id_alokasi: selected?.value || null,
            }));
          }}
          placeholder="Pilih Alokasi"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_komoditas" className="form-label">
          Komoditas
        </label>
        <Select
          id="id_komoditas"
          options={optionsKomoditas}
          value={optionsKomoditas.find(
            (option) => option.value === dataWO.id_komoditas,
          )}
          onChange={(selected) => {
            setDataWO((prev) => ({
              ...prev,
              id_komoditas: selected?.value || null,
            }));
          }}
          placeholder="Pilih Komoditas"
          isClearable
        />
      </div>
      <div className="col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_kantor" className="form-label">
          Pilih Kantor
        </label>
        <Select
          options={optionsKantor}
          value={
            optionsKantor.find((opt) =>
              dataWO.id_kantor?.includes(opt.value),
            ) || []
          }
          onChange={(selected) =>
            setDataWO((prev) => ({
              ...prev,
              id_kantor: selected ? [selected.value] : [],
            }))
          }
          placeholder="Pilih Kantor"
          isClearable
        />
      </div>
      <div className="col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_gudang" className="form-label">
          Pilih Gudang
        </label>
        <Select
          options={optionsGudang}
          value={
            optionsGudang.find((opt) =>
              dataWO.id_gudang?.includes(opt.value),
            ) || []
          }
          onChange={(selected) =>
            setDataWO((prev) => ({
              ...prev,
              id_gudang: selected ? [selected.value] : [],
            }))
          }
          placeholder="Pilih Gudang"
          isClearable
        />
      </div>
      <div className="col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_pic" className="form-label">
          Pilih PIC
        </label>
        <Select
          options={optionsPIC}
          value={
            optionsPIC.find((opt) => dataWO.id_pic?.includes(opt.value)) || []
          }
          onChange={(selected) =>
            setDataWO((prev) => ({
              ...prev,
              id_pic: selected ? [selected.value] : [],
            }))
          }
          placeholder="Pilih PIC"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_dokumen" className="form-label">
          Tanggal Pembuatan Dokumen
        </label>
        <input
          id="tanggal_dokumen"
          type="date"
          className="form-control text-uppercase"
          value={dataWO.tanggal_dokumen || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_muat" className="form-label">
          Tanggal Pemuatan Barang
        </label>
        <input
          id="tanggal_muat"
          type="date"
          className="form-control text-uppercase"
          value={dataWO.tanggal_muat || ""}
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
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="proses" className="form-label">
          Proses
        </label>
        <button className="btn btn-danger w-100" onClick={handleDelete}>
          HAPUS DATA
        </button>
      </div>
      <div className="col-lg-12">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">
              Form Item Working Order
            </span>
          </div>
        </div>
      </div>
      <div className="col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_provinsi" className="form-label">
          Pilih Povinsi
        </label>
        <Select
          options={optionsProvinsi}
          value={
            optionsProvinsi.find((opt) =>
              dataItemWO.id_provinsi?.includes(opt.value),
            ) || []
          }
          onChange={(selectedOptions) =>
            setDataItemWO((prev) => ({
              ...prev,
              id_provinsi: selectedOptions ? [selectedOptions.value] : [],
            }))
          }
          isClearable
          placeholder="Pilih Povinsi"
        />
      </div>
      <div className="col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_kabupaten_kota" className="form-label">
          Pilih Kabuapten/Kota
        </label>
        <Select
          options={optionsKabupatenKota}
          value={
            optionsKabupatenKota.find((opt) =>
              dataItemWO.id_kabupaten_kota?.includes(opt.value),
            ) || []
          }
          onChange={(selectedOptions) =>
            setDataItemWO((prev) => ({
              ...prev,
              id_kabupaten_kota: selectedOptions ? [selectedOptions.value] : [],
            }))
          }
          isClearable
          placeholder="Pilih Kabupaten/Kota"
        />
      </div>
      <div className="col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_kecamatan" className="form-label">
          Pilih Kecamatan
        </label>
        <Select
          options={optionsKecamatan}
          value={
            optionsKecamatan.find((opt) =>
              dataItemWO.id_kecamatan?.includes(opt.value),
            ) || []
          }
          onChange={(selectedOptions) =>
            setDataItemWO((prev) => ({
              ...prev,
              id_kecamatan: selectedOptions ? [selectedOptions.value] : [],
            }))
          }
          isClearable
          placeholder="Pilih Kecamatan"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nama_petugas" className="form-label">
          Petugas Lapangan (Nomor Telpon)
        </label>
        <input
          id="nama_petugas"
          type="text"
          className="form-control"
          onChange={handleChange}
          placeholder="Nama Lengkap (000000000000)"
        />
      </div>
      <div className="col-lg-12">
        <div className="table-responsive text-nowrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: "5px" }}>No</th>
                <th>Desa/Kelurahan</th>
                <th>PBP Target</th>
                <th>PBP Sudah</th>
                <th>PBP Sisa</th>
                <th>PBP Akan Disalurkan</th>
                {dataWO.id_komoditas === 1 && <th>Quantum (Kg)</th>}
                {dataWO.id_komoditas === 2 && <th>Quantum (Lt)</th>}
                <th></th>
              </tr>
            </thead>
            <tbody className="table-border-bottom-0">
              {optionsDesaKelurahanWO.map((item, index) => (
                <tr key={item.id_desa_kelurahan}>
                  <td>{index + 1}.</td>
                  <td>{item.desa_kelurahan}</td>
                  <td>
                    {new Intl.NumberFormat("id-ID").format(item.target_pbp)}
                  </td>
                  <td>
                    {new Intl.NumberFormat("id-ID").format(
                      item.sudah_salur_pbp,
                    )}
                  </td>
                  <td>
                    {new Intl.NumberFormat("id-ID").format(
                      item.belum_salur_pbp,
                    )}
                  </td>

                  <td style={{ width: "150px" }}>
                    <input
                      type="number"
                      className="form-control"
                      min={0}
                      max={item.belum_salur_pbp}
                      value={item.pbp_akan_salur || ""}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (val > item.belum_salur_pbp) {
                          Swal.fire({
                            icon: "warning",
                            title: "Peringatan!",
                            text: `PBP yang diinput untuk desa ${item.desa_kelurahan} melebihi sisa PBP!`,
                            timer: 2000,
                            showConfirmButton: false,
                          });
                          return;
                        }

                        const updated = optionsDesaKelurahanWO.map((data) =>
                          data.id_desa_kelurahan === item.id_desa_kelurahan
                            ? { ...data, pbp_akan_salur: val }
                            : data,
                        );
                        setOptionsDesaKelurahanWO(updated);
                      }}
                    />
                  </td>
                  {dataWO.id_komoditas === 1 && (
                    <td>
                      {new Intl.NumberFormat("id-ID").format(
                        (item.pbp_akan_salur || 0) * 20,
                      )}{" "}
                      Kg
                    </td>
                  )}
                  {dataWO.id_komoditas === 2 && (
                    <td>
                      {new Intl.NumberFormat("id-ID").format(
                        (item.pbp_akan_salur || 0) * 4,
                      )}{" "}
                      Liter
                    </td>
                  )}
                  <td className="text-end" style={{ width: "180px" }}>
                    <div className="d-flex justify-content-end gap-2">
                      <button
                        className="btn btn-success w-100"
                        onClick={() => handleTambahPBP(item)}
                      >
                        Tambah
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">
              Detail Item Working Order
            </span>
          </div>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="table-responsive text-nowrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: "5px" }}>No</th>
                <th>Provinsi</th>
                <th>Kabupaten/Kota</th>
                <th>Kecamatan</th>
                <th>Desa/Kelurahan</th>
                <th>PBP Akan Disalurkan</th>
                {dataWO.id_komoditas === 1 && <th>Quantum (Kg)</th>}
                {dataWO.id_komoditas === 2 && <th>Quantum (Lt)</th>}
                <th className="text-center" style={{ width: "180px" }}></th>
              </tr>
            </thead>
            <tbody className="table-border-bottom-0">
              {dataItemWO.wo_detail.map((item, index) => (
                <tr key={item.id_wo_detail}>
                  <td>{index + 1}.</td>
                  <td>{item.provinsi}</td>
                  <td>{item.kabupaten_kota}</td>
                  <td>{item.kecamatan}</td>
                  <td>{item.desa_kelurahan}</td>
                  <td>{new Intl.NumberFormat("id-ID").format(item.pbp)}</td>
                  {dataWO.id_komoditas === 1 && (
                    <td>
                      {new Intl.NumberFormat("id-ID").format(item.pbp * 20)} Kg
                    </td>
                  )}
                  {dataWO.id_komoditas === 2 && (
                    <td>
                      {new Intl.NumberFormat("id-ID").format(item.pbp * 4)}{" "}
                      Liter
                    </td>
                  )}
                  <td className="text-end" style={{ width: "180px" }}>
                    <button
                      className="btn btn-danger w-100"
                      onClick={() => handleHapusPBP(item)}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

DetailPage.propTypes = {
  detailId: PropTypes.number.isRequired,
  handleBackClick: PropTypes.func.isRequired,
};

export default DetailPage;
