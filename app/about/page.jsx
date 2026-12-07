
'use client'

import React from 'react'
import Link from 'next/link'

const page = () => {
  const values = [
    {
      icon: '📱',
      title: 'Quality Products',
      description:
        'Explore phones, gadgets, accessories and spare parts selected to meet different customer needs.'
    },
    {
      icon: '🛠️',
      title: 'Repair Solutions',
      description:
        'Find phone repair tools and spare parts to support technicians and mobile device repairs.'
    },
    {
      icon: '🤝',
      title: 'Customer Focus',
      description:
        'We aim to make it easier for customers to discover products and find the right solutions for their needs.'
    },
    {
      icon: '🛒',
      title: 'Convenient Shopping',
      description:
        'Browse our product catalogue online and explore available items from wherever you are.'
    }
  ]

  const categories = [
    {
      title: 'Phones',
      description: 'Explore mobile phones for everyday communication and productivity.',
      image: '/image/phones.png',
      href: '/shop?category=Phones'
    },
    {
      title: 'Accessories & Gadgets',
      description: 'Discover chargers, cables and other useful mobile accessories.',
      image: '/image/Premium Phone Accessories Gadget Collage.png',
      href: '/shop?category=Accessories%20%26%20Gadgets'
    },
    {
      title: 'Phone Spare Parts',
      description: 'Browse replacement components for compatible mobile devices.',
      image: '/image/spare part.png',
      href: '/shop?category=Phone%20Spare%20Parts'
    },
    {
      title: 'Phone Repair Tools',
      description: 'Explore tools and equipment for phone repair work.',
      image: '/image/repair-tools.png',
      href: '/shop?category=Phone%20Repair%20Tools'
    }
  ]

  return (
    <main className="bg-white text-gray-900">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#111111] text-white">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-red-600/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-red-600/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 md:grid-cols-2 md:py-28">
          <div>
            <p className="mb-4 inline-flex rounded-full border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-500">
              ABOUT TEM-TECH COMMUNICATION
            </p>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Your Connection to
              <span className="block text-red-500">Mobile Technology.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-300 sm:text-lg">
              TEM-TECH Communication provides access to mobile phones,
              gadgets, accessories, phone spare parts and repair tools.
              We aim to make finding the products you need simpler and more
              convenient.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/shop"
                className="rounded-lg bg-red-600 px-6 py-3.5 font-bold text-white transition hover:bg-red-700"
              >
                Explore Our Shop
              </Link>

              <Link
                href="/contact"
                className="rounded-lg border border-white/30 px-6 py-3.5 font-bold text-white transition hover:bg-white hover:text-black"
              >
                Contact Us
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-red-600/20 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-3 shadow-2xl">
              <img
                src="image/TEM-TECH Mobile Accessories Storefront.png"
                alt="TEM-TECH Communication mobile technology products"
                className="h-[300px] w-full rounded-2xl object-cover sm:h-[500px]"
              />

              <div className="absolute bottom-7 left-7 right-7 rounded-xl border border-white/10 bg-black/80 p-5 backdrop-blur-md">
                <p className="text-sm font-medium text-gray-300">
                  Phones. Accessories. Repair Solutions.
                </p>
                <p className="mt-1 text-xl font-bold text-white">
                  Technology for Everyday Needs
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 md:grid-cols-2 md:py-24">
        <div>
          <p className="font-bold uppercase tracking-[0.2em] text-red-600">
            Who We Are
          </p>

          <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
            More Than Products. Practical Mobile Technology Solutions.
          </h2>

          <div className="mt-6 space-y-4 leading-8 text-gray-600">
            <p>
              TEM-TECH Communication is focused on mobile phones, phone
              accessories, replacement parts and repair equipment. Our
              catalogue brings these product categories together in one
              convenient place.
            </p>

            <p>
              Whether you are shopping for a mobile accessory, looking for a
              replacement part or searching for repair tools, our goal is to
              help you explore relevant products and make informed choices.
            </p>

            <p>
              We continue to build our online shopping experience to make
              discovering TEM-TECH products easier for our customers.
            </p>
          </div>

          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 font-bold text-red-600 transition hover:gap-3"
          >
            Browse Our Products <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="overflow-hidden rounded-2xl bg-gray-100">
            <img
              src="/image/about-phone.png"
              alt="Mobile phones"
              className="h-56 w-full object-cover sm:h-64"
            />
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl bg-gray-100">
            <img
              src="/image/about-repair-tools.png"
              alt="Phone repair tools"
              className="h-56 w-full object-cover sm:h-64"
            />
          </div>

          <div className="col-span-2 rounded-2xl bg-red-600 p-6 text-white sm:p-8">
            <p className="text-2xl font-extrabold">
              Everything Starts with the Right Connection.
            </p>
            <p className="mt-2 leading-7 text-red-100">
              Explore our range of mobile technology products and repair
              essentials.
            </p>
          </div>
        </div>
      </section>

      {/* Product categories */}
      <section className="bg-gray-50 px-5 py-20 sm:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-bold uppercase tracking-[0.2em] text-red-600">
              What We Offer
            </p>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Explore Our Product Categories
            </h2>

            <p className="mt-4 leading-7 text-gray-600">
              Find products for everyday mobile use, device maintenance and
              phone repair work.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <article
                key={category.title}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="overflow-hidden bg-gray-100">
                  <img
                    src={category.image}
                    alt={category.title}
                    className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold">{category.title}</h3>

                  <p className="mt-3 text-sm leading-6 text-gray-600">
                    {category.description}
                  </p>

                  <Link
                    href={category.href}
                    className="mt-5 inline-flex items-center gap-2 font-bold text-red-600"
                  >
                    Explore Category <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-24">
        <div className="max-w-2xl">
          <p className="font-bold uppercase tracking-[0.2em] text-red-600">
            Why TEM-TECH
          </p>

          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            What Guides Our Approach
          </h2>

          <p className="mt-4 leading-7 text-gray-600">
            We want customers to have a clear, straightforward way to explore
            mobile products and find the categories that suit their needs.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <article
              key={value.title}
              className="rounded-2xl border border-gray-200 bg-white p-7 transition hover:border-red-200 hover:shadow-lg"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-3xl">
                {value.icon}
              </div>

              <h3 className="mt-5 text-xl font-bold">{value.title}</h3>

              <p className="mt-3 text-sm leading-7 text-gray-600">
                {value.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="bg-[#111111] px-5 py-16 text-white sm:px-8 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 md:items-center">
          <div>
            <p className="font-bold uppercase tracking-[0.2em] text-red-500">
              Our Mission
            </p>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              Making Mobile Technology Products Easier to Find.
            </h2>
          </div>

          <p className="text-base leading-8 text-gray-300">
            Our mission is to provide a convenient way for customers and
            phone repair professionals to discover mobile phones, accessories,
            spare parts and repair tools. We aim to keep improving the
            shopping experience through clear product information and
            customer-focused service.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-5xl rounded-3xl bg-red-700 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Find What You Need at TEM-TECH
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-red-100">
            Explore our product categories or get in touch with our team if
            you need assistance.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/shop"
              className="rounded-lg bg-white px-6 py-3.5 font-bold text-red-600 transition hover:bg-gray-100"
            >
              Shop Now
            </Link>

            <Link
              href="/contact"
              className="rounded-lg border border-white/70 px-6 py-3.5 font-bold text-white transition hover:bg-red-700"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default page
