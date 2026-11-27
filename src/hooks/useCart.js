import { useContext } from "react";
import { CartContext } from "../contexts/cartContext";

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart exige CartProvider.");
  return cart;
}
