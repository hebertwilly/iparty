
export const getCurrentPosition = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(
        new Error("Geolocalização não suportada pelo navegador.")
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        if (error.code === 1) {
          reject(new Error("Permissão de localização negada."));
        } else if (error.code === 2) {
          reject(new Error("Localização indisponível."));
        } else if (error.code === 3) {
          reject(new Error("Tempo limite para obter localização."));
        } else {
          reject(new Error("Erro ao obter localização."));
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  });
};


export const getLocationFromCoordinates = async (
  latitude,
  longitude
) => {
  const url = new URL(
    "https://api.bigdatacloud.net/data/reverse-geocode-client"
  );

  url.searchParams.set("latitude", latitude);
  url.searchParams.set("longitude", longitude);
  url.searchParams.set("localityLanguage", "pt");

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Erro ao consultar a localização.");
  }

  const data = await response.json();

  if (data.countryCode !== "BR") {
    throw new Error("Localização fora do Brasil.");
  }

  const city = data.city;
  const state = data.principalSubdivisionCode
    ?.split("-")[1];

  if (!city || !state || state.length !== 2) {
    throw new Error(
      "Não foi possível identificar a cidade e o estado."
    );
  }

  return {
    city,
    state,
  };
};


export const getCurrentLocation = async () => {
  const { latitude, longitude } =
    await getCurrentPosition();

  return await getLocationFromCoordinates(
    latitude,
    longitude
  );
};
