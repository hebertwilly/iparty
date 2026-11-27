import { useEffect, useState } from "react";
import { CartContext } from "./cartContext";
import { CART_STORAGE_KEY, addCartItem, sanitizeCart, updateCartItem } from "../utils/cart";

function initialCart() {
  try {
    return sanitizeCart(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]"));
  } catch {
    return [];
  }
}

export default function CartProvider({ children }) {
  const [items, setItems] = useState(initialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // O carrinho continua funcionando na sessão se o armazenamento estiver indisponível.
    }
  }, [items]);

  const addItem = (companyId, productId) =>
    setItems((current) => addCartItem(current, companyId, productId));
  const updateQuantity = (companyId, productId, quantity) =>
    setItems((current) => updateCartItem(current, companyId, productId, quantity));
  const removeItem = (companyId, productId) =>
    setItems((current) => updateCartItem(current, companyId, productId, 0));

  return (
    <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}
