import json
import pandas as pd


def preprocess_weather_dataset():
    print("Membaca dataset Kaggle Weather (weatherHistory.csv)...")
    # Pastikan file weatherHistory.csv berada di folder yang sama dengan script ini
    df = pd.read_csv(
        "weatherHistory.csv",
        usecols=[
            "Formatted Date",
            "Summary",
            "Precip Type",
            "Temperature (C)",
            "Humidity",
            "Wind Speed (km/h)",
        ],
    )

    # Bersihkan nilai kosong pada kolom numerik utama
    df["Precip Type"] = df["Precip Type"].fillna("none")
    df = df.dropna(subset=["Temperature (C)", "Humidity", "Wind Speed (km/h)"])

    # Ambil 10.000 baris pertama untuk pengujian hingga n = 10.000
    sample = df.head(10000).copy()
    sample = sample.rename(
        columns={
            "Formatted Date": "date",
            "Summary": "summary",
            "Precip Type": "precip_type",
            "Temperature (C)": "temperature_c",
            "Humidity": "humidity",
            "Wind Speed (km/h)": "wind_speed_kmh",
        }
    )

    # Rapikan format tanggal dan desimal
    sample["date"] = sample["date"].astype(str).str.slice(0, 19)
    sample["temperature_c"] = sample["temperature_c"].round(2)
    sample["humidity"] = sample["humidity"].round(2)
    sample["wind_speed_kmh"] = sample["wind_speed_kmh"].round(2)

    # Simpan ke CSV untuk dokumentasi laporan
    sample.to_csv("processed_weather.csv", index=False)

    # Ekspor otomatis ke data.js di folder yang sama
    records = sample.to_dict(orient="records")
    js_content = (
        f"// Data asli hasil preprocessing Kaggle Weather Dataset "
        f"(weatherHistory.csv - {len(records)} baris)\n"
    )
    js_content += f"const WEATHER_DATA = {json.dumps(records, indent=2)};\n"

    with open("data.js", "w", encoding="utf-8") as f:
        f.write(js_content)

    print("Selesai! File processed_weather.csv dan data.js berhasil dibuat.")


if __name__ == "__main__":
    preprocess_weather_dataset()
