export function formatCurrency(value, currency) {
  const c = currency || process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || "INR";
  const number = typeof value === "number" ? value : parseFloat(String(value) || "0");
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: c }).format(number);
  } catch (e) {
    // Fallback to simple formatting
    return `${c} ${number.toFixed(2)}`;
  }
}

export default formatCurrency;
