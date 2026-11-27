export const CART_AUTH_SEARCH = "?retorno=carrinho";

export function returnsToCart(search) {
  return new URLSearchParams(search).get("retorno") === "carrinho";
}

export function getCheckoutClientUid({ authUser, userData, loadingAuth }) {
  return !loadingAuth && userData?.role === "client" ? authUser?.uid ?? null : null;
}
