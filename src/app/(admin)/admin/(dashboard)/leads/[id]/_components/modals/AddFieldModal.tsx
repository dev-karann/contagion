'use client'

import React from 'react'
import { X, Plus, AlertTriangle, EyeOff, GitBranch, AlertCircle } from 'lucide-react'
import { FormFieldItem, FormFieldType, FormFieldWidth, ConditionOperator } from '../types'
import { SUPPORTED_INPUT_TYPES, WIDTH_OPTIONS, FIELD_PRESETS } from '../constants'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface AddFieldModalProps {
  isOpen: boolean
  onClose: () => void
  insertPosition: number | null
  fields: FormFieldItem[]
  newFieldType: FormFieldType
  setNewFieldType: (val: FormFieldType) => void
  newFieldLabel: string
  setNewFieldLabel: (val: string) => void
  newFieldName: string
  setNewFieldName: (val: string) => void
  newFieldWidth: FormFieldWidth
  setNewFieldWidth: (val: FormFieldWidth) => void
  newFieldRequired: boolean
  setNewFieldRequired: (val: boolean) => void
  newFieldDefaultValue: string
  setNewFieldDefaultValue: (val: string) => void
  newFieldOptions: string
  setNewFieldOptions: (val: string) => void
  newFieldConditionalEnabled: boolean
  setNewFieldConditionalEnabled: (val: boolean) => void
  newFieldDependsOn: string
  setNewFieldDependsOn: (val: string) => void
  newFieldOperator: ConditionOperator
  setNewFieldOperator: (val: ConditionOperator) => void
  newFieldValue: string
  setNewFieldValue: (val: string) => void
  isNewNameDuplicate: boolean
  handleSelectPreset: (preset: (typeof FIELD_PRESETS)[0]) => void
  handleConfirmAddField: () => void
}

