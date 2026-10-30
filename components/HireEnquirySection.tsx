import {
  ArrowUpRight,
  Check,
  Code2,
  MessagesSquare,
  UsersRound,
} from "lucide-react";
import LeadForm from "./LeadForm";

export default function HireEnquirySection({
  technology = "",
}: {
  technology?: string;
}) {
  return (
    <section
      id="hire-consultation"
      aria-labelledby="hire-consultation-title"
      className="relative overflow-hidden border-y border-[#e8edf7] bg-white py-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full border-[50px] border-[#eaf0fc]/50"
      />
      <div className="relative mx-auto grid max-w-7xl px-4 sm:px-5 items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#dce5f6] bg-white px-4 py-2 text-[10px] font-semibold uppercase tracking-[1.5px] text-[#657fae]">
            Your next great team starts here
          </span>
          <h2
            id="hire-consultation-title"
            className="mt-6 text-[32px] leading-tight font-semibold tracking-[-0.8px] text-[#0f2a6b] sm:text-[40px]"
          >
            {technology ? (
              <>
                Build your next big idea with{" "}
                <span className="inline-block text-[#df9b35]">{technology} experts.</span>
              </>
            ) : (
              <>
                The right talent.
                <br />
                <span className="text-[#df9b35]">
                  The right fit for your vision.
                </span>
              </>
            )}
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-[#7e8ca3]">
            {technology
              ? `Tell us about your ${technology} requirements. We’ll help you shape the right team, scope, and engagement for your project.`
              : "From a specialist for your next feature to a dedicated development team, let’s find the people who can move your business forward."}
          </p>
          <div className="mt-7 space-y-4">
            {[
              [
                Code2,
                "Skills that match your project",
                "Specialists across modern web, mobile, and cloud technologies.",
              ],
              [
                UsersRound,
                "A team that works your way",
                "Flexible collaboration built around your goals and timeline.",
              ],
              [
                MessagesSquare,
                "A clear, personal conversation",
                "Discuss your requirements directly with our team.",
              ],
            ].map(([Icon, title, description]) => {
              const FeatureIcon = Icon as typeof Code2;
              return (
                <div key={String(title)} className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white bg-white/80 text-[#8aa1c8]">
                    <FeatureIcon size={19} />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#445b7b]">
                      {String(title)}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#96a2b4]">
                      {String(description)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-7 flex items-center gap-2 text-xs text-[#8497b3]">
            <Check size={15} className="text-emerald-500" />A consultation
            focused on your needs. No obligation.
          </p>
        </div>
        <div className="relative overflow-hidden border-2 border-[#e0e7f3] bg-white p-6 shadow-[0_15px_50px_#0f2a6b08] sm:p-8">
          {/* Top Right Ribbon */}
          <div className="absolute right-0 top-0">
            <div className="rounded-bl-xl bg-[#0f2a6b] px-5 py-2.5 text-sm font-semibold text-white">
              Free Consultation
            </div>
          </div>

          {/* New Header Section */}
          <div className="mb-6 pr-28">
            <h2 className="text-2xl font-bold text-red-600">Contact Now</h2>
            <p className="mt-1 text-slate-500">
              Please provide your project information
            </p>
          </div>

          <LeadForm
            service={
              technology
                ? `${technology} developer hiring`
                : "Dedicated developer hiring"
            }
          />
        </div>
      </div>
    </section>
  );
}
