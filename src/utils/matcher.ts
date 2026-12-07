import { Property, Customer } from '../db/database';

export function isPropertyMatchingCustomer(property: Property, customer: Customer): boolean {
  // ۱. چک کردن تعداد خواب (باید دقیقاً یکی باشه)
  if (property.bedrooms !== customer.bedrooms) return false;

  // ۲. چک کردن متراژ (تا ۱۰٪ بالا یا پایین مجازه)
  const minSize = customer.size * 0.9;
  const maxSize = customer.size * 1.1;
  if (property.area < minSize || property.area > maxSize) return false;

  // ۳. چک کردن بودجه (تا ۱۰٪ پایین‌تر مجازه، تا ۱۵٪ بالاتر مجازه)
  const minBudget = customer.budget * 0.9;
  const maxBudget = customer.budget * 1.15;
  if (property.price < minBudget || property.price > maxBudget) return false;

  return true;
}
