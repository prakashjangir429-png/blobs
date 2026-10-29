import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowUpRight, Check, Layers3, LockKeyhole, Route, Sparkles } from 'lucide-react'
import BrandLogo from '@/components/BrandLogo'
import { adminSession } from '@/lib/server/auth'
import LoginForm from './LoginForm'

export default async function LoginPage() {
  let session = null
  try { session = await adminSession() } catch { /* The form shows service errors without exposing connection details. */ }
  if (session) redirect('/admin')
  return (
    <main className="grid min-h-svh grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] bg-[#fbfcfe] font-[family-name:var(--font-outfit)] antialiased max-[800px]:grid-cols-1">
      <section className="relative flex flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_12%_8%,#1a3d83_0,transparent_56%),linear-gradient(145deg,#112a5a,#0c1c3e_80%)] px-[clamp(36px,5vw,88px)] pt-[42px] pb-[30px] text-white max-[1100px]:px-8 max-[800px]:px-[30px] max-[800px]:pt-[27px] max-[800px]:pb-[29px] max-[370px]:px-[22px] min-[1600px]:pl-[max(80px,calc((100vw-1440px)/2))]" aria-label="Digitonix workspace">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#aec7ff13_1px,transparent_1px),linear-gradient(90deg,#aec7ff13_1px,transparent_1px)] bg-size-[56px_56px] opacity-30 mask-[linear-gradient(to_bottom,#000,transparent_90%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-[210px] -bottom-[290px] size-[610px] rounded-full border border-[#92b5f322] shadow-[0_0_0_65px_#92b5f308,0_0_0_130px_#92b5f306,0_0_0_195px_#92b5f304]" aria-hidden="true" />
        <BrandLogo />
        <div className="relative z-1 w-full max-w-[510px] pt-[72px] pb-[58px] max-[800px]:max-w-none max-[800px]:pt-[34px] max-[800px]:pb-0 min-[1600px]:pt-[95px] min-[1600px]:pb-[85px] [&_h1]:m-0 [&_h1]:text-[clamp(33px,3.5vw,52px)] [&_h1]:leading-[1.12] [&_h1]:font-medium [&_h1]:tracking-[-1.8px] [&_h1>span]:text-[#f5b77d] max-[1100px]:[&_h1]:text-[38px] max-[800px]:[&_h1]:text-[29px] max-[800px]:[&_h1]:leading-[1.18] max-[800px]:[&_h1]:tracking-[-1.4px] max-[800px]:[&_h1_br]:hidden max-[800px]:[&_h1>span]:block max-[370px]:[&_h1]:text-[26px]">
          <div className="mb-6 flex items-center gap-[9px] text-[10px] font-medium tracking-[2px] text-[#bbcde8] [&>span]:size-[5px] [&>span]:rounded-full [&>span]:bg-[#f5aa68] [&>span]:shadow-[0_0_0_4px_#f5aa6812] max-[800px]:mb-[13px] max-[800px]:text-[8px] max-[800px]:tracking-[1.4px]"><span /> BUILT FOR BETTER CONNECTIONS</div>
          <h1>Great conversations.<br />{' '}Even greater<br /><span>possibilities.</span></h1>
          <p className="mt-6 max-w-[370px] text-[13px] leading-[1.85] font-light text-[#acbedc] max-[800px]:hidden">Your next big opportunity starts with a simple hello. Give every enquiry the attention it deserves.</p>
          <div className="mt-[42px] rounded-[18px] border border-[#c5d9ff24] bg-[linear-gradient(130deg,#ffffff0c,#ffffff04)] px-6 pt-[23px] pb-[25px] shadow-[0_18px_48px_#0000000b] max-[1100px]:px-4 max-[800px]:hidden" aria-label="Lead workflow overview">
            <div className="flex items-center gap-[11px] [&_strong]:block [&_strong]:text-xs [&_strong]:font-medium [&_strong]:text-[#eaf2ff] [&_p]:mt-1 [&_p]:text-[10px] [&_p]:text-[#91a8cd]">
              <span className="grid size-[38px] shrink-0 place-items-center rounded-[11px] border border-[#c0d9ff14] bg-[#6e9eea24] text-[#c7dbff]"><Layers3 size={18} /></span>
              <div><strong>A little clarity. A lot of potential.</strong><p>Your leads, connected from the first hello.</p></div>
              <Sparkles size={17} className="ml-auto shrink-0 text-[#e9b380]" />
            </div>
            <div className="mt-[25px] flex items-start justify-between [&>div]:flex [&>div]:flex-[0_1_auto] [&>div]:flex-col [&>div]:items-center [&>div]:gap-2 [&>div]:whitespace-nowrap [&>div>span]:grid [&>div>span]:size-[31px] [&>div>span]:place-items-center [&>div>span]:rounded-full [&_strong]:mt-0.5 [&_strong]:text-[11px] [&_strong]:font-normal [&_strong]:text-[#dae6fc] [&_small]:text-[9px] [&_small]:font-light [&_small]:text-[#91a8cd] max-[1100px]:[&_small]:text-[8px]">
              <div><span className="border border-[#9cdecb30] bg-[#79b6a826] text-[#b6eadc]"><Check size={16} strokeWidth={3} /></span><strong>Received</strong><small>Capture the details</small></div>
              <span className="mx-[5px] mt-[15px] h-px flex-1 bg-gradient-to-r from-[#adc8f14a] to-[#adc8f118]" aria-hidden="true" />
              <div><span className="border border-[#f3b27b65] bg-[#f3b27b1a] shadow-[0_0_0_4px_#f3b27b08] [&>span]:size-[7px] [&>span]:rounded-full [&>span]:bg-[#f5ba84]"><span /></span><strong>In progress</strong><small>Start a conversation</small></div>
              <span className="mx-[5px] mt-[15px] h-px flex-1 bg-gradient-to-r from-[#adc8f14a] to-[#adc8f118]" aria-hidden="true" />
              <div><span className="border border-[#afc6ed2b] bg-white/2 text-[#849ac0]"><Check size={16} /></span><strong>Connected</strong><small>Make the next move</small></div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-[18px] [&>div]:flex [&>div]:items-center [&>div]:gap-1.5 [&>div]:text-[10px] [&>div]:font-light [&>div]:text-[#a0b6d8] [&_svg]:size-3.5 [&_svg]:text-[#7c9bc9] max-[1100px]:gap-[10px] max-[1100px]:[&>div]:text-[9px] max-[800px]:hidden">
            <div><Route size={17} /><span>Know the source</span></div>
            <div><Layers3 size={17} /><span>See the full picture</span></div>
            <div><Check size={17} /><span>Keep things moving</span></div>
          </div>
        </div>
        <div className="relative flex items-center justify-between gap-4 text-[10px] font-light tracking-[0.2px] text-[#7790b8] max-[800px]:hidden"><span>Thoughtful technology. Meaningful growth.</span><ArrowUpRight size={22} className="text-[#a8bedf]" aria-hidden="true" /></div>
      </section>
      <section className="flex flex-col justify-between bg-[radial-gradient(ellipse_at_100%_0,#eaf0fc85,transparent_50%)] bg-[#fbfcfe] px-[clamp(32px,4vw,72px)] pt-11 pb-8 max-[1100px]:px-8 max-[800px]:px-[30px] max-[800px]:py-6 max-[370px]:px-[22px]" aria-labelledby="login-title">
        <div className="flex items-center justify-between gap-4 [&>a]:flex [&>a]:items-center [&>a]:gap-[5px] [&>a]:text-[11px] [&>a]:text-[#6f7f97] [&>a]:no-underline [&>a]:transition-colors [&>a:hover]:text-[#123267] [&>a:focus-visible]:outline-3 [&>a:focus-visible]:outline-offset-4 [&>a:focus-visible]:outline-[#829ec7]"><span className="inline-flex items-center gap-[7px] rounded-md border border-[#e0e7f1] bg-white px-[9px] py-[7px] text-[8px] font-semibold tracking-[1.2px] text-[#647591] [&>span]:size-[5px] [&>span]:rounded-full [&>span]:bg-[#5376a7]"><span /> ADMIN PORTAL</span><Link href="/">Visit website <ArrowUpRight size={15} /></Link></div>
        <div className="w-full max-w-[370px] self-center pt-[66px] pb-[70px] [&_h2]:mt-[11px] [&_h2]:mb-[13px] [&_h2]:text-[clamp(27px,2.7vw,35px)] [&_h2]:leading-[1.2] [&_h2]:font-semibold [&_h2]:tracking-[-1.7px] [&_h2]:text-[#172b4a] [&_h2>span]:text-[#c98247] max-[800px]:max-w-[420px] max-[800px]:pt-[35px] max-[800px]:pb-10 max-[800px]:[&_h2]:text-[30px] min-[1600px]:max-w-[400px]">
          <div className="relative mb-[30px] grid size-[59px] place-items-center rounded-[17px] border border-[#dbe4f3] bg-[linear-gradient(140deg,#fff,#ecf1fa)] text-[#24457c] shadow-[0_6px_12px_#18376807,inset_0_1px_0_#fff] [&>span]:absolute [&>span]:-right-[3px] [&>span]:-bottom-[3px] [&>span]:size-4 [&>span]:rounded-full [&>span]:border-3 [&>span]:border-[#fbfcfe] [&>span]:bg-[#81b7a3] max-[800px]:mb-[22px] max-[800px]:size-12 max-[800px]:rounded-[14px] max-[800px]:[&>svg]:w-[22px]"><LockKeyhole size={25} strokeWidth={1.7} /><span /></div>
          <p className="text-[9px] font-medium tracking-[1.9px] text-[#8694ac]">YOUR WORKSPACE AWAITS</p>
          <h2 id="login-title">Welcome back<span>.</span></h2>
          <p className="max-w-[345px] text-xs leading-[1.8] font-light text-[#7a879b]">Good to see you again. Sign in to manage your leads and keep opportunities moving.</p>
          <LoginForm />
          <div className="mt-[25px] flex items-center justify-center gap-[7px] border-t border-[#e6ebf2] pt-6 text-[10px] font-light text-[#94a0b2] [&>svg]:shrink-0 [&>svg]:text-[#96a5b8]"><LockKeyhole size={14} /><span>A private workspace for authorized team members.</span></div>
        </div>
        <div className="flex justify-between gap-3 text-[9px] font-light text-[#9aa5b5] max-[370px]:text-[8px]"><span>Digitonix · Admin workspace</span><span className="flex items-center gap-1.5 [&>span]:size-1 [&>span]:rounded-full [&>span]:bg-[#79a995]"><span /> Protected access</span></div>
      </section>
    </main>
  )
}
