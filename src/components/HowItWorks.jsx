function HowItWorks() {
  const steps = [
    { title: "Browse", desc: "See what the vendors at your school are cooking today, with prices." },
    { title: "Order and pay", desc: "Add meals to your cart and pay ahead from your phone." },
    { title: "Eat", desc: "Collect it without queueing, or have it delivered to you." },
  ];

  return (
    <section className="bg-white">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-20 md:py-28">
        <h2 className="font-wide font-black text-4xl md:text-6xl tracking-tight mb-12 max-w-3xl">
          Lunch in three taps, not thirty minutes.
        </h2>
        <ol className="grid md:grid-cols-3 gap-px bg-ink border-3 border-ink">
          {steps.map((step) => (
            <li key={step.title} className="bg-white p-8 md:p-10">
              <h3 className="font-wide font-black text-3xl md:text-4xl text-pepper mb-3">{step.title}</h3>
              <p className="text-lg max-w-xs">{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HowItWorks;
