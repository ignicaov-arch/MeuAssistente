import { useMemo, useState } from 'react';
import { AlertTriangle, Minus, Plus, Snowflake, Syringe } from 'lucide-react';
import {
  SYRINGE_SPECS,
  TOXINA_BRANDS,
  calculateSyringeDraw,
  getBrandConfig,
  type DilutionMode,
  type SyringeType,
  type ToxinaBrand,
} from '../../../domain/toxina-calc';
import { ToxinaHeader } from '../components/ToxinaHeader';

type SyringeBase = '0.3mL' | '0.5mL' | '1mL';

export function CalculadoraPage() {
  const [brand, setBrand] = useState<ToxinaBrand>('Botox');
  const [vialUnits, setVialUnits] = useState<number>(100);
  const [dilution, setDilution] = useState<DilutionMode>('seca');
  const [syringeBase, setSyringeBase] = useState<SyringeBase>('0.5mL');
  const [oneMlScale, setOneMlScale] = useState<'1by1' | '2by2'>('1by1');
  const [desiredUnits, setDesiredUnits] = useState<number>(20);

  const brandConfig = useMemo(() => getBrandConfig(brand), [brand]);
  const syringeType: SyringeType = syringeBase === '1mL' ? (oneMlScale === '2by2' ? '1mL_2by2' : '1mL_1by1') : syringeBase;

  const result = useMemo(
    () => calculateSyringeDraw({ brand, vialUnits, dilution, syringeType, desiredStandardUnits: desiredUnits }),
    [brand, vialUnits, dilution, syringeType, desiredUnits],
  );

  const handleBrandChange = (nextBrand: ToxinaBrand) => {
    setBrand(nextBrand);
    const cfg = getBrandConfig(nextBrand);
    if (!cfg.vials.includes(vialUnits)) setVialUnits(cfg.vials[0]);
  };

  const adjustUnits = (delta: number) => setDesiredUnits((prev) => Math.max(0, Math.round((prev + delta) * 10) / 10));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <ToxinaHeader title="Calculadora de Toxina e Seringa" subtitle="Conversão exata de unidades padrão para mL e risquinhos da seringa." />

      {brand === 'Dysport' ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span><strong>Conversão Dysport 2,5:1 ativa:</strong> 1U padrão = 2,5U Dysport (300U = 120U padrão; 500U = 200U padrão).</span>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">Marca</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TOXINA_BRANDS.map((item) => (
                <button key={item.brand} type="button" onClick={() => handleBrandChange(item.brand)} className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${brand === item.brand ? 'border-neutral-900 bg-neutral-100 text-neutral-900' : 'border-stone-200 text-stone-700 hover:bg-stone-50'}`}>
                  {item.brand}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">Frasco</label>
              <div className="flex flex-wrap gap-2">
                {brandConfig.vials.map((vial) => (
                  <button key={vial} type="button" onClick={() => setVialUnits(vial)} className={`rounded-xl border px-3.5 py-2 text-sm font-semibold ${vialUnits === vial ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-stone-200 text-stone-700 hover:bg-stone-50'}`}>
                    {vial}U
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">Diluição</label>
              <div className="grid grid-cols-2 gap-2">
                {(['seca', 'molhada'] as const).map((mode) => (
                  <button key={mode} type="button" onClick={() => setDilution(mode)} className={`rounded-xl border px-3 py-2 text-sm font-medium ${dilution === mode ? 'border-neutral-900 bg-neutral-100 text-neutral-900' : 'border-stone-200 text-stone-700 hover:bg-stone-50'}`}>
                    {mode === 'seca' ? 'Seca (100U/mL)' : 'Molhada (50U/mL)'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">Seringa</label>
            <div className="grid grid-cols-3 gap-2">
              {(['0.3mL', '0.5mL', '1mL'] as const).map((base) => (
                <button key={base} type="button" onClick={() => setSyringeBase(base)} className={`rounded-xl border px-3 py-2 text-sm font-medium ${syringeBase === base ? 'border-neutral-900 bg-neutral-100 text-neutral-900' : 'border-stone-200 text-stone-700 hover:bg-stone-50'}`}>
                  {base.replace('.', ',')}
                </button>
              ))}
            </div>
            {syringeBase === '1mL' ? (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-stone-500">Escala 1 mL:</span>
                {(['1by1', '2by2'] as const).map((scale) => (
                  <button key={scale} type="button" onClick={() => setOneMlScale(scale)} className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${oneMlScale === scale ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-stone-200 text-stone-700'}`}>
                    {scale === '1by1' ? '1 em 1' : '2 em 2'}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <label htmlFor="desired-units" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">Unidades padrão desejadas</label>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => adjustUnits(-0.5)} className="inline-flex h-10 items-center gap-1 rounded-xl border border-stone-300 px-3 text-sm font-semibold text-stone-700 hover:bg-stone-50">
                <Minus className="h-3.5 w-3.5" /> 0,5
              </button>
              <input id="desired-units" type="number" min={0} step={0.5} value={desiredUnits} onChange={(e) => setDesiredUnits(Math.max(0, Number(e.target.value) || 0))} className="h-10 w-28 rounded-xl border border-stone-300 px-3 text-center text-base font-semibold text-stone-900" />
              <button type="button" onClick={() => adjustUnits(0.5)} className="inline-flex h-10 items-center gap-1 rounded-xl border border-stone-300 px-3 text-sm font-semibold text-stone-700 hover:bg-stone-50">
                <Plus className="h-3.5 w-3.5" /> 0,5
              </button>
            </div>
          </div>
        </section>

        <aside className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-100/50 p-5 lg:col-span-5">
          <div className="flex items-center gap-2 text-neutral-900">
            <Syringe className="h-5 w-5" />
            <h2 className="font-serif text-xl font-semibold">Resultado da Aspiração</h2>
          </div>
          <p className="text-xs text-stone-600">{SYRINGE_SPECS[syringeType].label} • Soro no frasco: <strong>{result.salineMl} mL</strong></p>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-neutral-200 bg-white p-3.5">
              <span className="text-xs text-stone-500">Risquinhos (ticks)</span>
              <p className="mt-1 text-2xl font-bold text-neutral-900">{result.ticks}</p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-3.5">
              <span className="text-xs text-stone-500">Volume exato</span>
              <p className="mt-1 text-2xl font-bold text-stone-900">{result.volumeMl} mL</p>
            </div>
          </div>

          {brand === 'Dysport' ? (
            <div className="rounded-xl border border-stone-200 bg-white p-3 text-sm text-stone-700">
              Equivalente em Dysport: <strong>{result.dysportEquivalentUnits} U</strong>
            </div>
          ) : null}

          {result.overflowWarning ? (
            <div className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>Capacidade da seringa ({result.capacityUnits}U) excedida. Fracione em <strong>{result.syringesNeeded} seringas</strong>.</span>
            </div>
          ) : null}

          <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900">
            <Snowflake className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
            <span>Após reconstituição, armazenar entre <strong>2 °C e 8 °C</strong> e utilizar em até <strong>24 horas</strong>.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
