'use client'

import { Hero } from '@/components/sections/Hero'
import homepageCopy from '@/data/homepage-copy.json'
import { motion } from 'framer-motion'
import TrueValueSection, { HireDevelopersSection, IndustriesSection, ServicesSection } from '@/components/sections/aboutus'
import {
    PartyPopper,
    ShoppingCart,
    UtensilsCrossed,
    Sprout,
    Monitor,
    Dumbbell,
    Heart,
    Activity,
    Film,
    Plane,
    Truck,
    Briefcase,
    Sparkles,
    Zap,
    Shield,
    ArrowRight,
    ChevronRight,
    Mail,
    Phone,
    MapPin
} from 'lucide-react'
import TopScorers from '@/components/tesmonials'
import Image from 'next/image'
import Link from 'next/link'
import LatestBlogs from '@/components/LatestBlogs'
import { useState } from 'react'
import { EnquiryModal } from '../modal'
import TechStackSlider from '../sections/technologies'


export const indus = [
    { title: "Event", icon: PartyPopper },
    { title: "Ecommerce", icon: ShoppingCart },
    { title: "Hotel and Restaurant", icon: UtensilsCrossed },
    { title: "Agriculture", icon: Sprout },
    { title: "Education & eLearning", icon: Monitor },
    { title: "Sports", icon: Activity },
    { title: "Dating", icon: Heart },
    { title: "Health and Fitness", icon: Dumbbell },
    { title: "Media & Entertainment", icon: Film },
    { title: "Travel", icon: Plane },
    { title: "Transport", icon: Truck },
    { title: "B2B", icon: Briefcase },
]
export function Indus({ title, Icon }: any) {
    return (
        <motion.div
            whileHover={{ y: -6 }}
            transition={{ duration: 0.3 }}
            className="
        relative
        bg-white
        p-8
        text-center
        shadow-lg
        overflow-hidden
        group
        cursor-pointer
      "
        >
            <div className="absolute z-0 bottom-0 left-0 w-full h-1 group-hover:-z-1 group-hover:h-full bg-[#FD5D07] transition-all duration-300 group-hover:h-2" />

            {/* Icon */}
            <motion.div
                whileHover={{ scale: 1.15 }}
                transition={{ duration: 0.3 }}
                className="flex justify-center mb-3"
            >
                <Icon size={60} className="text-gray-700 stroke-[1.3px] group-hover:text-white transition duration-300" />
            </motion.div>

            {/* Title */}
            <h3 className="text-gray-700 stroke-[1.3px] group-hover:text-white text-lg font-medium">
                {title}
            </h3>
        </motion.div>
    )
}

const slides = [
    {
        tag: 'Websites, apps and software for businesses',
        title: ['IT Company', ' in Jaipur'],
        accent: 0,
        description: homepageCopy.hero[0],
        icon: Sparkles,
        image: '/home/b1.png',
        stat: { value: '500+', label: 'Projects Delivered' },
    },

    {
        tag: 'Web & Mobile App Development',
        title: ['Build tools', ' your team will use'],
        accent: 0,
        description: homepageCopy.hero[1],
        icon: Zap,
        image: '/home/b2.png',
        stat: { value: '98%', label: 'Client Satisfaction' },
    },

    {
        tag: 'Digital Marketing & AI Solutions',
        title: ['Help customers', ' find you online'],
        accent: 0,
        description:
            'If a page gets visits but nobody calls, we look at the questions it leaves unanswered. If the page doesn’t appear in search at all, we start with indexing and relevance. Which problem you have changes what we recommend.',
        icon: Shield,
        image: '/home/b3.png',

        stat: { value: '10+', label: 'Years Experience' },
    },
];

export default function Home() {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>

            <div className="relative min-h-screen">
                <Hero slides={slides} />
                <nav aria-label="Popular Digitonix services in Jaipur" className="mx-auto flex max-w-7xl flex-wrap gap-x-6 gap-y-3 px-5 py-5 text-sm font-medium text-[#0f2a6b]">
                    <Link className="underline underline-offset-4" href="/web-development-in-jaipur">Web development in Jaipur</Link>
                    <Link className="underline underline-offset-4" href="/web-design-in-jaipur">Website design in Jaipur</Link>
                    <Link className="underline underline-offset-4" href="/services/seo">SEO services in Jaipur</Link>
                </nav>
                <section aria-labelledby="homepage-stack">
                    <div className="mx-auto max-w-7xl px-5 pt-5">
                        <h2 id="homepage-stack" className="text-2xl font-semibold text-[#0f2a6b]">{homepageCopy.technology.heading}</h2>
                        <p className="mt-2 max-w-3xl text-sm text-[#4a5578]">{homepageCopy.technology.description}</p>
                    </div>
                    <TechStackSlider />
                </section>
                <TrueValueSection />

                <ServicesSection />
                <HireDevelopersSection homepage />
                <IndustriesSection setIsModalOpen={setIsModalOpen} />


                <TopScorers homepage />

                <LatestBlogs homepage />

                <section aria-labelledby="homepage-faq" className="border-y border-slate-100 bg-white px-5 py-14">
                    <div className="mx-auto max-w-5xl">
                        <h2 id="homepage-faq" className="text-3xl font-semibold text-[#0f2a6b]">Before you request a quote</h2>
                        <div className="mt-6 divide-y divide-slate-200">
                            {homepageCopy.faq.map(({ question, answer }, index) => (
                                <details key={question} className="py-4">
                                    <summary className="cursor-pointer font-semibold text-[#0f2a6b]">{question}</summary>
                                    <p className="mt-3 text-[#4a5578]">
                                        {index === 0 && answer.includes("website prices") ? (
                                            <>{answer.split("website prices")[0]}<Link href="/packages" className="underline">website prices</Link>{answer.split("website prices")[1]}</>
                                        ) : answer}
                                    </p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>
                {/* CTA Section */}
                <section className="relative py-12 overflow-hidden">
                    <div className="absolute inset-0">
                        <Image
                            src="https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
                            alt=""
                            fill
                            className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/95 to-gray-900/80" />
                    </div>

                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <h2 className="text-3xl md:text-5xl font-semibold text-white mb-6">
                                {homepageCopy.contact.heading}
                            </h2>
                            <p className="text-xl text-gray-300 mb-10 max-w-3xl mx-auto">
                                {homepageCopy.contact.description}

                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Link
                                        href="/contact"
                                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold text-base shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition-all duration-300 group"
                                    >
                                        Discuss your project
                                        <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                                    </Link>
                                </motion.div>

                                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Link
                                        href="/portfolio"
                                        className="inline-flex items-center gap-2 px-8 py-2.5 rounded-full bg-white/10 backdrop-blur-sm text-white border-2 border-white/20 font-semibold text-base hover:bg-white/20 transition-all duration-300"
                                    >
                                        See our work
                                        <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                                    </Link>
                                </motion.div>
                            </div>

                            {/* Contact Info */}
                            <div className="mt-6 pt-6 border-t border-white/10">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="flex items-center justify-center gap-3 text-gray-300">
                                        <Mail className="w-5 h-5 text-orange-400" />
                                        <span>hello@digitonix.in</span>
                                    </div>
                                    <div className="flex items-center justify-center gap-3 text-gray-300">
                                        <Phone className="w-5 h-5 text-orange-400" />
                                        <span>+91 9887120429</span>
                                    </div>
                                    <div className="flex items-center justify-center gap-3 text-gray-300">
                                        <MapPin className="w-5 h-5 text-orange-400" />
                                        <span>Serving Jaipur and clients remotely</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </section>
                <EnquiryModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                />

            </div>
        </>
    )
}
