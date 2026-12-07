
import React from 'react'
import Link from 'next/link'


const brands = [
  { name: 'Apple', logo: '/image/Apple_Logo.png' },
  { name: 'Samsung', logo: '/image/Samsung-logo.png' },
  { name: 'Tecno', logo: '/image/Tecno-logo.png' },
  { name: 'Nokia', logo: '/image/Nokia-logo.png' },
  { name: 'itel', logo: '/image/Itel-logo.png' },
  { name: 'Redmi', logo: '/image/Redmi-logo.png' },
  { name: 'Infinix', logo: '/image/infinix-logo.png' },
  { name: 'Google Pixel', logo: '/image/googlo-pixel-logo.png' },
  { name: 'OPPO', logo: '/image/Oppo_logo.png' },
  { name: 'vivo', logo: '/image/Vivo_logo.png' },
]


const categories = [
  {
    name: 'Phones',
    description: 'Explore smartphones for your everyday needs.',
    image: '/image/phones.png',
    href: '/shop?category=Phones',
  },
  {
    name: 'Phone Spare Parts',
    description: 'Explore replacement parts for supported phone models.',
    image: '/image/spare part.png',
    href: '/shop?category=Phone%20Spare%20Parts',
  },
  {
    name: 'Accessories & Gadgets',
    description: 'Discover chargers, cables, earphones and useful gadgets.',
    image: '/image/Premium Phone Accessories Gadget Collage.png',
    href: '/shop?category=Accessories%20%26%20Gadgets',
  },
  {
    name: 'Phone Repair Tools',
    description: 'Tools and equipment for phone diagnosis and repairs.',
    image: '/image/repair-tools.png',
    href: '/shop?category=Phone%20Repair%20Tools',
  },
]


const featuredProducts = [
  {
    name: 'iPhone 11 LCD',
    price: '₦50,000',
    image: '/image/iphone 11.jpg',
    href: '/product/iphone-11-lcd',
  },
  {
    name: '20W Fast Charger',
    price: '₦25,000',
    image: '/image/fast charger.jpg',
    href: '/product/20w-fast-charger',
  },
  {
    name: 'iPhone 17 Pro LCD',
    price: '₦28,000',
    image: '/image/iphone 17pro LCD.png',
    href: '/product/iphone-17-pro-lcd',
  },
  {
    name: 'KOOCU Microscope',
    price: '₦11,200',
    image: '/image/kkk.jpg',
    href: '/product/koocu-microscope',
  },
]

const reasons = [
  {
    number: '01',
    title: 'A Range of Tech Products',
    description:
      'Explore phones, accessories, gadgets, repair tools and phone spare parts in one place.',
  },
  {
    number: '02',
    title: 'Support for Phone Repairs',
    description:
      'Submit a repair request and let our team discuss the appropriate next steps with you.',
  },
  {
    number: '03',
    title: 'Tools for Technicians',
    description:
      'Find repair tools and equipment to support your phone repair work.',
  },
  {
    number: '04',
    title: 'Direct Customer Support',
    description:
      'Contact TEM-TECH with questions about products, orders or repair services.',
  },
]

const SectionHeading = ({ eyebrow, title, description }) => {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-red-600">
        {eyebrow}
      </p>

      <h2 className="text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
        {title}
      </h2>

      {description && (
        <p className="mt-4 leading-7 text-neutral-600">
          {description}
        </p>
      )}
    </div>
  )
}

