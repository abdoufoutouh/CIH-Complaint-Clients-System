import cihBankImg from '../../assets/cih_bank.png';

export default function AuthLayout({ children }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#0b1220] via-[#0a0f1a] to-[#0b1220]">
      {/* Ambient decorative blobs */}
      <div className="pointer-events-none absolute -top-32 -left-16 h-80 w-80 rounded-full bg-[#0e5bb5]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 h-96 w-96 rounded-full bg-[#ff6a3d]/20 blur-3xl" />

      <div className="relative flex min-h-screen w-full items-stretch">
        {/* Left image panel only - flush to the left, half screen */}
        <div className="relative hidden w-1/2 overflow-hidden md:block">
          <img
            src={cihBankImg}
            alt="CIH Bank"
            className="absolute inset-0 h-full w-full object-contain object-bottom"
          />
        </div>

        {/* Right auth card - takes the other half */}
        <div className="flex w-full items-center justify-center p-6 md:w-1/2">
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_10px_60px_-10px_rgba(0,0,0,0.6)]">
            <div className="absolute -top-10 right-6 hidden h-24 w-24 rounded-full bg-[#0e5bb5]/20 blur-2xl md:block" />
            <div className="absolute -bottom-10 left-6 hidden h-24 w-24 rounded-full bg-[#ff6a3d]/20 blur-2xl md:block" />
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}