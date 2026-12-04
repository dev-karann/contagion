'use client'

import React, { useState, useId } from 'react'

export interface AccordionItemData {
  id?: string | number
  title: React.ReactNode
  content: React.ReactNode
  defaultOpen?: boolean
  disabled?: boolean
}

export interface AccordionProps {
  /**
   * Data items for quick list rendering
   */
  items?: AccordionItemData[]
  /**
   * Whether multiple items can be expanded simultaneously (default: false)
   */
  allowMultiple?: boolean
  /**
   * Index of the item open by default (or array of indices if allowMultiple is true)
   */
  defaultOpenIndex?: number | number[] | null
  /**
   * Controlled open indices (for synchronized or cross-category accordions)
   */
  openIndices?: number[]
  /**
   * Callback fired when an item header is clicked
   */
  onToggleIndex?: (index: number) => void
  /**
   * Visual variant:
   * - 'faq' (default): Minimal border-divider list matching Studio Incubator's FAQ
   * - 'bordered': Full card bordered accordion
   */
  variant?: 'faq' | 'bordered'
  /**
   * Optional custom toggle icon renderer
   */
  renderIcon?: (isOpen: boolean) => React.ReactNode
  /**
   * Custom className for outer container
   */
  className?: string
  /**
   * Custom className for item container
   */
  itemClassName?: string
  /**
   * Custom className for button header
   */
  headerClassName?: string
  /**
   * Custom className for content panel
   */
  contentClassName?: string
  /**
   * Callback fired when an item changes open state
   */
  onChange?: (openIndices: number[]) => void
  /**
   * Children for compound usage
   */
  children?: React.ReactNode
}

export const Accordion: React.FC<AccordionProps> = ({
  items,
  allowMultiple = false,
  defaultOpenIndex = 0,
  openIndices: controlledOpenIndices,
  onToggleIndex,
  variant = 'faq',
  renderIcon,
  className = '',
  itemClassName = '',
  headerClassName = '',
  contentClassName = '',
  onChange,
  children,
}) => {
  const baseId = useId()

  const [internalOpenIndices, setInternalOpenIndices] = useState<number[]>(() => {
    if (defaultOpenIndex === null || defaultOpenIndex === undefined) return []
    if (Array.isArray(defaultOpenIndex)) return defaultOpenIndex
    return [defaultOpenIndex]
  })

  const isControlled = controlledOpenIndices !== undefined
  const currentOpenIndices = isControlled ? controlledOpenIndices : internalOpenIndices

  const handleToggle = (index: number) => {
    onToggleIndex?.(index)
    let next: number[]
    if (allowMultiple) {
      next = currentOpenIndices.includes(index)
        ? currentOpenIndices.filter((i) => i !== index)
        : [...currentOpenIndices, index]
    } else {
      next = currentOpenIndices.includes(index) ? [] : [index]
    }
    if (!isControlled) {
      setInternalOpenIndices(next)
    }
    onChange?.(next)
  }

  // If using items array
  if (items && items.length > 0) {
    const isFaq = variant === 'faq'

    return (
      <div
        className={`w-full ${isFaq ? 'border-t border-[var(--line-2)]' : 'flex flex-col gap-3'} ${className}`.trim()}
      >
        {items.map((item, index) => {
          const isOpen = currentOpenIndices.includes(index)
          const itemId = item.id ? String(item.id) : `faq-item-${index}`
          const headerId = item.id ? `${item.id}-header` : `faq-header-${index}`
          const panelId = item.id ? `${item.id}-panel` : `faq-panel-${index}`

          return (
            <div
              key={itemId}
              data-accordion-item="true"
              className={`${
                isFaq
                  ? 'border-b border-[var(--line-2)]'
                  : 'rounded-[20px] border border-[var(--line-2)] bg-white overflow-hidden'
              } ${itemClassName}`.trim()}
            >
              <button
                id={headerId}
                type="button"
                disabled={item.disabled}
                onClick={() => handleToggle(index)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className={`flex w-full items-center justify-between gap-5 text-left transition-colors ${
                  isFaq
                    ? 'py-6 text-[clamp(18px,1.7vw,22px)] font-medium tracking-[-0.03em] text-ink hover:text-black'
                    : 'p-6 text-[18px] font-medium text-ink'
                } ${item.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${headerClassName}`.trim()}
              >
                <span>{item.title}</span>
                <span className="flex items-center justify-center shrink-0 text-fg-3 leading-none select-none">
                  {renderIcon ? (
                    renderIcon(isOpen)
                  ) : (
                    <span
                      className={`text-[24px] font-light transition-transform duration-200 ${
                        isOpen ? 'rotate-0' : 'rotate-0'
                      }`}
                      aria-hidden="true"
                    >
                      {isOpen ? '–' : '+'}
                    </span>
                  )}
                </span>
              </button>

              <div
                id={panelId}
                role="region"
                aria-labelledby={headerId}
                hidden={!isOpen}
                className={`${!isOpen ? 'hidden ' : ''}${
                  isFaq
                    ? 'max-w-[66ch] pb-6 text-[15px] leading-relaxed text-fg-2'
                    : 'px-6 pb-6 text-[15px] leading-relaxed text-fg-2'
                } ${contentClassName}`.trim()}
              >
                {typeof item.content === 'string' ? <p>{item.content}</p> : item.content}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  // Compound usage fallback
  return <div className={`w-full ${className}`.trim()}>{children}</div>
}

export default Accordion
