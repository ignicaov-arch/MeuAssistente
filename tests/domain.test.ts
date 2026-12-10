import { describe, expect, it } from 'vitest';
import {
  calculateSyringeDraw,
  getBrandConfig,
  getSalineVolumeMl,
} from '../src/domain/toxina-calc';
import { calculatePricing, simulateInstallment } from '../src/domain/pricing-calc';
import { evaluateAnamneseAlerts } from '../src/domain/anamnese-alerts';
import { generateTicketCombo } from '../src/domain/ticket-combos';
import { buildSafeCsv, escapeCsvCell, formatBrlFromCents } from '../src/domain/csv-safe';

describe('Toxina Botulinica Calculator', () => {
  it('computes Seca and Molhada dilution and 1em1 vs 2em2 ticks', () => {
    expect(getSalineVolumeMl('Botox', 100, 'seca')).toBe(1);
    expect(getSalineVolumeMl('Botox', 100, 'molhada')).toBe(2);
    expect(getSalineVolumeMl('Dysport', 300, 'seca')).toBe(1.2);
    expect(getSalineVolumeMl('Dysport', 500, 'molhada')).toBe(4);
    expect(getBrandConfig('Botox').vials).toEqual([50, 100, 200]);

    const draw1by1 = calculateSyringeDraw({
      brand: 'Botox',
      vialUnits: 100,
      dilution: 'molhada',
      syringeType: '1mL_1by1',
      desiredStandardUnits: 4,
    });
    expect(draw1by1.volumeMl).toBeCloseTo(0.08, 4);
    expect(draw1by1.ticks).toBe(8);
    expect(draw1by1.syringesNeeded).toBe(1);

    const draw2by2 = calculateSyringeDraw({
      brand: 'Dysport',
      vialUnits: 500,
      dilution: 'molhada',
      syringeType: '1mL_2by2',
      desiredStandardUnits: 4,
    });
    expect(draw2by2.ticks).toBe(4);
    expect(draw2by2.dysportEquivalentUnits).toBe(10);
  });

  it('flags multi-syringe overflow when desired dose exceeds 0.3mL capacity', () => {
    const overflow = calculateSyringeDraw({
      brand: 'Botox',
      vialUnits: 100,
      dilution: 'molhada',
      syringeType: '0.3mL',
      desiredStandardUnits: 50,
    });
    expect(overflow.capacityUnits).toBe(15);
    expect(overflow.syringesNeeded).toBe(4);
    expect(overflow.overflowWarning).toBe(true);
  });
});

describe('Pricing & Installment Gross-Up', () => {
  it('allocates fixed costs using unrounded effective appointments and gross-up fees', () => {
    const res = calculatePricing({
      totalFixedCosts: 1050,
      durationMin: 60,
      hoursPerDay: 8,
      daysPerMonth: 22,
      occupancyPct: 60,
      materials: [{ name: 'Kit', boxPrice: 100, boxQty: 10, unitsUsed: 2 }],
      profitMarginPct: 50,
    });
    expect(res.possibleAppointments).toBe(176);
    expect(res.effectiveDisplay).toBe(105);
    expect(res.fixedCostPerProc).toBeCloseTo(1050 / 105.6, 4);
    expect(res.materialsCost).toBe(20);
    expect(res.suggestedPrice).toBeCloseTo((1050 / 105.6 + 20) * 1.5, 4);

    const card = simulateInstallment(res.suggestedPrice, 2, 5);
    expect(card.cardPrice).toBeCloseTo(res.suggestedPrice / 0.95, 4);
    expect(card.installmentValue).toBeCloseTo(card.cardPrice / 2, 4);
    expect(card.netIfChargedCashPrice).toBeCloseTo(res.suggestedPrice * 0.95, 4);
  });
});

describe('Anamnese Alerts, Ticket Combos & CSV Safety', () => {
  it('triggers red contraindications and yellow alerts accurately', () => {
    const result = evaluateAnamneseAlerts({
      pregnantOrLactating: true,
      neuromuscularDisease: true,
      allergyToComponents: true,
      activeLocalInfection: true,
      aminoglycosidesUse: true,
      uncontrolledCoagulopathy: true,
      anticoagulantsOrAntiplatelets: true,
      recentVaccineUnder15Days: true,
      previousBotoxComplication: true,
      recentFacialProcedure: true,
      chronicSmokingOrAlcohol: true,
      autoimmuneDiseaseControlled: true,
      unrealisticExpectations: true,
      complaints: ['flacidez facial', 'olheiras'],
    });
    expect(result.redAlerts).toHaveLength(6);
    expect(result.yellowAlerts).toHaveLength(7);
    expect(result.opportunities.length).toBeGreaterThanOrEqual(2);
  });

  it('generates deterministic combos and sanitizes CSV formula payloads', () => {
    const combo = generateTicketCombo('Botox', 'Cliente recorrente', 'Rejuvenescimento');
    expect(combo.complementary.length).toBeGreaterThan(0);
    expect(combo.pitchScript).toContain('Botox');

    expect(escapeCsvCell('=CMD|calc')).toBe('"\'=CMD|calc"');
    expect(escapeCsvCell('+1+1')).toBe('"\'+1+1"');
    expect(buildSafeCsv(['Nome', 'Valor'], [['Ana', '=1+1']])).toContain('"\'=1+1"');
    expect(formatBrlFromCents(15000)).toContain('150,00');
  });
});
