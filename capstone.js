(() => {
  const examples = {
    personal: { text: "With consent and usable history: rank by similarity to previous interests.", listings: ["Mirrorless camera", "Camera lens", "Camera tripod"] },
    popular: { text: "Without consent or usable history: show globally popular listings.", listings: ["Wireless headphones", "Desk chair", "Smartphone"] },
  };
  const buttons = document.querySelectorAll("[data-mode]");
  const strategy = document.getElementById("demo-strategy");
  const list = document.getElementById("demo-list");
  buttons.forEach(button => button.addEventListener("click", () => {
    const mode = button.dataset.mode;
    strategy.textContent = examples[mode].text;
    list.replaceChildren(...examples[mode].listings.map(name => {
      const item = document.createElement("li");
      item.textContent = name;
      return item;
    }));
    buttons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  }));
})();
