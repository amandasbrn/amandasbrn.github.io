(() => {
  const slider = document.getElementById("discount-range");
  if (!slider) return;
  const format = value => new Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(value);
  const profit = discount => (40 - discount) * (1000 + 40 * discount);
  const x = discount => 65 + discount / 40 * 505;
  const y = value => 200 - value / 44000 * 180;
  const curve = document.getElementById("profit-curve");
  const points = Array.from({ length: 81 }, (_, i) => i * 0.5);
  curve.setAttribute("d", points.map((d, i) => `${i ? "L" : "M"}${x(d).toFixed(2)} ${y(profit(d)).toFixed(2)}`).join(" "));
  const optimum = document.getElementById("optimal-marker");
  optimum.setAttribute("cx", x(7.5));
  optimum.setAttribute("cy", y(profit(7.5)));
  function update() {
    const d = Number(slider.value);
    const quantity = 1000 + 40 * d;
    const price = 100 - d;
    document.getElementById("discount-value").textContent = `${format(d)}%`;
    document.getElementById("sim-quantity").textContent = format(quantity);
    document.getElementById("sim-price").textContent = price.toFixed(2);
    document.getElementById("sim-revenue").textContent = format(price * quantity);
    document.getElementById("sim-profit").textContent = format((price - 60) * quantity);
    const marker = document.getElementById("current-marker");
    marker.setAttribute("cx", x(d));
    marker.setAttribute("cy", y(profit(d)));
    const line = document.getElementById("current-line");
    line.setAttribute("x1", x(d));
    line.setAttribute("x2", x(d));
    slider.setAttribute("aria-valuetext", `${format(d)} percent discount`);
  }
  slider.addEventListener("input", update);
  document.getElementById("apply-optimal").addEventListener("click", () => { slider.value = "7.5"; update(); });
  update();
})();
