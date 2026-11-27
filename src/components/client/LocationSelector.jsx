
import { useState } from "react";
import { CaretDown, CaretUp, MapPin } from "@phosphor-icons/react";

export default function LocationSelector({
  location,
  loadingLocation,
  locationError,
  selectLocation,
  detectLocation,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [city, setCity] = useState("");
  const [state, setState] = useState("");

  const handleDetectLocation = async () => {
    const detected = await detectLocation();

    if (detected) {
      setCity(detected.city || "");
      setState(detected.state || "");
      setIsOpen(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const selectedCity = city.trim();
    const selectedState = state.trim().toUpperCase();

    if (!/^[A-Z]{2}$/.test(selectedState)) {
      return;
    }

    selectLocation({
      city: selectedCity,
      state: selectedState,
    });

    setIsOpen(false);
  };

  const handleToggle = () => {
    if (!isOpen) {
      setCity(location?.city || "");
      setState(location?.state || "");
    }

    setIsOpen((previous) => !previous);
  };

  const locationLabel = location?.state
    ? location.city
      ? `${location.city} - ${location.state}`
      : location.state
    : "Selecionar localização";

  return (
    <div className="relative text-white">
      {/* Botão principal */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-controls="location-selector-panel"
        className="flex items-center gap-4 rounded-lg px-1 py-2 transition hover:text-[#C39F20] focus-visible:outline-2 focus-visible:outline-[#C39F20]"
      >
        <MapPin size={32} className="text-[#C39F20]" aria-hidden="true" />

        <span className="text-base font-semibold">
          {locationLabel}
        </span>

        {isOpen ? <CaretUp size={22} className="text-[#C39F20]" aria-hidden="true" /> : <CaretDown size={22} className="text-[#C39F20]" aria-hidden="true" />}
      </button>

      {/* Painel de seleção */}
      {isOpen && (
        <div
          id="location-selector-panel"
          className="absolute left-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-white/10 bg-[#151515] p-5 shadow-2xl"
        >
          <h3 className="mb-2 text-base font-semibold">
            Onde deseja encontrar empresas?
          </h3>

          <p className="mb-5 text-sm text-gray-400">
            Utilize sua localização atual ou escolha
            uma cidade e estado.
          </p>

          <p className="mb-4 text-xs text-gray-400">Ao permitir a localização, suas coordenadas são enviadas ao BigDataCloud para identificar a cidade e o estado.</p>
          {/* Localização pelo navegador */}
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={loadingLocation}
            className="w-full rounded-lg border border-[#D4AF37] px-4 py-3 text-sm font-medium text-[#D4AF37] transition hover:bg-[#D4AF37]/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingLocation
              ? "Identificando localização..."
              : "Usar minha localização atual"}
          </button>

          <div className="my-5 border-t border-white/10" />

          {/* Seleção manual */}
          <form
            onSubmit={handleSubmit}
            className="space-y-3"
          >
            <div>
              <label
                htmlFor="location-city"
                className="mb-2 block text-sm text-gray-300"
              >
                Cidade
              </label>

              <input
                id="location-city"
                type="text"
                placeholder="Ex: Taquarituba"
                value={city}
                onChange={(event) =>
                  setCity(event.target.value)
                }
                className="w-full rounded-lg border border-white/10 bg-black px-4 py-3 text-sm text-white outline-none transition focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label
                htmlFor="location-state"
                className="mb-2 block text-sm text-gray-300"
              >
                Estado (UF)
              </label>

              <input
                id="location-state"
                type="text"
                placeholder="Ex: SP"
                value={state}
                onChange={(event) =>
                  setState(event.target.value.toUpperCase())
                }
                maxLength={2}
                pattern="[A-Za-z]{2}"
                title="Informe a sigla do estado com duas letras."
                required
                className="w-full rounded-lg border border-white/10 bg-black px-4 py-3 text-sm uppercase text-white outline-none transition focus:border-[#D4AF37]"
              />
            </div>

            <p className="text-xs text-gray-500">
              Deixe a cidade em branco para buscar
              empresas em todo o estado.
            </p>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#D4AF37] px-4 py-3 font-semibold text-black transition hover:opacity-90"
            >
              Aplicar localização
            </button>
          </form>

          {/* Erro na geolocalização */}
          {locationError && (
            <p
              role="alert"
              className="mt-4 text-sm text-red-400"
            >
              {locationError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
