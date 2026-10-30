import Image from "next/image";
import Link from "next/link";

export default function BrandLogo({ admin = false }: { admin?: boolean }) {
  return (
    <Link
      href={admin ? "/admin" : "/"}
      aria-label={admin ? "Digitonix admin home" : "Digitonix home"}
      className="relative inline-flex w-fit shrink-0 items-center gap-4 rounded-xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#829ec7]"
    >
      <span
        className={`inline-flex items-center justify-center  ${admin ? " py-0.5" : " py-1"}`}
      >
        <Image
          src="/log.png"
          alt="Digitonix"
          width={122}
          height={22}
          priority
          className={
            admin
              ? " object-contain"
              : " object-contain"
          }
        />
      </span>
      <span
        className={
          admin
            ? "border-l border-white/20 pl-4 text-xs font-medium tracking-wide text-blue-100"
            : "border-l border-white/20 pl-4 text-[9px] font-medium tracking-[2px] text-[#a6bcdf] max-[420px]:hidden"
        }
      >
        {admin ? "Admin" : "WORKSPACE"}
      </span>
    </Link>
  );
}
