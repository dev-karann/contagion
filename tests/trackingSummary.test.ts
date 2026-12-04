import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildTrackingEntries,
  buildTrackingSummaryHtml,
  buildTrackingSummaryText,
  templateUsesTrackingTableToken,
  injectHtmlSectionBeforeBodyClose,
  extractTouchSummaryItems,
  isTrackingDataKey,
} from '../src/lib/analytics/trackingSummaryHtml'
import { GLOBAL_VARIABLE_DEFAULTS } from '../src/lib/globalVariables'
import { getVariablesForTrigger, validateEmailVariables } from '../src/lib/emailVariables'

test('returns empty string with zero fallback when no tracking info is available', () => {
  assert.equal(GLOBAL_VARIABLE_DEFAULTS.tracking_table_html, '')
  assert.equal(GLOBAL_VARIABLE_DEFAULTS.trackingTableHtml, '')

  assert.equal(buildTrackingSummaryHtml({}), '')
  assert.equal(buildTrackingSummaryText({}), '')
  assert.equal(
    buildTrackingSummaryHtml({
      name: 'Riya',
      email: 'riya@example.com',
      utm_source: null,
      utm_medium: '',
      gclid: '$undefined',
      first_touch_attribution: {},
      last_touch_attribution: null,
    }),
    ''
  )
})

test('renders only available tracking parameters and omits empty fields', () => {
  const payload = {
    utm_source: 'google',
    utm_medium: 'cpc',
    utm_term: 'ai product design',
    keyword: 'ai product design',
    gclid: 'GCLID-XYZ-99',
    utm_campaign: '',
    fbclid: null,
    first_touch_attribution: {
      utm_source: 'google',
      utm_medium: 'cpc',
      landing_page: '/ai-programme',
    },
    last_touch_attribution: {
      utm_source: 'google',
      utm_medium: 'cpc',
      landing_page: '/book-a-session',
    },
  }

  const entries = buildTrackingEntries(payload)
  const labels = entries.map((e) => e.label)

  assert.ok(labels.includes('UTM Source'))
  assert.ok(labels.includes('Keyword / Term'))
  assert.ok(labels.includes('Google Click ID (GCLID)'))
  assert.ok(labels.includes('First Landing Page'))
  assert.ok(labels.includes('Conversion Page'))
  assert.ok(!labels.includes('UTM Campaign'))
  assert.ok(!labels.includes('Meta Click ID (FBCLID)'))

  const html = buildTrackingSummaryHtml(payload)
  assert.match(html, /Marketing &amp; Attribution Telemetry/)
  assert.match(html, /GCLID-XYZ-99/)
  assert.match(html, /\/ai-programme/)
  assert.match(html, /\/book-a-session/)

  const text = buildTrackingSummaryText(payload)
  assert.match(text, /Google Click ID \(GCLID\): GCLID-XYZ-99/)
})

test('escapes HTML characters in tracking values to prevent markup injection', () => {
  const html = buildTrackingSummaryHtml({
    utm_campaign: '<script>alert("xss")</script>',
  })
  assert.ok(!html.includes('<script>'))
  assert.match(html, /&lt;script&gt;alert\(&quot;xss&quot;\)&lt;\/script&gt;/)
})

test('detects tracking token and injects before closing body cleanly', () => {
  assert.equal(templateUsesTrackingTableToken('<p>{{tracking_table_html}}</p>'), true)
  assert.equal(templateUsesTrackingTableToken('<p>{{ trackingTableHtml }}</p>'), true)
  assert.equal(templateUsesTrackingTableToken('<p>{{utm_source}}</p>'), false)

  const doc = '<!doctype html><html><body><div>Lead</div></body></html>'
  const tableHtml = buildTrackingSummaryHtml({ utm_source: 'meta', fbclid: 'FB-1' })
  const injected = injectHtmlSectionBeforeBodyClose(doc, tableHtml)

  const tableIndex = injected.indexOf('Marketing &amp; Attribution Telemetry')
  const bodyCloseIndex = injected.indexOf('</body>')
  assert.ok(tableIndex > -1 && tableIndex < bodyCloseIndex)

  assert.equal(injectHtmlSectionBeforeBodyClose(doc, ''), doc)
})

test('scopes tracking_table_html variable validation and catalog to website form triggers only', () => {
  const formVars = getVariablesForTrigger('form_inquiry').map((v) => v.key)
  const journeyVars = getVariablesForTrigger('welcome').map((v) => v.key)

  assert.ok(formVars.includes('tracking_table_html'))
  assert.ok(!journeyVars.includes('tracking_table_html'))

  const formValid = validateEmailVariables(
    { subject: 'Lead', htmlContent: '<div>{{tracking_table_html}}</div>' },
    'form_inquiry'
  )
  assert.equal(formValid.isValid, true)

  const journeyInvalid = validateEmailVariables(
    { subject: 'Welcome', htmlContent: '<div>{{tracking_table_html}}</div>' },
    'welcome'
  )
  assert.equal(journeyInvalid.isValid, false)
  assert.equal(journeyInvalid.nonApplicableTags[0]?.tag, '{{tracking_table_html}}')
})

test('extractTouchSummaryItems parses touch objects and stringified JSON cleanly without nulls', () => {
  assert.equal(isTrackingDataKey('utm_source'), true)
  assert.equal(isTrackingDataKey('first_touch_attribution'), true)
  assert.equal(isTrackingDataKey('background'), false)

  const items = extractTouchSummaryItems(
    JSON.stringify({
      gclid: null,
      fbclid: null,
      utm_source: 'google',
      utm_medium: 'cpc',
      utm_campaign: 'search_uiux_pune',
      utm_content: 'fees_adgroup',
      keyword: 'uiux course pune',
      landing_page: '/',
      timestamp: '2026-11-30T04:24:51.978Z',
    })
  )

  const map = Object.fromEntries(items.map((i) => [i.label, i.value]))
  assert.equal(map['Source / Medium'], 'google / cpc')
  assert.equal(map['Campaign'], 'search_uiux_pune')
  assert.equal(map['Content'], 'fees_adgroup')
  assert.equal(map['Keyword'], 'uiux course pune')
  assert.equal(map['Landing Page'], '/')
  assert.equal(map['Click ID'], undefined)
  assert.match(map['Captured'] || '', /IST$/)
})
