import { describe, expect, it } from 'vite-plus/test'

import { renderApp, screen, within } from '@/test/renderApp'

describe('PortfolioPage', () => {
  it('shows the headline, key numbers and the simulated-live label', async () => {
    renderApp('/')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /where does berkshire put its \$304 billion/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/in 27 us companies, 9 sectors/i),
    ).toBeInTheDocument()
    expect(screen.getByText('$72/$100')).toBeInTheDocument()
    expect(screen.getByText('Live (simulated)')).toBeInTheDocument()
  })

  it('lists the nine GICS sectors, largest first', async () => {
    renderApp('/')

    const list = await screen.findByRole('list', { name: /9 gics sectors/i })
    const rows = within(list).getAllByRole('button')

    expect(rows).toHaveLength(9)
    expect(rows[0]).toHaveAccessibleName(/^financials/i)
  })

  it('user zooms into a sector from the list and the URL follows', async () => {
    const { user, router } = renderApp('/')
    const list = await screen.findByRole('list', { name: /9 gics sectors/i })

    await user.click(
      within(list).getByRole('button', { name: /information technology/i }),
    )

    expect(
      await screen.findByRole('list', {
        name: 'Information Technology: 3 companies',
      }),
    ).toBeInTheDocument()
    expect(router.state.location.search).toEqual({
      sector: 'information-technology',
    })
  })

  it('opens a shared link with a company already selected', async () => {
    renderApp('/?sector=information-technology&company=AAPL')

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Apple' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/\$25 of every \$100 in the portfolio/i),
    ).toBeInTheDocument()
  })
})