const Home = () => {
  return (
    <>
    
    <main className="overflow-hidden bg-white text-neutral-900">
      {/* Hero Section */}
      <section className="relative isolate bg-neutral-950">
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-red-950/100 via-black/10 to-red-950/100" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-18 sm:px-8 sm:py-28 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="mb-5 inline-flex rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-red-500">
              TEM-TECH Communication
            </p>

            <h1 className="max-w-2xl text-4xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">
              Your Trusted Destination for{' '}
              <span className="text-red-500">Phones, Gadgets</span> & Repair
              Solutions.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-neutral-300 sm:text-lg">
              Find phones, quality phone spare parts, professional repair
              tools, and useful gadgets and accessories. Need help with a
              faulty phone? You can also submit a repair request.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-7 py-4 font-bold text-white transition hover:bg-red-700"
              >
                Explore Our Store
                <span className="ml-3" aria-hidden="true">→</span>
              </Link>

              <Link
                href="/service-request"
                className="inline-flex items-center justify-center rounded-lg border border-white/30 px-7 py-4 font-bold text-white transition hover:border-red-500 hover:bg-white/10"
              >
                Request a Repair
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-neutral-300">
              <span>Phones & Gadgets</span>
              <span className="text-red-500">•</span>
              <span>Repair Tools</span>
              <span className="text-red-500">•</span>
              <span>Phone Spare Parts</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-4 rounded-3xl bg-red-600/80 blur-3xl" />

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 p-3 shadow-2xl">
              <img
                src="/image/TEM-TECH Mobile Hub Exterior.png"
                alt="Smartphone and technology accessories"
                className="h-[330px] w-full rounded-xl object-cover sm:h-[600px]"
              />

              <div className="absolute bottom-6 left-6 right-6 rounded-xl border border-white/10 bg-black/75 p-5 backdrop-blur-md">
                <p className="text-sm font-medium text-neutral-300">
                  Everything for your tech needs
                </p>
                <p className="mt-1 text-xl font-bold text-white">
                  Discover the TEM-TECH Store
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Brands */}
      <section
        aria-label="Supported phone brands"
        className="border-b border-red-500 bg-white py-7"
      >
        <p className="mb-5 text-center text-xs font-bold uppercase tracking-[0.2em] text-red-500">
          Explore products from supported brands
        </p>

        <div className="brand-marquee">
          <div className="brand-track">
            {[...brands, ...brands].map((brand, index) => (
              <span key={`${brand.name}-${index}`} className="brand-name">
                <img
                  src={brand.logo}
                  alt={`${brand.name} logo`}
                  className="brand-logo"
                />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <SectionHeading
          eyebrow="Explore the store"
          title="Shop by Category"
          description="Find the products you need by exploring our main product categories."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <article
              key={category.name}
              className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <Link href={category.href} className="block">
                <div className="overflow-hidden bg-neutral-100">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-neutral-950">
                    {category.name}
                  </h3>

                  <p className="mt-3 min-h-12 text-sm leading-6 text-neutral-600">
                    {category.description}
                  </p>

                  <span className="mt-5 inline-flex items-center font-bold text-red-600">
                    Explore Category
                    <span className="ml-2 transition group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-neutral-50 px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Selected products"
            title="Featured Products"
            description="Explore a selection from the TEM-TECH catalogue."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <article
                key={product.name}
                className="overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >
                <Link href={product.href} className="block">
                  <div className="bg-white p-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-52 w-full object-contain"
                    />
                  </div>

                  <div className="px-5 pb-2">
                    <h3 className="font-bold text-neutral-900">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-lg font-extrabold text-red-600">
                      {product.price}
                    </p>
                  </div>
                </Link>

                <div className="p-5 pt-3">
                  <Link
                    href={product.href}
                    className="inline-flex w-full items-center justify-center rounded-lg border border-neutral-300 px-4 py-3 text-sm font-bold transition hover:border-red-600 hover:text-red-600"
                  >
                    View Product
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center rounded-lg bg-neutral-950 px-7 py-4 font-bold text-white transition hover:bg-red-700"
            >
              View All Products
              <span className="ml-3" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* About TEM-TECH */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-24">
        <div className="overflow-hidden rounded-2xl bg-neutral-100">
          <img
            src="/image/temtech-hero.jpeg"
            alt="TEM-TECH Communication products and services"
            className="h-80 w-full object-cover sm:h-[440px]"
          />
        </div>

        <div>
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-red-600">
            About TEM-TECH
          </p>

          <h2 className="text-3xl font-extrabold leading-tight text-neutral-950 sm:text-4xl">
            Technology Products and Repair Support You Can Rely On.
          </h2>

          <p className="mt-6 leading-8 text-neutral-600">
            TEM-TECH Communication provides a range of phones, phone spare
            parts, repair tools, gadgets and accessories. Customers can also
            contact the team to discuss phone repair needs and find out which
            service arrangement is suitable.
          </p>

          <Link
            href="/about"
            className="mt-8 inline-flex items-center rounded-lg bg-red-600 px-6 py-3.5 font-bold text-white transition hover:bg-red-700"
          >
            Learn More About Us
            <span className="ml-3" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* Repair Service */}
      <section className="bg-neutral-950 px-5 py-16 sm:px-8 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-2xl border border-white/10 bg-gradient-to-r from-neutral-900 to-red-950/50 p-8 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-red-400">
              Phone repair support
            </p>

            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              Having Problems With Your Phone?
            </h2>

            <p className="mt-4 leading-7 text-neutral-300">
              Tell us what is wrong with your device. TEM-TECH will review
              your request and contact you to discuss the next steps.
            </p>
          </div>

          <Link
            href="/service-request"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-red-600 px-7 py-4 font-bold text-white transition hover:bg-red-700"
          >
            Request a Repair
            <span className="ml-3" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* Why Choose TEM-TECH */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <SectionHeading
          eyebrow="Why TEM-TECH"
          title="A Store Built Around Your Tech Needs"
          description="Explore products and contact our team when you need help choosing an item or arranging a repair."
        />

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason) => (
            <article
              key={reason.number}
              className="border-t-2 border-red-600 pt-6"
            >
              <span className="text-sm font-extrabold text-red-600">
                {reason.number}
              </span>

              <h3 className="mt-4 text-lg font-bold text-neutral-950">
                {reason.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-neutral-600">
                {reason.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="bg-red-700 px-5 py-16 sm:px-8 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              Need a Product or Help With Your Phone?
            </h2>

            <p className="mt-4 leading-7 text-red-50">
              Browse our products, ask a question, or contact TEM-TECH for
              assistance with your device.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-4 font-bold text-red-700 transition hover:bg-neutral-100"
            >
              Explore Our Store
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-lg border border-white/60 px-6 py-4 font-bold text-white transition hover:bg-red-700"
            >
              Contact TEM-TECH
            </Link>
          </div>
        </div>
      </section>
    </main>
    </>
  )
}

export default Home
