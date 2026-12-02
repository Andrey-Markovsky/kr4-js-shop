export function formatPrice(price) {
  return `${Math.round(price).toLocaleString('ru-RU')} руб.`;
}

export function calculateDiscount(price, discountPercent) {
  if (price <= 0 || discountPercent <= 0) {
    return 0;
  }
  return Math.round((price * discountPercent) / 100);
}

export function calculateFinalPrice(price, discountPercent) {
  const discountValue = calculateDiscount(price, discountPercent);
  return price - discountValue;
}

export function getProductStatus(product) {
  if (product.isAvailable === true && product.price > 0) {
    return 'В наличии';
  }
  return 'Нет в наличии';
}

export function createProductSummary(product) {
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  const status = getProductStatus(product);
  const hasDiscount = product.discountPercent > 0 && finalPrice < product.price;
  const discountNote = hasDiscount ? ` (скидка ${product.discountPercent}%)` : '';
  return `${product.title}: ${formatPrice(finalPrice)}${discountNote}. Статус: ${status}.`;
}

let hasLoggedDemo = false;

export function runLesson15ConsoleDemo(product) {
  if (hasLoggedDemo) return;
  hasLoggedDemo = true;

  const discountValue = calculateDiscount(product.price, product.discountPercent);
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  const canOrder = product.isAvailable && finalPrice > 0;
  const summary = createProductSummary(product);

  console.group('ПЗ №15 — Проверка объекта товара, операторов и функций');
  console.log('Объект товара (строки, числа, boolean):', product);
  console.table(product);
  console.log('formatPrice(price):', formatPrice(product.price));
  console.log('calculateDiscount(price, discountPercent):', discountValue);
  console.log('calculateFinalPrice(price, discountPercent):', finalPrice);
  console.log('getProductStatus(product):', getProductStatus(product));
  console.log('Логическая проверка доступности (isAvailable && finalPrice > 0):', canOrder);
  console.log('createProductSummary(product):', summary);
  console.groupEnd();
}
