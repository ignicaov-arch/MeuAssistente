import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Beaker, FlaskConical } from 'lucide-react';
import {
  TOXINA_BRANDS,
  getBrandConfig,
  getSalineVolumeMl,
  getStandardYield,
  type DilutionMode,
  type ToxinaBrand,
} from '../../../domain/toxina-calc';
import { DILUTION_PROTOCOL_STEPS } from '../../../data/toxina-catalog';
import { ToxinaHeader } from '../components/ToxinaHeader';

export function DiluicaoPage() {
  const navigate = useNavigate();
  const [brand, setBrand] = useState<ToxinaBrand>('Botox');
  const [vialUnits, setVialUnits] = useState<number>(100);
  const [selectedDilution, setSelectedDilution] = useState<DilutionMode>('seca');

  const brandConfig = useMemo(() => getBrandConfig(brand), [brand]);
  const standardYield = useMemo(() => getStandardYield(brand, vialUnits), [brand, vialUnits]);
  const secaMl = useMemo(() => getSalineVolumeMl(brand, vialUnits, 'seca'), [brand, vialUnits]);
  const molhadaMl = useMemo(() => getSalineVolumeMl(brand, vialUnits, 'molhada'), [brand, vialUnits]);

  const handleBrandChange = (nextBrand: ToxinaBrand) => {
    setBrand(nextBrand);
    const cfg = getBrandConfig(nextBrand);
    if (!cfg.vials.includes(vialUnits)) {
      setVialUnits(cfg.vials[0]);
    }
  };

  const handleRegisterVial = () => {
    const salineMl = selectedDilution === 'seca' ? secaMl : molhadaMl;
    navigate('/app/toxina/frasco-aberto', {
      state: {
        brand,
        vialUnits,
        dilution: selectedDilution,
        salineMl,
        standardYield,
      },
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <ToxinaHeader
        title="Diluição e Reconstituição"
        subtitle="Cálculo de soro estéril 0,9% e protocolo asséptico em 6 passos."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-stone-600">Marca</label>
            <div className="grid grid-cols-2 gap-2">
              {TOXINA_BRANDS.map((item) => (
                <button
                  key={item.brand}
                  type="button"
                  onClick={() => handleBrandChange(item.brand)}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium ${
                    brand === item.brand
                      ? 'border-neutral-900 bg-neutral-100 text-neutral-900'
                      : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  {item.brand}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-stone-600">Frasco</label>
            <div className="flex flex-wrap gap-2">
              {brandConfig.vials.map((vial) => (
                <button
                  key={vial}
                  type="button"
                  onClick={() => setVialUnits(vial)}
                  className={`rounded-xl border px-3.5 py-2 text-sm font-semibold ${
                    vialUnits === vial
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  {vial}U
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-stone-500">
              Rendimento padrão: <strong>{standardYield}U</strong>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedDilution('seca')}
              className={`rounded-xl border p-3.5 text-left transition ${
                selectedDilution === 'seca'
                  ? 'border-neutral-900 bg-neutral-100'
                  : 'border-stone-200 hover:bg-stone-50'
              }`}
            >
              <span className="text-xs font-semibold uppercase text-stone-500">Seca (100U/mL)</span>
              <p className="mt-1 text-2xl font-bold text-stone-900">{secaMl} mL</p>
            </button>
            <button
              type="button"
              onClick={() => setSelectedDilution('molhada')}
              className={`rounded-xl border p-3.5 text-left transition ${
                selectedDilution === 'molhada'
                  ? 'border-neutral-900 bg-neutral-100'
                  : 'border-stone-200 hover:bg-stone-50'
              }`}
            >
              <span className="text-xs font-semibold uppercase text-stone-500">Molhada (50U/mL)</span>
              <p className="mt-1 text-2xl font-bold text-stone-900">{molhadaMl} mL</p>
            </button>
          </div>

          <button
            type="button"
            onClick={handleRegisterVial}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold text-white hover:bg-neutral-800"
          >
            <FlaskConical className="h-4 w-4" />
            Registrar como frasco aberto
          </button>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center gap-2 text-stone-900">
            <Beaker className="h-5 w-5 text-neutral-900" />
            <h2 className="font-serif text-xl font-semibold">Protocolo de Reconstituição (6 Passos)</h2>
          </div>
          <ol className="space-y-3">
            {DILUTION_PROTOCOL_STEPS.map((step) => (
              <li key={step.step} className="flex gap-3 rounded-xl border border-stone-100 bg-stone-50/70 p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-xs font-bold text-white">
                  {step.step}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-stone-900">{step.title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-600">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
