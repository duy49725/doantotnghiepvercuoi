import { useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store/store";
import { 
  fetchCart, 
  addToCart as addToCartAction, 
  updateCartQuantity, 
  removeCartItem, 
  clearCartError 
} from "@/store/cart/cart-slice";

export const useCart = () => {
  const dispatch = useDispatch<AppDispatch>();
  const cart = useSelector((state: RootState) => state.cart);
  const fetchingRef = useRef<number | null>(null);

  const fetchCartItems = useCallback((langId: number) => {
    if (fetchingRef.current === langId) {
      return;
    }

    fetchingRef.current = langId;
    
    return dispatch(fetchCart(langId)).finally(() => {
      if (fetchingRef.current === langId) {
        fetchingRef.current = null;
      }
    });
  }, [dispatch]);

  const addToCart = useCallback((
    productId: number, 
    quantity?: number, 
    attributeIds?: string[], 
    langId?: number
  ) => {
    if (!langId) {
      throw new Error("Language ID is required");
    }
    return dispatch(addToCartAction({ productId, quantity, attributeIds, langId }));
  }, [dispatch]);

  const updateQuantity = useCallback((id: string, quantity: number, langId: number) => {
    return dispatch(updateCartQuantity({ id, quantity, langId }));
  }, [dispatch]);

  const removeItem = useCallback((id: string, langId: number) => {
    return dispatch(removeCartItem({ id, langId }));
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch(clearCartError());
  }, [dispatch]);

  return {
    ...cart,
    fetchCartItems,
    addToCart,
    updateQuantity,
    removeItem,
    clearError,
  };
};