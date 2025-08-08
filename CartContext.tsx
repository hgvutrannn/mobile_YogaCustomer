import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Alert } from 'react-native';

export interface YogaCourse {
  id: string;
  type: string;
  description: string;
  level: string;
  price: number;
  capacity: number;
  duration: number;
  time: string;
  dayofweek: string;
}

export interface ClassInstance {
  id: string; 
  _course_id: string; 
  date: string;
  teacher: string;
  comment: string;
  courseInfo?: {
    type: string;
    price: number;
    dayofweek: string;
    time: string;
  };
}

interface CartContextType {
  cart: ClassInstance[]; 
  addToCart: (item: ClassInstance) => void;
  clearCart: () => void;
  getCartTotal: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<ClassInstance[]>([]);

  const addToCart = (itemToAdd: ClassInstance) => {
    const isItemInCart = cart.find(item => item.id === itemToAdd.id);
    if (isItemInCart) {
      Alert.alert("Announce", "This class is already in your cart!");
      return;
    }
    setCart(prevCart => [...prevCart, itemToAdd]);
    Alert.alert("Success", `Class in ${itemToAdd.date} added to the cart!`);
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = (): number => {
    return cart.reduce((total, item) => total + (item.courseInfo?.price || 0), 0);
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, clearCart, getCartTotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};