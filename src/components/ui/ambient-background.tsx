"use client"

const AmbientBackground = () => {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 barber-scene bg-scene bg-center opacity-90" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.14),transparent_55%)]" />
      <div className="absolute left-1/2 top-[-12%] h-[26rem] w-[34rem] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse,hsl(var(--primary)/0.18),transparent_68%)] blur-2xl" />
      <div className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-primary/10 blur-[110px]" />
      <div className="absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-accent/15 blur-[120px]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,hsl(var(--background)/0.35))]" />
    </div>
  )
}

export default AmbientBackground
