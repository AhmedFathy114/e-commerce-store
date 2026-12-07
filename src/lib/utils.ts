export { cn } from "cn";

export function formatCurrency(amount: number) {
  return `EGP ${Number(amount).toLocaleString("en-EG")}`;
}
