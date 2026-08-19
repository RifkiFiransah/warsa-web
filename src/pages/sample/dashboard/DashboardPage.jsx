/* eslint-disable no-unused-vars */
import { useState, useCallback, useEffect } from "react";
import {
  GoogleMap,
  useJsApiLoader,
  Marker,
  InfoWindow,
} from "@react-google-maps/api";
import axios from "axios";
import Select from "react-select";

const containerStyle = {
  width: "100%",
  height: "700px",
};

const center = {
  lat: -6.84,
  lng: 108.52,
};

export default function DashboardPage() {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: "AIzaSyDZQ86bQlJ9CVmpW3huZHlfnSLgbjexflQ",
  });

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [map, setMap] = useState(null);
  const [positions, setPositions] = useState([]);
  const [vehicles, setVehicles] = useState({});
  const [drivers, setDrivers] = useState({});
  const [activeMarker, setActiveMarker] = useState(null);

  const initialFilters = {
    id_kantor: [],
    id_vendor: [],
    id_pekerjaan: [],
    id_jenis_pekerjaan: [],
    id_mitra: [],
    id_driver: [],
    id_jenis_kendaraan: [],
    id_kendaraan: [],
    id_detail_pekerjaan: [],
    nomor_wo: "",
    awal_tanggal_mulai: null,
    akhir_tanggal_mulai: null,
    status_dokumen: [],
    status_wo: [],
    status_pembayaran: [],
    status_invoice: [],
  };

  const [filters, setFilters] = useState(initialFilters);
  const [tempFilters, setTempFilters] = useState(initialFilters);

  const [options, setOptions] = useState({
    kantor: [],
    vendor: [],
    pekerjaan: [],
    jenisPekerjaan: [],
    mitra: [],
  });

  const handleMarkerClick = (marker) => {
    setActiveMarker(marker);
  };

  const handleFilterChange = (filterName, selectedOptions) => {
    setTempFilters((prev) => ({
      ...prev,
      [filterName]: selectedOptions
        ? selectedOptions.map((opt) => opt.value)
        : [],
    }));
  };

  const handleApplyFilters = () => {
    setFilters(tempFilters);
  };

  const fetchFilterOptions = useCallback(async () => {
    try {
      const [kantorRes, vendorRes, pekerjaanRes, jenisPekerjaanRes, mitraRes] =
        await Promise.all([
          axios.post(
            `${API_BASE_URL}/kantor/filtered`,
            { paginate: false },
            { headers: { Authorization: token } },
          ),
          axios.post(
            `${API_BASE_URL}/vendor/filtered`,
            { paginate: false },
            { headers: { Authorization: token } },
          ),
          axios.post(
            `${API_BASE_URL}/pekerjaan/filtered`,
            { paginate: false },
            { headers: { Authorization: token } },
          ),
          axios.post(
            `${API_BASE_URL}/jenispekerjaan/filtered`,
            { paginate: false },
            { headers: { Authorization: token } },
          ),
          axios.post(
            `${API_BASE_URL}/mitra/filtered`,
            { paginate: false },
            { headers: { Authorization: token } },
          ),
        ]);

      setOptions({
        kantor: kantorRes.data.data.map((d) => ({
          value: d.id,
          label: d.kantor,
        })),
        vendor: vendorRes.data.data.map((d) => ({
          value: d.id,
          label: d.vendor,
        })),
        pekerjaan: pekerjaanRes.data.data.map((d) => ({
          value: d.id,
          label: `${d.nama_pekerjaan} (${d.nomor_spk})`,
        })),
        jenisPekerjaan: jenisPekerjaanRes.data.data.map((d) => ({
          value: d.id,
          label: d.jenis_pekerjaan,
        })),
        mitra: mitraRes.data.data.map((d) => ({ value: d.id, label: d.mitra })),
      });
    } catch (error) {
      console.error("Error fetching filter options:", error);
    }
  }, [API_BASE_URL, token]);

  const fetchVehicles = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/kendaraan/filtered`,
        { paginate: false },
        { headers: { Authorization: token } },
      );
      if (response.data && Array.isArray(response.data.data)) {
        const vehicleMap = response.data.data.reduce((acc, vehicle) => {
          acc[vehicle.id] = vehicle;
          return acc;
        }, {});
        setVehicles(vehicleMap);
      }
    } catch (error) {
      console.error("Error fetching vehicles:", error);
    }
  }, [API_BASE_URL, token, setVehicles]);

  const fetchDrivers = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/driver/filtered`,
        { paginate: false },
        { headers: { Authorization: token } },
      );
      if (response.data && Array.isArray(response.data.data)) {
        const driverMap = response.data.data.reduce((acc, driver) => {
          acc[driver.id] = driver;
          return acc;
        }, {});
        setDrivers(driverMap);
      }
    } catch (error) {
      console.error("Error fetching drivers:", error);
    }
  }, [API_BASE_URL, token, setDrivers]);

  const fetchRiwayatDriver = useCallback(async () => {
    try {
      const payload = {
        ...filters,
        status_wo: "ON GOING",
        paginate: false,
      };

      const woResponse = await axios.post(
        `${API_BASE_URL}/wo/filtered`,
        payload,
        { headers: { Authorization: token } },
      );
      if (
        !woResponse.data ||
        !Array.isArray(woResponse.data.data) ||
        woResponse.data.data.length === 0
      ) {
        setPositions([]);
        return;
      }

      const driverIds = [
        ...new Set(
          woResponse.data.data.map((wo) => wo.id_driver).filter((id) => id),
        ),
      ];

      if (driverIds.length === 0) {
        setPositions([]);
        return;
      }

      // 3. Ambil riwayat posisi, gunakan try-catch agar jika GPS kosong, WO tidak hilang
      let riwayatData = [];
      try {
        const riwayatResponse = await axios.post(
          `${API_BASE_URL}/riwayatdriver/filtered`,
          { id_driver: driverIds, paginate: false },
          { headers: { Authorization: token } },
        );
        if (riwayatResponse.data && Array.isArray(riwayatResponse.data.data)) {
          riwayatData = riwayatResponse.data.data;
        }
      } catch (err) {
        console.log("Riwayat driver kosong atau belum ada.");
      }

      // 4. Filter lokasi terakhir setiap driver
      const latestPositions = riwayatData.reduce((acc, current) => {
        if (
          current.id_driver &&
          (!acc[current.id_driver] || current.id > acc[current.id_driver].id)
        ) {
          acc[current.id_driver] = current;
        }
        return acc;
      }, {});

      // 5. Jadikan WO sebagai data Base (Sumber Utama)
      const activeWOs = woResponse.data.data;
      const combinedData = activeWOs.map((wo) => {
        const pos = latestPositions[wo.id_driver] || {}; // Bisa kosong jika belum ada GPS
        return {
          ...pos, // Akan memuat lat, lng, speed, dll jika ada
          id_wo_aktif: wo.id,
          id_driver: wo.id_driver,
          id_kendaraan: wo.id_kendaraan,
          nomor_wo: wo.nomor_wo,
          tonase_total: wo.tonase_total,
          deskripsi: wo.deskripsi,
          origin: wo.status_muat_summary?.origin || "-",
          destination: wo.status_bongkar_summary?.destinasi || "-",
          telpon: wo.telpon,
          nopol: wo.nopol,
          nama_driver: wo.nama_lengkap,
        };
      });

      // 5. Dapatkan nama lokasi (reverse geocoding)
      const geocoder = new window.google.maps.Geocoder();
      const positionsWithAddress = await Promise.all(
        combinedData.map((pos) => {
          return new Promise((resolve) => {
            if (pos.lat && pos.lng) {
              geocoder.geocode(
                {
                  location: {
                    lat: parseFloat(pos.lat),
                    lng: parseFloat(pos.lng),
                  },
                },
                (results, status) => {
                  if (status === "OK" && results[0]) {
                    // Mencari nama daerah yang spesifik (Kecamatan/Kelurahan/Kota)
                    const fullAddress = results[0].formatted_address;
                    let locationName = results[0].formatted_address;
                    // Opsi: Anda bisa mempersingkat alamat dengan mengambil komponen tertentu
                    const addressComponents = results[0].address_components;
                    const locality = addressComponents.find(
                      (c) =>
                        c.types.includes("locality") ||
                        c.types.includes("administrative_area_level_3") ||
                        c.types.includes("administrative_area_level_4"),
                    );

                    if (locality) {
                      locationName = locality.long_name;
                    }

                    resolve({ ...pos, locationName, fullAddress });
                  } else {
                    resolve({
                      ...pos,
                      locationName: "Lokasi tidak diketahui",
                      fullAddress: "-",
                    });
                  }
                },
              );
            } else {
              resolve({
                ...pos,
                locationName: "GPS Belum Tersedia",
                fullAddress: "-",
              });
            }
          });
        }),
      );
      setPositions(positionsWithAddress);
    } catch (error) {
      console.error("Error fetching driver positions:", error);
      setPositions([]);
    }
  }, [API_BASE_URL, token, filters]);

  const onLoad = useCallback(
    function callback(map) {
      setMap(map);
    },
    [setMap],
  );

  const onUnmount = useCallback(
    function callback() {
      setMap(null);
    },
    [setMap],
  );

  useEffect(() => {
    if (isLoaded) {
      fetchVehicles();
      fetchDrivers();
      fetchFilterOptions();
    }
  }, [isLoaded, fetchVehicles, fetchDrivers, fetchFilterOptions]);

  useEffect(() => {
    if (isLoaded) {
      fetchRiwayatDriver();
      const interval = setInterval(() => {
        fetchRiwayatDriver();
      }, 600000);
      return () => clearInterval(interval);
    }
  }, [isLoaded, fetchRiwayatDriver]);

  const formatAngka = (angka) => {
    return new Intl.NumberFormat("id-ID").format(angka || 0);
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">Live Location</span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-12 mb-4 order-0">
        <div className="card">
          <div className="d-flex align-items-end row">
            <div className="col-sm-12">
              <div className="card-body">
                <div className="row">
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Kantor</label>
                    <Select
                      options={options.kantor}
                      isMulti
                      isClearable
                      placeholder="Pilih Kantor"
                      value={options.kantor.filter((opt) =>
                        tempFilters.id_kantor.includes(opt.value),
                      )}
                      onChange={(selected) =>
                        handleFilterChange("id_kantor", selected)
                      }
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Vendor</label>
                    <Select
                      options={options.vendor}
                      isMulti
                      isClearable
                      placeholder="Pilih Vendor"
                      value={options.vendor.filter((opt) =>
                        tempFilters.id_vendor.includes(opt.value),
                      )}
                      onChange={(selected) =>
                        handleFilterChange("id_vendor", selected)
                      }
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Mitra</label>
                    <Select
                      options={options.mitra}
                      isMulti
                      isClearable
                      placeholder="Pilih Mitra"
                      value={options.mitra.filter((opt) =>
                        tempFilters.id_mitra.includes(opt.value),
                      )}
                      onChange={(selected) =>
                        handleFilterChange("id_mitra", selected)
                      }
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Jenis Pekerjaan</label>
                    <Select
                      options={options.jenisPekerjaan}
                      isMulti
                      isClearable
                      placeholder="Pilih Jenis Pekerjaan"
                      value={options.jenisPekerjaan.filter((opt) =>
                        tempFilters.id_jenis_pekerjaan.includes(opt.value),
                      )}
                      onChange={(selected) =>
                        handleFilterChange("id_jenis_pekerjaan", selected)
                      }
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Pekerjaan</label>
                    <Select
                      options={options.pekerjaan}
                      isMulti
                      isClearable
                      placeholder="Pilih Pekerjaan"
                      value={options.pekerjaan.filter((opt) =>
                        tempFilters.id_pekerjaan.includes(opt.value),
                      )}
                      onChange={(selected) =>
                        handleFilterChange("id_pekerjaan", selected)
                      }
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Proses</label>
                    <button
                      className="btn btn-primary form-control"
                      onClick={handleApplyFilters}
                    >
                      Terapkan Filter
                    </button>
                  </div>
                </div>
                {isLoaded ? (
                  <div style={{ width: "100%", height: "700px" }}>
                    <GoogleMap
                      mapContainerStyle={containerStyle}
                      center={center}
                      zoom={11}
                      onLoad={onLoad}
                      onUnmount={onUnmount}
                    >
                      {/* Child components seperti Marker bisa ditambahkan di sini */}
                      {positions.map((pos) => {
                        const nopol = pos.nopol || "-";
                        const driverName = pos.nama_driver || "-";
                        return pos.lat && pos.lng ? (
                          <Marker
                            key={`marker-${pos.id_wo_aktif || pos.id_driver}`}
                            position={{
                              lat: parseFloat(pos.lat),
                              lng: parseFloat(pos.lng),
                            }}
                            title={`Nopol: ${nopol} | Driver: ${driverName}`}
                            onClick={() => handleMarkerClick(pos)}
                            icon={{
                              url: "https://cdn-icons-png.flaticon.com/512/1048/1048329.png",
                              scaledSize: new window.google.maps.Size(50, 50),
                              anchor: new window.google.maps.Point(25, 25),
                            }}
                          >
                            {activeMarker && activeMarker.id === pos.id && (
                              <InfoWindow
                                onCloseClick={() => setActiveMarker(null)}
                              >
                                <div
                                  style={{
                                    maxWidth: "280px",
                                    whiteSpace: "normal",
                                    wordWrap: "break-word",
                                  }}
                                >
                                  <h6 className="fw-bold mb-2">{nopol}</h6>
                                  <div className="mb-1 small">
                                    <strong>Driver </strong> {driverName} (
                                    {pos.telpon || "-"})
                                  </div>
                                  <div className="mb-1 small">
                                    <strong>Pekerjaan </strong>{" "}
                                    {pos.deskripsi || "-"}
                                  </div>
                                  <div className="mb-1 small">
                                    <strong>WO </strong> {pos.nomor_wo || "-"}
                                  </div>
                                  <div className="mb-1 small">
                                    <strong>Lokasi </strong>{" "}
                                    {pos.fullAddress || pos.locationName || "-"}
                                  </div>
                                  <div className="mb-1 small">
                                    <strong>Origin </strong> {pos.origin || "-"}
                                  </div>
                                  <div className="mb-1 small">
                                    <strong>Destination </strong>{" "}
                                    {pos.destination || "-"}
                                  </div>
                                  <div className="mb-1 small">
                                    <strong>Tonase </strong>{" "}
                                    {formatAngka(pos.tonase_total)} Kg
                                  </div>
                                  <div className="mb-0 small">
                                    <strong>Kecepatan </strong> {pos.speed || 0}{" "}
                                    km/h
                                  </div>
                                </div>
                              </InfoWindow>
                            )}
                          </Marker>
                        ) : null;
                      })}
                    </GoogleMap>
                  </div>
                ) : (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2">Memuat Google Maps...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">Rekap Pekerjaan</span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-4 col-md-12 mb-4">
        <div className="card bg-primary h-100">
          <div className="card-body">
            <div className="d-flex align-items-center">
              <i className="bx bx-folder-open text-white fs-1 me-3"></i>
              <div>
                <h6 className="text-white mb-1">Total Pekerjaan</h6>
                <h4 className="text-white mb-0">1</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-4 col-md-12 mb-4">
        <div className="card bg-danger h-100">
          <div className="card-body">
            <div className="d-flex align-items-center">
              <i className="bx bx-time text-white fs-1 me-3"></i>
              <div>
                <h6 className="text-white mb-1">Pekerjaan On Going</h6>
                <h3 className="text-white mb-0">1</h3>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-4 col-md-12 mb-4">
        <div className="card bg-success h-100">
          <div className="card-body">
            <div className="d-flex align-items-center">
              <i className="bx bx-check-circle text-white fs-1 me-3"></i>
              <div>
                <h6 className="text-white mb-1">Pekerjaan Selesai</h6>
                <h3 className="text-white mb-0">0</h3>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">Monitoring Armada</span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-12 mb-4">
        <div className="card">
          <div className="card-body">
            <div className="table-responsive text-nowrap">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Driver</th>
                    <th>Nopol</th>
                    <th>Kecepatan</th>
                    <th>Lokasi Terakhir</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.length > 0 ? (
                    positions.map((pos, index) => {
                      const nopol = pos.nopol || "-";
                      const driverName = pos.nama_driver || "-";
                      const hasGps = !!pos.lat;
                      const isMoving = hasGps && parseFloat(pos.speed) > 0;
                      return (
                        <tr
                          key={`row-${pos.id_wo_aktif || index}`}
                          style={{ cursor: hasGps ? "pointer" : "default" }}
                          onClick={() => {
                            if (hasGps) {
                              handleMarkerClick(pos);
                              if (map) {
                                map.panTo({
                                  lat: parseFloat(pos.lat),
                                  lng: parseFloat(pos.lng),
                                });
                                map.setZoom(16);
                              }
                            }
                          }}
                        >
                          <td>{index + 1}</td>
                          <td>{driverName}</td>
                          <td className="">{nopol}</td>
                          <td>
                            {hasGps
                              ? `${parseFloat(pos.speed || 0).toFixed(0)} km/h`
                              : "-"}
                          </td>
                          <td>{pos.locationName}</td>
                          <td>
                            {!hasGps ? (
                              <span className="badge bg-label-warning">
                                Menunggu GPS
                              </span>
                            ) : isMoving ? (
                              <span className="badge bg-label-success">
                                Bergerak
                              </span>
                            ) : (
                              <span className="badge bg-label-secondary">
                                Parkir
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center">
                        Tidak ada data armada aktif
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
