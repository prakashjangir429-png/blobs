import Image from 'next/image'
import Link from 'next/link'

export default function BrandLogo({ admin = false }: { admin?: boolean }) {
  return (
    <Link href={admin ? '/admin' : '/'} aria-label={admin ? 'Digitonix admin home' : 'Digitonix home'} className="relative inline-flex w-fit shrink-0 items-center gap-4 rounded-xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#829ec7]">
      <span className={`inline-flex items-center justify-center rounded-xl border border-white/70 bg-white shadow-[0_4px_18px_#0000000a] ${admin ? 'px-2 py-0.5' : 'px-3 py-1'}`}>
        <Image src="/log.png" alt="Digitonix" width={180} height={72} priority className={admin ? 'h-[45px] w-[130px] object-contain' : 'h-[58px] w-[160px] object-contain'} />
      </span>
      <span className={admin ? 'border-l border-white/20 pl-4 text-xs font-medium tracking-wide text-blue-100' : 'border-l border-white/20 pl-4 text-[9px] font-medium tracking-[2px] text-[#a6bcdf] max-[420px]:hidden'}>{admin ? 'Admin' : 'WORKSPACE'}</span>
    </Link>
  )
}
