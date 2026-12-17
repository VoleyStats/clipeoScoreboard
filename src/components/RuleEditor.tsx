import { t } from '../i18n';
import type { RivalEffect, ScoringRule } from '../types';
import { Field, NumberPicker, Row, Select, Stepper, Toggle } from './ui';

export function describeRule(r: ScoringRule): string {
  const serve = (r.serveAfter ?? 1) > 1 ? t.describeServe(r.serveAfter!, !!r.serveConsecutive) : '';
  return t.describeRule(r.ralliesRequired, r.pointsAwarded, r.consecutive, r.once) + serve + extras(r);
}

/** Descripción de las opciones avanzadas activas. */
function extras(r: ScoringRule): string {
  const out: string[] = [];
  if (r.scoreOnServe) out.push(t.describeServeOnly);
  if ((r.streakEvery ?? 0) >= 2) out.push(t.describeStreak(r.streakEvery!, r.streakBonus ?? 0));
  if (r.rivalEffect === 'minus') out.push(t.describeRivalMinus(r.rivalMinus ?? 1));
  if (r.rivalEffect === 'reset') out.push(t.describeRivalReset);
  if (r.startPoints) out.push(t.describeStart(r.startPoints.a, r.startPoints.b));
  return out.map((x) => ` · ${x}`).join('');
}

interface Props {
  rule: ScoringRule;
  onChange: (patch: Partial<ScoringRule>) => void;
  /** El modo por defecto no tiene la opción "solo una vez" */
  isDefault?: boolean;
}

/** Campos editables de un modo de puntuación. */
export function RuleEditor({ rule, onChange, isDefault }: Props) {
  const streakOn = (rule.streakEvery ?? 0) >= 2;
  const effect: RivalEffect = rule.rivalEffect ?? 'none';
  const start = rule.startPoints;
  return (
    <>
      <Row label={t.name}>
        <Field value={rule.name} onChange={(name) => onChange({ name })} />
      </Row>
      <Row label={t.ralliesToWin}>
        <Stepper value={rule.ralliesRequired} onChange={(v) => onChange({ ralliesRequired: v })} max={20} />
      </Row>
      <Row label={t.pointsAwarded}>
        <Stepper value={rule.pointsAwarded} onChange={(v) => onChange({ pointsAwarded: v })} max={20} />
      </Row>
      {rule.ralliesRequired > 1 && (
        <Toggle
          label={t.consecutive}
          hint={t.consecutiveHint}
          value={rule.consecutive}
          onChange={(consecutive) => onChange({ consecutive })}
        />
      )}
      <Row label={t.serveAfter} hint={t.serveAfterHint}>
        <Stepper value={rule.serveAfter ?? 1} onChange={(v) => onChange({ serveAfter: v })} max={9} />
      </Row>
      {(rule.serveAfter ?? 1) > 1 && (
        <Toggle
          label={t.serveConsecutive}
          hint={t.serveConsecutiveHint}
          value={!!rule.serveConsecutive}
          onChange={(serveConsecutive) => onChange({ serveConsecutive })}
        />
      )}
      <Toggle
        label={t.scoreOnServe}
        hint={t.scoreOnServeHint}
        value={!!rule.scoreOnServe}
        onChange={(scoreOnServe) => onChange({ scoreOnServe })}
      />
      <Toggle
        label={t.streak}
        hint={t.streakHint}
        value={streakOn}
        onChange={(on) => onChange(on ? { streakEvery: 3, streakBonus: rule.streakBonus ?? 1 } : { streakEvery: 0 })}
      />
      {streakOn && (
        <>
          <Row label={t.streakEvery}>
            <Stepper value={rule.streakEvery!} onChange={(v) => onChange({ streakEvery: v })} min={2} max={20} />
          </Row>
          <Row label={t.streakBonus}>
            <Stepper value={rule.streakBonus ?? 1} onChange={(v) => onChange({ streakBonus: v })} max={20} />
          </Row>
        </>
      )}
      <Select
        label={t.rivalEffect}
        hint={t.rivalEffectHint}
        value={effect}
        options={[
          { value: 'none', label: t.rivalNone },
          { value: 'minus', label: t.rivalMinus },
          { value: 'reset', label: t.rivalReset },
        ]}
        onChange={(rivalEffect) => onChange({ rivalEffect })}
      />
      {effect === 'minus' && (
        <Row label={t.rivalMinusPoints}>
          <Stepper value={rule.rivalMinus ?? 1} onChange={(v) => onChange({ rivalMinus: v })} max={20} />
        </Row>
      )}
      <Toggle
        label={t.startPoints}
        hint={t.startPointsHint}
        value={!!start}
        onChange={(on) => onChange({ startPoints: on ? { a: 20, b: 20 } : undefined })}
      />
      {start && (['a', 'b'] as const).map((id, i) => (
        <NumberPicker
          key={id}
          label={t.team(i + 1)}
          value={start[id]}
          onChange={(v) => onChange({ startPoints: { ...start, [id]: v } })}
          presets={[0, 10, 15, 20]}
          min={0}
        />
      ))}
      {!isDefault && (
        <Toggle
          label={t.once}
          hint={t.onceHint}
          value={rule.once}
          onChange={(once) => onChange({ once })}
        />
      )}
    </>
  );
}
