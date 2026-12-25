export const materialPricePattern = /^(?:0|[1-9]\d{0,6})(?:[.,]\d{1,2})?$/;
export const materialPriceToMinor = (value: string) => {
  const [whole, fraction = ""] = value.replace(",", ".").split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
};
export const materialPriceInRubles = (minor: number) => minor / 100;
export const materialPriceInput = (minor: number | null | undefined) =>
  minor == null ? "" : materialPriceInRubles(minor).toFixed(2);

export const formatMaterialPrice = (minor: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: minor % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(materialPriceInRubles(minor));

export const materialPriceLabel = (material: {
  isAvailable: boolean;
  priceMinor: number | null;
}) =>
  !material.isAvailable || material.priceMinor === null
    ? "Скоро в продаже"
    : material.priceMinor === 0
      ? "Бесплатно"
      : formatMaterialPrice(material.priceMinor);