export function AddFieldModal({
  isOpen,
  onClose,
  insertPosition,
  fields,
  newFieldType,
  setNewFieldType,
  newFieldLabel,
  setNewFieldLabel,
  newFieldName,
  setNewFieldName,
  newFieldWidth,
  setNewFieldWidth,
  newFieldRequired,
  setNewFieldRequired,
  newFieldDefaultValue,
  setNewFieldDefaultValue,
  newFieldOptions,
  setNewFieldOptions,
  newFieldConditionalEnabled,
  setNewFieldConditionalEnabled,
  newFieldDependsOn,
  setNewFieldDependsOn,
  newFieldOperator,
  setNewFieldOperator,
  newFieldValue,
  setNewFieldValue,
  isNewNameDuplicate,
  handleSelectPreset,
  handleConfirmAddField,
}: AddFieldModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
      <div className="w-full max-w-3xl bg-white rounded-3xl border border-[var(--line-2)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[var(--line-2)] bg-slate-50 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[var(--ink)]">
              {insertPosition !== null
                ? `Insert Field (Position #${insertPosition + 1})`
                : 'Add New Form Field'}
            </h3>
            <p className="text-xs text-[var(--fg-2)] mt-0.5">
              {insertPosition !== null
                ? `This field will be placed at position #${insertPosition + 1} in the form order.`
                : 'Select input component, assign field label, layout width, and validation rules.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200 text-[var(--dim)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          {/* Quick Preset Buttons */}
          <div className="space-y-1.5">
            <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--dim)] block">
              Quick Presets (Click to autofill)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {FIELD_PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => handleSelectPreset(p)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-medium text-[var(--ink)] transition-colors cursor-pointer"
                >
                  + {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Field Input Type Grid with Lucide Icons */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-[var(--ink)] block text-xs">
                Field Input Type
              </label>
              <span className="text-[11px] font-mono text-[var(--dim)]">
                {SUPPORTED_INPUT_TYPES.length} available components
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {SUPPORTED_INPUT_TYPES.map((t) => {
                const Icon = t.icon
                const isSelected = newFieldType === t.value

                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => {
                      setNewFieldType(t.value)
                      if (
                        !newFieldLabel ||
                        SUPPORTED_INPUT_TYPES.some((it) => it.label === newFieldLabel)
                      ) {
                        setNewFieldLabel(t.label)
                        setNewFieldName(t.value)
                      }
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer relative flex flex-col justify-between min-h-[84px] ${
                      isSelected
                        ? 'border-[#132855] bg-blue-50/70 shadow-xs ring-2 ring-[#132855]/30'
                        : 'border-[var(--line-2)] bg-white hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-[#132855] text-[var(--yellow)] shadow-xs'
                            : 'bg-slate-100 text-[var(--ink)]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 ring-4 ring-blue-100 animate-pulse" />
                      )}
                    </div>

                    <div className="pt-2">
                      <span className="font-bold text-xs text-[var(--ink)] block truncate">
                        {t.label}
                      </span>
                      <span className="text-[10px] text-[var(--dim)] line-clamp-1">
                        {t.description}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Label & Key */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label className="font-semibold text-[var(--ink)] block text-xs">
                Field Label
              </label>
              <input
                type="text"
                value={newFieldLabel}
                onChange={(e) => {
                  setNewFieldLabel(e.target.value)
                  if (!newFieldName) {
                    setNewFieldName(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9_]/g, '_')
                        .replace(/^_+|_+$/g, '')
                    )
                  }
                }}
                className="w-full h-9 px-3 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                placeholder="e.g. Work Email Address"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[var(--ink)] block text-xs">
                  Identifier Key
                </label>
                {isNewNameDuplicate && (
                  <span className="text-[10px] font-mono font-bold text-[#c2410c] flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-[#c2410c]" />
                    Key in use
                  </span>
                )}
              </div>
              <div
                className={`flex items-center h-9 px-3 rounded-xl border bg-white ${
                  isNewNameDuplicate
                    ? 'border-[#c2410c] ring-1 ring-[#c2410c]/30'
                    : 'border-[var(--line-2)] focus-within:border-[var(--yellow)]'
                }`}
              >
                <span className="text-[10px] font-mono font-bold text-[var(--dim)] mr-1.5 select-none">
                  key:
                </span>
                <input
                  type="text"
                  value={newFieldName}
                  onChange={(e) => setNewFieldName(e.target.value)}
                  className="w-full bg-transparent text-xs font-mono text-[var(--ink)] outline-none"
                  placeholder="e.g. work_email"
                />
              </div>
              {isNewNameDuplicate && (
                <p className="text-[10.5px] text-[#9a3412] leading-tight pt-0.5">
                  Key &quot;{newFieldName}&quot; already exists in this form. A unique suffix will be assigned automatically if kept as-is.
                </p>
              )}
            </div>
          </div>

          {/* Width Selector (Hidden for Hidden Form Fields) */}
          {newFieldType !== 'hidden' && (
            <div className="space-y-1.5">
              <label className="font-semibold text-[var(--ink)] block text-xs">
                Layout Width on Row
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {WIDTH_OPTIONS.map((w) => (
                  <button
                    key={w.value}
                    type="button"
                    onClick={() => setNewFieldWidth(w.value)}
                    className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                      newFieldWidth === w.value
                        ? 'border-[var(--ink)] bg-blue-50/50 font-bold text-[var(--ink)] ring-2 ring-[var(--ink)]/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-[var(--fg-2)]'
                    }`}
                  >
                    <span className="block text-xs font-mono font-bold">{w.badge}</span>
                    <span className="text-[10px] text-[var(--dim)] block truncate mt-0.5">
                      {w.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Required Toggle (Hidden for Hidden Form Fields) */}
          {newFieldType !== 'hidden' && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="font-bold text-xs text-[var(--ink)] block">
                  Required Validation
                </span>
                <span className="text-[11px] text-[var(--dim)]">
                  Visitors cannot submit the form without filling this field
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={newFieldRequired}
                  onChange={(e) => setNewFieldRequired(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--ink)]"></div>
              </label>
            </div>
          )}

          {/* Hidden Form Field Configuration Card */}
          {newFieldType === 'hidden' && (
            <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700">
                  <EyeOff className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-xs text-purple-950 block">
                    Silent Tracking / Metadata Field
                  </span>
                  <span className="text-[11px] text-purple-800">
                    Hidden fields do not render on the public website.
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-purple-950 block text-xs">
                  Default / Fallback Silent Value
                </label>
                <input
                  type="text"
                  value={newFieldDefaultValue}
                  onChange={(e) => setNewFieldDefaultValue(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-purple-300 bg-white text-xs font-mono text-purple-950 focus:border-[var(--yellow)] outline-none"
                  placeholder="e.g. website, google_ads, or spring_2026"
                />
                <p className="text-[11px] text-purple-700 leading-tight">
                  Automatically passed in form submission payloads and outbound webhooks. If a visitor arrives via a URL containing <code>?{newFieldName || 'utm_source'}=...</code>, the URL parameter will dynamically override this value.
                </p>
              </div>
            </div>
          )}

          {/* Options list for Combobox, Select, or Radio */}
          {(newFieldType === 'combobox' ||
            newFieldType === 'select' ||
            newFieldType === 'radio') && (
            <div className="space-y-1.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between">
                <label className="font-bold text-xs text-[var(--ink)] block">
                  {newFieldType === 'radio'
                    ? 'Radio Button Choices / Options'
                    : newFieldType === 'combobox'
                      ? 'Searchable Combobox Choices'
                      : 'Dropdown Select Choices'}
                </label>
                <span className="text-[10.5px] font-mono text-[var(--dim)]">
                  Type comma (,) to add next option
                </span>
              </div>
              <input
                type="text"
                value={newFieldOptions}
                onChange={(e) => setNewFieldOptions(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                placeholder={
                  newFieldType === 'radio'
                    ? 'e.g. Male, Female, Prefer not to say'
                    : 'e.g. Cohort 1 AI Product, Hiring Partner, Studio Tour, Other'
                }
              />
              {newFieldOptions.trim() && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {newFieldOptions
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((opt, oIdx) => (
                      <span
                        key={oIdx}
                        className="text-[10.5px] px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[var(--ink)] font-medium"
                      >
                        {opt}
                      </span>
                    ))}
                </div>
              )}
              <p className="text-[10.5px] text-[var(--dim)] leading-tight">
                Type choices separated by commas. In Searchable Combobox, visitors can filter these choices by typing.
              </p>
            </div>
          )}

          {/* Conditional Logic: Show IF... (Restricted to choice parent fields) */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-xs text-[var(--ink)] flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-blue-600" />
                  <span>Conditional Display Rule</span>
                </span>
                <span className="text-[11px] text-[var(--dim)]">
                  Show this field only when a fixed-choice field matches a condition
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={newFieldConditionalEnabled}
                  onChange={(e) => {
                    setNewFieldConditionalEnabled(e.target.checked)
                    if (e.target.checked) {
                      const availableChoices = fields.filter((f) =>
                        ['select', 'combobox', 'radio', 'checkbox', 'number', 'hidden', 'text', 'email'].includes(f.type)
                      )
                      if (
                        availableChoices.length > 0 &&
                        (!newFieldDependsOn ||
                          !availableChoices.some((f) => f.name === newFieldDependsOn))
                      ) {
                        const firstChoice = availableChoices[0]
                        setNewFieldDependsOn(firstChoice.name)
                        setNewFieldOperator(
                          firstChoice.type === 'checkbox'
                            ? 'is_checked'
                            : firstChoice.type === 'number'
                              ? 'greater_than'
                              : 'equals'
                        )
                        setNewFieldValue(
                          firstChoice.type === 'checkbox'
                            ? 'true'
                            : firstChoice.type === 'number'
                              ? '0'
                              : firstChoice.options?.[0] || ''
                        )
                      }
                    }
                  }}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {newFieldConditionalEnabled && (() => {
              const modalChoiceFields = fields.filter((f) =>
                ['select', 'combobox', 'radio', 'checkbox', 'number', 'hidden', 'text', 'email'].includes(f.type)
              )

              if (modalChoiceFields.length === 0) {
                return (
                  <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2 pt-2 border-t border-slate-200/80">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">No candidate parent fields in form yet</span>
                      <span className="text-[11px] text-amber-800">
                        Add a choice field (Dropdown, Combobox, Radio, Checkbox) or a Number/Text/Hidden field to control visibility.
                      </span>
                    </div>
                  </div>
                )
              }

              const modalSelectedParent =
                fields.find((f) => f.name === newFieldDependsOn) || modalChoiceFields[0]
              const isModalParentCheckbox = modalSelectedParent?.type === 'checkbox'
              const isModalParentNumber = modalSelectedParent?.type === 'number'
              const isModalParentChoice = ['select', 'combobox', 'radio'].includes(modalSelectedParent?.type)

              return (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-200/80 animate-in fade-in duration-150">
                  <div className="space-y-1">
                    <span className="text-[10.5px] font-mono text-[var(--dim)] block">
                      Parent Trigger Field:
                    </span>
                    <CustomSelect
                      value={newFieldDependsOn || modalChoiceFields[0]?.name}
                      onChange={(val) => {
                        const sel = fields.find((f) => f.name === val)
                        setNewFieldDependsOn(val)
                        if (sel?.type === 'checkbox') {
                          setNewFieldOperator('is_checked')
                          setNewFieldValue('true')
                        } else if (sel?.type === 'number') {
                          setNewFieldOperator('greater_than')
                          setNewFieldValue('0')
                        } else {
                          setNewFieldOperator('equals')
                          setNewFieldValue(sel?.options?.[0] || '')
                        }
                      }}
                      options={modalChoiceFields.map((f) => ({
                        value: f.name,
                        label: `${f.label} (${f.type})`,
                      }))}
                      sizeVariant="sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10.5px] font-mono text-[var(--dim)] block">
                      Condition:
                    </span>
                    {isModalParentCheckbox ? (
                      <CustomSelect
                        value={newFieldOperator === 'is_unchecked' ? 'is_unchecked' : 'is_checked'}
                        onChange={(val) => {
                          const op = val as ConditionOperator
                          setNewFieldOperator(op)
                          setNewFieldValue(op === 'is_checked' ? 'true' : 'false')
                        }}
                        options={[
                          { value: 'is_checked', label: 'is checked (true / agreed)' },
                          { value: 'is_unchecked', label: 'is unchecked (false)' },
                        ]}
                        sizeVariant="sm"
                      />
                    ) : isModalParentNumber ? (
                      <CustomSelect
                        value={newFieldOperator}
                        onChange={(val) => {
                          const op = val as ConditionOperator
                          setNewFieldOperator(op)
                          if (op === 'is_not_empty') setNewFieldValue('')
                        }}
                        options={[
                          { value: 'greater_than', label: 'is greater than (>)' },
                          { value: 'less_than', label: 'is less than (<)' },
                          { value: 'greater_than_or_equal', label: 'is greater or equal (≥)' },
                          { value: 'less_than_or_equal', label: 'is less or equal (≤)' },
                          { value: 'equals', label: 'is equal to (=)' },
                          { value: 'not_equals', label: 'is not equal to (!=)' },
                          { value: 'is_not_empty', label: 'is entered (not empty)' },
                        ]}
                        sizeVariant="sm"
                      />
                    ) : isModalParentChoice ? (
                      <CustomSelect
                        value={newFieldOperator}
                        onChange={(val) => {
                          const op = val as ConditionOperator
                          setNewFieldOperator(op)
                          if (op === 'is_not_empty') setNewFieldValue('')
                        }}
                        options={[
                          { value: 'equals', label: 'is equal to' },
                          { value: 'not_equals', label: 'is not equal to' },
                          { value: 'is_not_empty', label: 'is selected (any choice)' },
                        ]}
                        sizeVariant="sm"
                      />
                    ) : (
                      <CustomSelect
                        value={newFieldOperator}
                        onChange={(val) => {
                          const op = val as ConditionOperator
                          setNewFieldOperator(op)
                          if (op === 'is_not_empty') setNewFieldValue('')
                        }}
                        options={[
                          { value: 'is_not_empty', label: 'is filled / entered' },
                          { value: 'equals', label: 'is equal to' },
                          { value: 'not_equals', label: 'is not equal to' },
                          { value: 'contains', label: 'contains text' },
                        ]}
                        sizeVariant="sm"
                      />
                    )}
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10.5px] font-mono text-[var(--dim)] block">
                      Matching Value:
                    </span>
                    {isModalParentCheckbox ? (
                      <div className="h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-100 flex items-center text-xs font-mono font-bold text-[var(--ink)]">
                        {newFieldOperator === 'is_checked'
                          ? 'State: Checked (true)'
                          : 'State: Unchecked (false)'}
                      </div>
                    ) : newFieldOperator === 'is_not_empty' ? (
                      <div className="h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-100 flex items-center text-xs text-[var(--dim)] italic">
                        Any value entered
                      </div>
                    ) : isModalParentNumber ? (
                      <input
                        type="number"
                        value={newFieldValue}
                        onChange={(e) => setNewFieldValue(e.target.value)}
                        className="w-full h-8 px-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                        placeholder="e.g. 5"
                      />
                    ) : isModalParentChoice && modalSelectedParent?.options && modalSelectedParent.options.length > 0 ? (
                      <div className="space-y-1">
                        <CustomSelect
                          value={
                            modalSelectedParent.options.includes(newFieldValue)
                              ? newFieldValue
                              : newFieldValue
                                ? '__custom__'
                                : ''
                          }
                          onChange={(val) => {
                            if (val !== '__custom__') {
                              setNewFieldValue(val)
                            }
                          }}
                          options={[
                            { value: '', label: '-- Select option --' },
                            ...modalSelectedParent.options.map((opt) => ({ value: opt, label: opt })),
                            { value: '__custom__', label: 'Custom Value / Text' },
                          ]}
                          sizeVariant="sm"
                        />
                        {(!modalSelectedParent.options.includes(newFieldValue) ||
                          newFieldValue === '') && (
                          <input
                            type="text"
                            value={newFieldValue}
                            onChange={(e) => setNewFieldValue(e.target.value)}
                            className="w-full h-8 px-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none mt-1"
                            placeholder="Enter custom trigger value"
                          />
                        )}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={newFieldValue}
                        onChange={(e) => setNewFieldValue(e.target.value)}
                        className="w-full h-8 px-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                        placeholder="e.g. Employer &amp; Hiring Partnership"
                      />
                    )}
                  </div>
                </div>
              )
            })()}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[var(--line-2)] bg-slate-50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-medium text-[var(--fg-2)] hover:bg-white cursor-pointer transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleConfirmAddField}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[var(--ink)] hover:bg-blue-950 text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[var(--yellow)]" />
            <span>
              {insertPosition !== null
                ? `Insert Field at #${insertPosition + 1}`
                : 'Add Field to Form'}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
