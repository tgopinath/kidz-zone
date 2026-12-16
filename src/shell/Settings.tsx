import { updateActiveChild } from '../shared/family'
import { Check, Play } from 'lucide-react'
import type { ReactNode } from 'react'
import { say } from '../shared/speech'
import { shared, useShared, type TextSize, type VoiceSpeed } from '../shared/store'
import { AGE_BANDS, AVATAR_COLOURS } from '../shared/worlds'
import { Card, Eyebrow, PageTitle } from './ui'
import { LANGS, useT, type Key } from '../shared/i18n'
import { nativeMode } from '../shared/native'
import type { Lang } from '../shared/store'

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="k-tabs ios-seg flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`min-h-16 rounded-xl border px-4 font-bold transition ${value === o.id ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-white hover:border-ink/30'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Row({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid gap-3 px-5 py-4 sm:grid-cols-[220px_1fr] sm:items-center">
      <div>
        <p className="font-black">{title}</p>
        {hint && <p className="text-sm text-ink-soft">{hint}</p>}
      </div>
      <div>{children}</div>
    </div>
  )
}

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="k-switch inline-flex min-h-16 cursor-pointer items-center gap-3 font-bold">
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative h-7 w-12 rounded-full bg-black/15 transition peer-checked:bg-brand peer-focus-visible:outline-3 peer-focus-visible:outline-brand after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" aria-hidden />
      {label}
    </label>
  )
}

export function SettingsScreen() {
  const s = useShared()
  const p = s.profile!
  const set = shared.updateSettings
  const t = useT()
  const sample = t('set.sample', { name: p.name })
  // the family list (profile switcher) shows the same name, age and badge
  const setProfile = (np: typeof p) => {
    shared.setProfile(np)
    updateActiveChild({ name: np.name, ageBand: np.ageBand, avatar: np.avatar })
  }
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6 sm:pt-10">
      <PageTitle eyebrow={t('set.eyebrow')} title={t('nav.settings')} lead={t('set.lead')} />

      <Eyebrow className="mb-2">{t('set.lang')}</Eyebrow>
      <Card className="mb-8 divide-y divide-line">
        <Row title={t('set.lang')} hint={t('set.langHint')}>
          <Segmented<Lang>
            label={t('set.lang')}
            value={s.settings.lang ?? 'en'}
            options={LANGS.map((l) => ({ id: l.id, label: l.native }))}
            onChange={(lang) => {
              set({ lang })
              // the phone apps draw their tab bars once at start: reload so they pick up the new labels
              if (nativeMode()) setTimeout(() => location.reload(), 150)
            }}
          />
        </Row>
      </Card>

      <Eyebrow className="mb-2">{t('set.profile')}</Eyebrow>
      <Card className="mb-8 divide-y divide-line">
        <Row title={t('set.name')}>
          <input className="k-input w-full max-w-xs" aria-label={t('set.name')} value={p.name} maxLength={20} onChange={(e) => setProfile({ ...p, name: e.target.value })} onBlur={(e) => !e.target.value.trim() && setProfile({ ...p, name: 'Explorer' })} />
        </Row>
        <Row title={t('set.age')} hint={t('set.ageHint')}>
          <Segmented label={t('set.age')} value={p.ageBand} options={AGE_BANDS.map((b) => ({ id: b.id, label: t(`age.${b.id}` as Key) }))} onChange={(ageBand) => setProfile({ ...p, ageBand })} />
        </Row>
        <Row title={t('set.badge')}>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('set.badge')}>
            {AVATAR_COLOURS.map((c) => (
              <button key={c.id} type="button" role="radio" aria-checked={p.avatar === c.id} aria-label={c.name} onClick={() => setProfile({ ...p, avatar: c.id })} className={`grid size-11 place-items-center rounded-full ring-offset-2 ${p.avatar === c.id ? 'ring-2 ring-ink' : ''}`} style={{ background: c.bg }}>
                {p.avatar === c.id && <Check size={18} color={c.fg} aria-hidden />}
              </button>
            ))}
          </div>
        </Row>
      </Card>

      <Eyebrow className="mb-2">{t('set.soundReading')}</Eyebrow>
      <Card className="mb-8 divide-y divide-line">
        <Row title={t('set.sound')} hint={t('set.soundHint')}>
          <Switch label={s.settings.sound ? t('set.on') : t('set.off')} checked={s.settings.sound} onChange={(sound) => set({ sound })} />
        </Row>
        <Row title={t('set.voice')} hint={t('set.voiceHint')}>
          <div className="flex flex-wrap items-center gap-2">
            <Segmented<VoiceSpeed> label={t('set.voice')} value={s.settings.voice} options={[{ id: 'slow', label: t('set.slow') }, { id: 'normal', label: t('set.normal') }, { id: 'fast', label: t('set.fast') }]} onChange={(voice) => { set({ voice }); void say(sample) }} />
            <button type="button" className="inline-flex min-h-16 items-center gap-1.5 rounded-xl px-3 font-bold text-brand hover:bg-brand-soft" onClick={() => void say(sample)}>
              <Play size={16} aria-hidden /> {t('set.try')}
            </button>
          </div>
        </Row>
        <Row title={t('set.text')}>
          <Segmented<TextSize> label={t('set.text')} value={s.settings.textSize} options={[{ id: 'normal', label: t('set.normal') }, { id: 'large', label: t('set.large') }, { id: 'larger', label: t('set.larger') }]} onChange={(textSize) => set({ textSize })} />
        </Row>
        <Row title={t('set.motion')} hint={t('set.motionHint')}>
          <Switch label={s.settings.reducedMotion ? t('set.on') : t('set.off')} checked={s.settings.reducedMotion} onChange={(reducedMotion) => set({ reducedMotion })} />
        </Row>
      </Card>
      <p className="mb-8 text-sm text-ink-soft">{t('set.note')}</p>
    </div>
  )
}
