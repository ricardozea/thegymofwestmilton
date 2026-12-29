import prices from '../data/prices.json'

const { plans, rates } = prices
type RateKey = keyof typeof rates

const money = (n: number) => `$${n.toLocaleString('en-US')}`

function Card({
  id,
  plan,
  featured,
  featuredFirstOnMobile,
  children,
}: {
  id?: string
  plan: (typeof plans)[keyof typeof plans]
  featured?: boolean
  featuredFirstOnMobile?: boolean
  children: React.ReactNode
}) {
  return (
    <li className={`h-full${featured && featuredFirstOnMobile ? ' order-first lg:order-none' : ''}`}>
      <article className={`tgwm-card tgwm-plan h-full p-6 sm:p-8${featured ? ' tgwm-plan--featured' : ''}`}>
        {featured && <span className="tgwm-plate tgwm-plan__flag">Best Value</span>}
        <h3 id={id} className="tgwm-plan__name">{plan.name}</h3>
        <p className="mt-2 text-[var(--text-secondary)]">{plan.description}</p>
        <div className="mt-6 flex flex-1 flex-col">{children}</div>
        <ul className="tgwm-plan__notes mt-6 pt-4">
          {plan.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </article>
    </li>
  )
}

function Save({ n }: { n: number }) {
  if (!n) return null
  return <span className="tgwm-chip mt-3 self-start">Save {money(n)}/yr</span>
}

function Extra({ k, f }: { k: RateKey; f: 'monthly' | 'yearly' | 'plan' }) {
  const extras = (rates[k] as { extras?: Record<string, string> }).extras
  if (!extras) return null
  return <span className="mt-1 block text-sm font-semibold text-[var(--text-secondary)]">({extras[f]})</span>
}

export default function MembershipPlans({
  rateKey = 'adult',
  single = false,
  featuredFirstOnMobile = false,
  idPrefix = 'plan',
}: {
  rateKey?: RateKey
  single?: boolean
  featuredFirstOnMobile?: boolean
  idPrefix?: string
}) {
  const keys = single ? [rateKey] : (prices.rateOrder as RateKey[])
  return (
    <ul className="grid gap-8 lg:grid-cols-3 lg:gap-7">
      <Card id={`${idPrefix}-month-to-month`} plan={plans.monthToMonth}>
        {keys.map((k) => (
          <div key={k} className={single ? '' : 'tgwm-price-row'}>
            <span className="tgwm-price">
              {money(rates[k].monthly)}
              <small>/mo</small>
            </span>
            {!single && <span className="tgwm-price-row__who">{rates[k].label}</span>}
            <Extra k={k} f="monthly" />
          </div>
        ))}
      </Card>
      <Card id={`${idPrefix}-pay-in-full`} plan={plans.payInFull} featured featuredFirstOnMobile={featuredFirstOnMobile}>
        {keys.map((k) => (
          <div key={k} className={`flex flex-col${single ? '' : ' tgwm-price-row'}`}>
            <span className="tgwm-price">
              {money(rates[k].yearly)}
              <small>/yr</small>
            </span>
            {!single && <span className="tgwm-price-row__who">{rates[k].label}</span>}
            <Extra k={k} f="yearly" />
            <Save n={rates[k].yearlySave} />
          </div>
        ))}
      </Card>
      <Card id={`${idPrefix}-year-plan`} plan={plans.yearPlan}>
        {keys.map((k) => (
          <div key={k} className={`flex flex-col${single ? '' : ' tgwm-price-row'}`}>
            <span className="tgwm-price">
              {money(rates[k].plan.monthly)}
              <small>/mo</small>
            </span>
            <span className="tgwm-price-row__who">
              {money(rates[k].plan.total)}/yr{!single && ` - ${rates[k].label}`}
            </span>
            <Extra k={k} f="plan" />
            <Save n={rates[k].plan.save} />
          </div>
        ))}
      </Card>
    </ul>
  )
}
