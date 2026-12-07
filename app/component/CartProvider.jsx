'use client'

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

const CartContext = createContext()

export const useCart = () => {
  return useContext(CartContext)
}

const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [isEngineer, setIsEngineer] = useState(false)

  // 1. Load Cart and check if user is an Engineer
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('tem-tech-cart')
      if (savedCart) {
        setCartItems(JSON.parse(savedCart))
      }

      // Check if user is an engineer to calculate correct totals
      const sessionRaw = sessionStorage.getItem('temtech_session')
      if (sessionRaw) {
        const session = JSON.parse(sessionRaw)
        if (session.roles && session.roles.includes('engineer')) {
          setIsEngineer(true)
        }
      }

    } catch (error) {
      console.error('Unable to load saved cart:', error)
    } finally {
      setIsLoaded(true)
    }
  }, [])

  // 2. Save Cart to LocalStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('tem-tech-cart', JSON.stringify(cartItems))
    }
  }, [cartItems, isLoaded])

  const addToCart = (product, quantity = 1) => {
    setCartItems((currentItems) => {
      // 🔥 FIX: Use product.id instead of product.slug
      const existingItem = currentItems.find(
        (item) => item.id === product.id
      )

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }

      return [...currentItems, { ...product, quantity }]
    })
  }

  const removeFromCart = (id) => {
    setCartItems((currentItems) =>
      // 🔥 FIX: Use id
      currentItems.filter((item) => item.id !== id)
    )
  }

  const updateQuantity = (id, quantity) => {
    const safeQuantity = Math.max(1, Number(quantity) || 1)

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        // 🔥 FIX: Use id
        item.id === id
          ? { ...item, quantity: safeQuantity }
          : item
      )
    )
  }

  const clearCart = () => {
    setCartItems([])
  }

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // 🔥 FIX: Smart Total Calculation (Engineer vs Customer Price)
  const cartTotal = cartItems.reduce((total, item) => {
    const priceToUse = (isEngineer && item.engineer_price) ? item.engineer_price : item.price
    return total + priceToUse * item.quantity
  }, 0)

  const value = {
    cartItems,
    cartCount,
    cartTotal,
    isLoaded,
    isEngineer, // Added
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export default CartProvider