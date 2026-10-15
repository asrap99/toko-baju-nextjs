"use client";

import { useEffect, useState } from "react";

// =====================================================
// TYPE YANG DIKIRIM KE CHECKOUT
// =====================================================
export type AddressData = {
  regencyId: string;
  regencyName: string;

  districtId: string;
  districtName: string;

  villageId: string;
  villageName: string;

  postalCode: string;
};

// =====================================================
// TYPE DATA WILAYAH
// =====================================================
type Wilayah = {
  id: string;
  name: string;
  postal_code?: string;
};

// =====================================================
// PROPS
// =====================================================
type AddressSelectorProps = {
  onChange: (
    data: AddressData | null
  ) => void;
};

// =====================================================
// API
// =====================================================
const API_BASE =
  "https://www.emsifa.com/api-wilayah-indonesia/api";

// =====================================================
// WILAYAH YANG DIPERBOLEHKAN
// =====================================================
const ALLOWED_REGENCIES = [
  "KOTA MAKASSAR",
  "KABUPATEN GOWA",
  "KABUPATEN MAROS",
  "KABUPATEN TAKALAR",
];

// =====================================================
// COMPONENT
// =====================================================
export default function AddressSelector({
  onChange,
}: AddressSelectorProps) {

  // ===================================================
  // DATA
  // ===================================================
  const [regencies, setRegencies] =
    useState<Wilayah[]>([]);

  const [districts, setDistricts] =
    useState<Wilayah[]>([]);

  const [villages, setVillages] =
    useState<Wilayah[]>([]);

  // ===================================================
  // VALUE
  // ===================================================
  const [regencyId, setRegencyId] =
    useState("");

  const [districtId, setDistrictId] =
    useState("");

  const [villageId, setVillageId] =
    useState("");

  // ===================================================
  // LOADING
  // ===================================================
  const [loadingRegency, setLoadingRegency] =
    useState(false);

  const [loadingDistrict, setLoadingDistrict] =
    useState(false);

  const [loadingVillage, setLoadingVillage] =
    useState(false);

  // ===================================================
  // ERROR
  // ===================================================
  const [error, setError] =
    useState("");

  // ===================================================
  // LOAD KABUPATEN / KOTA
  // ===================================================
  useEffect(() => {

    const fetchRegencies =
      async () => {

        try {

          setLoadingRegency(
            true
          );

          setError("");

          const response =
            await fetch(
              `${API_BASE}/regencies/73.json`
            );

          if (!response.ok) {
            throw new Error(
              "Gagal mengambil kabupaten/kota."
            );
          }

          const data:
            Wilayah[] =
            await response.json();

          const filtered =
            data.filter(
              (item) =>
                ALLOWED_REGENCIES.includes(
                  item.name.toUpperCase()
                )
            );

          setRegencies(
            filtered
          );

        } catch (err) {

          console.error(
            err
          );

          setError(
            "Gagal mengambil kabupaten/kota."
          );

        } finally {

          setLoadingRegency(
            false
          );

        }
      };

    void fetchRegencies();

  }, []);

  // ===================================================
  // KABUPATEN / KOTA BERUBAH
  // ===================================================
  const handleRegencyChange =
    async (
      e: React.ChangeEvent<HTMLSelectElement>
    ) => {

      const selectedId =
        e.target.value;

      setRegencyId(
        selectedId
      );
      setDistrictId(
        ""
      );
      setVillageId(
        ""
      );
      setDistricts(
        []
      );
      setVillages(
        []
      );
      onChange(
        null
      );
      if (!selectedId) {
        return;
      }

      try {

        setLoadingDistrict(
          true
        );

        setError("");

        const response =
          await fetch(
            `${API_BASE}/districts/${selectedId}.json`
          );

        if (!response.ok) {
          throw new Error(
            "Gagal mengambil kecamatan."
          );
        }

        const data:
          Wilayah[] =
          await response.json();

        setDistricts(
          data
        );

      } catch (err) {

        console.error(
          err
        );

        setError(
          "Gagal mengambil kecamatan."
        );

      } finally {

        setLoadingDistrict(
          false
        );

      }
    };

  // ===================================================
  // KECAMATAN BERUBAH
  // ===================================================
  const handleDistrictChange =
    async (
      e: React.ChangeEvent<HTMLSelectElement>
    ) => {

      const selectedId =
        e.target.value;

      setDistrictId(
        selectedId
      );

      setVillageId(
        ""
      );

      setVillages(
        []
      );

      onChange(
        null
      );

      if (!selectedId) {
        return;
      }

      try {

        setLoadingVillage(
          true
        );

        setError("");

        const response =
          await fetch(
            `${API_BASE}/villages/${selectedId}.json`
          );

        if (!response.ok) {
          throw new Error(
            "Gagal mengambil kelurahan/desa."
          );
        }

        const data:
          Wilayah[] =
          await response.json();

        setVillages(
          data
        );

      } catch (err) {

        console.error(
          err
        );

        setError(
          "Gagal mengambil kelurahan/desa."
        );

      } finally {

        setLoadingVillage(
          false
        );

      }
    };

  // ===================================================
  // KELURAHAN BERUBAH
  // ===================================================
  const handleVillageChange =
    (
      e: React.ChangeEvent<HTMLSelectElement>
    ) => {

      const selectedId =
        e.target.value;

      setVillageId(
        selectedId
      );

      if (!selectedId) {

        onChange(
          null
        );

        return;
      }

      const selectedRegency =
        regencies.find(
          (item) =>
            item.id ===
            regencyId
        );

      const selectedDistrict =
        districts.find(
          (item) =>
            item.id ===
            districtId
        );

      const selectedVillage =
        villages.find(
          (item) =>
            item.id ===
            selectedId
        );

      if (
        !selectedRegency ||
        !selectedDistrict ||
        !selectedVillage
      ) {

        onChange(
          null
        );

        return;
      }

      const addressData:
        AddressData = {

        regencyId:
          selectedRegency.id,
        regencyName:
          selectedRegency.name,
        districtId:
          selectedDistrict.id,
        districtName:
          selectedDistrict.name,
        villageId:
          selectedVillage.id,
        villageName:
          selectedVillage.name,
        postalCode:
          selectedVillage.postal_code ||
          "",
      };

      onChange(
        addressData
      );
    };

  // ===================================================
  // UI
  // ===================================================
  return (
    <div className="space-y-4">

      {/* ===============================================
          KABUPATEN / KOTA
      =============================================== */}
      <div>

        <label className="block text-sm font-semibold mb-1">
          Kabupaten / Kota
        </label>

        <select
          value={
            regencyId
          }
          onChange={
            handleRegencyChange
          }
          disabled={
            loadingRegency
          }
          className="w-full border p-3 rounded-lg bg-white"
        >

          <option value="">
            {loadingRegency
              ? "Memuat kabupaten/kota..."
              : "Pilih Kabupaten / Kota"}
          </option>

          {regencies.map(
            (item) => (

              <option
                key={
                  item.id
                }
                value={
                  item.id
                }
              >
                {item.name}
              </option>

            )
          )}

        </select>

      </div>

      {/* ===============================================
          KECAMATAN
      =============================================== */}
      <div>

        <label className="block text-sm font-semibold mb-1">
          Kecamatan
        </label>

        <select
          value={
            districtId
          }
          onChange={
            handleDistrictChange
          }
          disabled={
            !regencyId ||
            loadingDistrict
          }
          className="w-full border p-3 rounded-lg bg-white disabled:bg-gray-100"
        >

          <option value="">
            {loadingDistrict
              ? "Memuat kecamatan..."
              : "Pilih Kecamatan"}
          </option>

          {districts.map(
            (item) => (

              <option
                key={
                  item.id
                }
                value={
                  item.id
                }
              >
                {item.name}
              </option>

            )
          )}

        </select>

      </div>

      {/* ===============================================
          KELURAHAN
      =============================================== */}
      <div>

        <label className="block text-sm font-semibold mb-1">
          Kelurahan / Desa
        </label>

        <select
          value={
            villageId
          }
          onChange={
            handleVillageChange
          }
          disabled={
            !districtId ||
            loadingVillage
          }
          className="w-full border p-3 rounded-lg bg-white disabled:bg-gray-100"
        >

          <option value="">
            {loadingVillage
              ? "Memuat kelurahan..."
              : "Pilih Kelurahan / Desa"}
          </option>

          {villages.map(
            (item) => (

              <option
                key={
                  item.id
                }
                value={
                  item.id
                }
              >
                {item.name}
              </option>

            )
          )}

        </select>

      </div>

      {/* ===============================================
          ERROR
      =============================================== */}
      {error && (

        <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded-lg">
          {error}
        </div>

      )}

    </div>
  );
}