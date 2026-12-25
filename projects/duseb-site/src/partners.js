(() => {
  const field = document.getElementById("fees"),
    money = (n) => "$" + n.toLocaleString("en-US");
  function calculate() {
    const n = Number(field.value);
    field.setAttribute("aria-valuetext", money(n));
    field.style.setProperty("--fill", (n - 1000) / 990 + "%");
    document.getElementById("sum").textContent = money(n);
    document.getElementById("reward").value = money(n / 10);
  }
  field.oninput = calculate;
  calculate();
})();
