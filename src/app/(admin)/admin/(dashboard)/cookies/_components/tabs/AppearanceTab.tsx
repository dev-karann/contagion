'use client'

import React, { useState } from 'react'
import {
  CookieConsentSetting,
  THEME_OPTIONS,
  BUTTON_STYLE_OPTIONS,
  ACCENT_COLOR_OPTIONS,
  ICON_TYPE_OPTIONS,
  REOPEN_BADGE_STYLE_OPTIONS,
  CARD_PADDING_OPTIONS,
  CookieThemeMode,
} from '../types'
import {
  Palette,
  Sparkles,
  Shapes,
  Check,
  Tag,
  ToggleLeft,
  Cookie,
  Shield,
  EyeOff,
  Maximize2,
  Sliders,
  Paintbrush,
  Pipette,
} from 'lucide-react'

interface AppearanceTabProps {
  settings: CookieConsentSetting
  onChange: (patch: Partial<CookieConsentSetting>) => void
}

export function AppearanceTab({ settings, onChange }: AppearanceTabProps) {
  const isCustomTheme = settings.themeMode === 'custom'
  const [showColorPickers, setShowColorPickers] = useState(isCustomTheme)

  // Color field component helper
  const renderColorField = (
    label: string,
    key: keyof CookieConsentSetting,
    defaultVal: string,
    description: string
  ) => {
    const val = (settings[key] as string) || defaultVal
    const hexVal = /^#[0-9A-Fa-f]{6}$/.test(val)
      ? val
      : defaultVal.startsWith('#')
      ? defaultVal
      : '#fffc6a'

    return (
      <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-2xs font-mono uppercase tracking-wider font-semibold text-[var(--ink)]">
            {label}
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={hexVal}
              onChange={(e) => onChange({ [key]: e.target.value })}
              className="w-6 h-6 rounded cursor-pointer border border-slate-300 p-0 bg-transparent"
              title="Pick color"
            />
            <input
              type="text"
              value={val}
              onChange={(e) => onChange({ [key]: e.target.value })}
              placeholder={defaultVal}
              className="w-20 px-2 py-0.5 font-mono text-3xs rounded border border-slate-300 bg-white text-[var(--ink)] uppercase"
            />
          </div>
        </div>
        <p className="text-4xs text-[var(--dim)] leading-tight">{description}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 font-sans">
      {/* 1. Theme Mode (Surface & Atmosphere) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Color Palette &amp; Preset Themes
          </h4>
        </div>
        <p className="text-xs text-[var(--fg-3)]">
          Select an engineered preset or choose Custom Palette to dial in exact brand hex colors.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {THEME_OPTIONS.map((theme) => {
            const isSelected = settings.themeMode === theme.value

            return (
              <div
                key={theme.value}
                onClick={() => {
                  if (theme.value === 'custom') {
                    setShowColorPickers(true)
                    onChange({
                      themeMode: 'custom',
                      customBgColor: settings.customBgColor || '#0e1e40',
                      customTextColor: settings.customTextColor || '#ffffff',
                      customSubtextColor: settings.customSubtextColor || '#9fb0cc',
                      customLinkColor: settings.customLinkColor || '#fffc6a',
                      customBtnBg: settings.customBtnBg || '#fffc6a',
                      customBtnText: settings.customBtnText || '#132855',
                      customBorderColor: settings.customBorderColor || '#233876',
                      customIconColor: settings.customIconColor || '#fffc6a',
                      customIconBg: settings.customIconBg || 'rgba(255, 252, 106, 0.15)',
                    })
                  } else {
                    onChange({ themeMode: theme.value as CookieThemeMode })
                  }
                }}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-[var(--yellow)] bg-amber-50/40 ring-1 ring-[var(--yellow)] shadow-2xs'
                    : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="text-xs font-bold text-[var(--ink)]">{theme.label}</span>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <p className="text-3xs text-[var(--fg-3)] leading-relaxed">{theme.description}</p>
                </div>

                <div className="mt-3 pt-2 border-t border-[var(--line-2)]/60">
                  <span
                    className={`inline-block font-mono text-4xs px-2 py-0.5 rounded-full font-semibold ${theme.badgeClass}`}
                  >
                    {theme.value === 'custom' ? 'Customizable' : 'Preset'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Custom Color Overrides Accordion */}
        <div className="pt-2 border-t border-[var(--line-2)]">
          <button
            type="button"
            onClick={() => setShowColorPickers((prev) => !prev)}
            className="inline-flex items-center gap-2 text-xs font-bold text-[var(--ink)] hover:text-blue-700 transition-colors cursor-pointer"
          >
            <Pipette className="w-3.5 h-3.5 text-amber-500" />
            <span>{showColorPickers ? 'Hide Custom Color Pickers' : 'Fine-Tune Custom Colors (Hex & Swatches)'}</span>
          </button>

          {showColorPickers && (
            <div className="mt-3.5 pt-3.5 border-t border-[var(--line-2)] space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--ink)]">Custom Color Mapping</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      customBgColor: undefined,
                      customTextColor: undefined,
                      customSubtextColor: undefined,
                      customLinkColor: undefined,
                      customBtnBg: undefined,
                      customBtnText: undefined,
                      customBorderColor: undefined,
                      customIconColor: undefined,
                      customIconBg: undefined,
                    })
                  }
                  className="font-mono text-4xs text-[var(--dim)] hover:text-red-600 underline cursor-pointer"
                >
                  Reset custom colors
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {renderColorField('Background Color', 'customBgColor', '#081330', 'Modal background fill')}
                {renderColorField('Heading / Title Color', 'customTextColor', '#ffffff', 'Main banner headline text')}
                {renderColorField('Body Notice Color', 'customSubtextColor', '#9fb0cc', 'Paragraph description text')}
                {renderColorField('Link & Arrow Color', 'customLinkColor', '#fffc6a', 'Privacy policy link color')}
                {renderColorField('Primary Button BG', 'customBtnBg', '#fffc6a', 'Accept All / Save button background')}
                {renderColorField('Primary Button Text', 'customBtnText', '#132855', 'Accept All text color')}
                {renderColorField('Border Outline Color', 'customBorderColor', '#1a284e', 'Outer card stroke color')}
                {renderColorField('Icon Glyph Color', 'customIconColor', '#fffc6a', 'Cookie or Shield glyph stroke')}
                {renderColorField('Icon Box Background', 'customIconBg', '#fffc6a', 'Square icon badge background')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Banner Spacing & Internal Padding */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs space-y-4">
        <div className="flex items-center gap-2">
          <Maximize2 className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Banner Spacing &amp; Internal Breathing Room
          </h4>
        </div>
        <p className="text-xs text-[var(--fg-3)]">
          Control the internal padding, line spacing, and whitespace applied across both corner floating cards and full banners.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {CARD_PADDING_OPTIONS.map((pad) => {
            const isSelected = (settings.cardPadding || 'comfortable') === pad.value

            return (
              <div
                key={pad.value}
                onClick={() => onChange({ cardPadding: pad.value })}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-[var(--yellow)] bg-amber-50/40 ring-1 ring-[var(--yellow)] shadow-2xs'
                    : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-bold text-[var(--ink)]">{pad.label}</span>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <p className="text-3xs text-[var(--fg-3)] leading-relaxed">{pad.description}</p>
                </div>

                <div className="mt-3 pt-2 border-t border-[var(--line-2)]/60">
                  <span className="font-mono text-4xs font-bold text-[var(--dim)]">{pad.className}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. Button Shape & Geometry */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs space-y-4">
        <div className="flex items-center gap-2">
          <Shapes className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Button Shape &amp; Geometry
          </h4>
        </div>
        <p className="text-xs text-[var(--fg-3)]">
          Control the corner radius across action CTAs (Accept All, Reject, and Save Preferences).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {BUTTON_STYLE_OPTIONS.map((style) => {
            const isSelected = (settings.buttonStyle || 'rounded') === style.value

            return (
              <div
                key={style.value}
                onClick={() => onChange({ buttonStyle: style.value })}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-[var(--yellow)] bg-amber-50/40 ring-1 ring-[var(--yellow)] shadow-2xs'
                    : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="text-xs font-bold text-[var(--ink)]">{style.label}</span>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <p className="text-3xs text-[var(--fg-3)] leading-relaxed">{style.description}</p>
                </div>

                <div className="mt-3 pt-2 border-t border-[var(--line-2)]/60 flex items-center justify-center">
                  <div
                    className={`px-3 py-1 bg-[var(--ink)] text-[var(--yellow)] font-bold text-3xs font-mono shadow-xs ${
                      style.value === 'pill'
                        ? 'rounded-full'
                        : style.value === 'minimal'
                        ? 'rounded-md'
                        : 'rounded-xl'
                    }`}
                  >
                    Sample CTA
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 4. Primary Accent & CTA Color */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Primary Button Accent
          </h4>
        </div>
        <p className="text-xs text-[var(--fg-3)]">
          The color preset for the primary CTA ("Accept All" / "Save Preferences").
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {ACCENT_COLOR_OPTIONS.map((accent) => {
            const isSelected = (settings.accentColor || 'yellow') === accent.value

            return (
              <div
                key={accent.value}
                onClick={() => onChange({ accentColor: accent.value })}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-[var(--yellow)] bg-amber-50/40 ring-1 ring-[var(--yellow)] shadow-2xs'
                    : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="text-xs font-bold text-[var(--ink)]">{accent.label}</span>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <p className="text-3xs text-[var(--fg-3)] leading-relaxed">{accent.description}</p>
                </div>

                <div className="mt-3 pt-2 border-t border-[var(--line-2)]/60 flex items-center justify-center">
                  <div
                    className={`px-3 py-1 font-bold text-3xs font-mono rounded-lg shadow-xs ${accent.previewClass}`}
                  >
                    Accept All
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 5. Icon Display & Header Badge */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs space-y-4">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Iconography &amp; Micro-Badge
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* Icon Choice */}
          <div className="space-y-2">
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Header Icon
            </label>
            <div className="grid grid-cols-3 gap-2">
              {ICON_TYPE_OPTIONS.map((iconOpt) => {
                const isSelected = (settings.iconType || 'cookie') === iconOpt.value
                return (
                  <button
                    key={iconOpt.value}
                    type="button"
                    onClick={() => onChange({ iconType: iconOpt.value })}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[var(--yellow)] bg-amber-50 text-[var(--ink)] ring-1 ring-[var(--yellow)] font-bold'
                        : 'border-[var(--line-2)] hover:bg-slate-50 text-[var(--fg-2)]'
                    }`}
                  >
                    {iconOpt.value === 'cookie' && <Cookie className="w-4 h-4 text-amber-500" />}
                    {iconOpt.value === 'shield' && <Shield className="w-4 h-4 text-emerald-500" />}
                    {iconOpt.value === 'none' && <EyeOff className="w-4 h-4 text-[var(--dim)]" />}
                    <span className="text-3xs truncate">{iconOpt.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Badge Label */}
          <div className="space-y-2">
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Status Tag / Badge Label
            </label>
            <input
              type="text"
              value={settings.badgeText ?? 'Privacy First'}
              onChange={(e) => onChange({ badgeText: e.target.value })}
              placeholder="Privacy First (leave blank to hide)"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
            />
            <span className="block text-3xs text-[var(--dim)]">
              Displayed right next to headline (e.g. "Privacy First", "GDPR", "Cookie Notice").
            </span>
          </div>
        </div>
      </div>

      {/* 6. Reject Button Visibility & Reopen Badge Geometry */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs space-y-4">
        <div className="flex items-center gap-2">
          <ToggleLeft className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Button Visibility &amp; Floating Reopen Badge Style
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* Show/Hide Reject Button */}
          <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/30 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[var(--ink)] block">
                Show Reject / Essential Button
              </span>
              <span className="text-3xs text-[var(--fg-3)] block mt-0.5">
                When enabled, visitors can 1-click reject optional categories.
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                onChange({
                  showRejectButton: settings.showRejectButton === false ? true : false,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                settings.showRejectButton !== false ? 'bg-[var(--ink)]' : 'bg-slate-300'
              }`}
              role="switch"
              aria-checked={settings.showRejectButton !== false}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[var(--yellow)] shadow ring-0 transition duration-200 ease-in-out ${
                  settings.showRejectButton !== false ? 'translate-x-5' : 'translate-x-0 bg-white'
                }`}
              />
            </button>
          </div>

          {/* Reopen Badge Style */}
          <div className="space-y-1.5">
            <span className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Floating Reopen Trigger Style
            </span>
            <div className="grid grid-cols-2 gap-2">
              {REOPEN_BADGE_STYLE_OPTIONS.map((badgeOpt) => {
                const isSelected = (settings.reopenBadgeStyle || 'pill') === badgeOpt.value
                return (
                  <button
                    key={badgeOpt.value}
                    type="button"
                    onClick={() => onChange({ reopenBadgeStyle: badgeOpt.value })}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[var(--yellow)] bg-amber-50 text-[var(--ink)] ring-1 ring-[var(--yellow)] font-bold'
                        : 'border-[var(--line-2)] hover:bg-slate-50 text-[var(--fg-2)]'
                    }`}
                  >
                    <span className="text-3xs truncate">{badgeOpt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[var(--ink)]" />}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
