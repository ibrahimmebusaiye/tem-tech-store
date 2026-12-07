
import ProductsClient from './ProductsClient'

const allowedSections = {
  products: ['Products', 'Manage the TEM-TECH product catalogue, product information and pricing.'],
  inventory: ['Inventory', 'Monitor stock levels, inventory batches and stock movements.'],
  orders: ['Orders', 'Review customer orders, payment states and fulfilment progress.'],
  customers: ['Customers', 'Review customer accounts, profiles and purchase history.'],
  engineers: ['Engineers', 'Review engineer applications and verification decisions.'],
  staff: ['Staff', 'Manage staff accounts, roles and access permissions.'],
  delivery: ['Delivery', 'Manage delivery records, quotes and approvals.'],
  enquiries: ['Enquiries', 'Review customer enquiries and support conversations.'],
  reports: ['Reports', 'Generate operational and financial reports.'],
  analytics: ['Analytics', 'Understand visitor journeys, page views, product interest and conversions.'],
  settings: ['Settings', 'Configure administration and platform settings.'],
}

export default async function AdminSectionPage({ params }) {
  const { section } = await params
  const details = allowedSections[section]

  if (!details) {
    return (
      <div className="rounded-xl border border-neutral-200 bg-white p-8">
        <h1 className="text-xl font-extrabold">Page not found</h1>
        <p className="mt-2 text-sm text-neutral-500">
          This administration page does not exist.
        </p>
      </div>
    )
  }

  if (section === 'products') {
    return <ProductsClient />
  }

  return (
    <div className="max-w-3xl rounded-xl border border-neutral-200 bg-white p-7 shadow-[0_2px_10px_rgba(0,0,0,0.025)] sm:p-9">
      <div className="mb-4 inline-flex rounded-lg bg-red-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-red-700">
        Development phase
      </div>
      <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
        {details[0]}
      </h1>
      <p className="mt-3 text-sm leading-6 text-neutral-500">{details[1]}</p>
      <div className="mt-7 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-5">
        <p className="text-sm font-bold text-neutral-800">
          This module has not been connected yet.
        </p>
        <p className="mt-1 text-xs leading-5 text-neutral-500">
          This module will be connected to its existing backend endpoints in its development stage.
        </p>
      </div>
    </div>
  )
}
