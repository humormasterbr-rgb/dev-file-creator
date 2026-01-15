import React from 'react';
import { Plus, Minus } from 'lucide-react';
import { Product } from '@/types';
import { useAppContext } from '@/store';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { settings, cart, addToCart, updateCartItem, removeFromCart } = useAppContext();
  const cartItem = cart.find(item => item.product.id === product.id);
  const quantity = cartItem?.quantity || 0;

  return (
    <div className="bg-white rounded-3xl shadow-lg overflow-hidden group hover:shadow-xl transition-all duration-300">
      <div className="relative aspect-square overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {!product.isAvailable && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="bg-gray-900 text-white px-4 py-2 rounded-full text-sm font-bold">
              Indisponível
            </span>
          </div>
        )}
        {product.isFeatured && product.isAvailable && (
          <span 
            className="absolute top-3 left-3 text-white px-3 py-1 rounded-full text-xs font-bold"
            style={{ backgroundColor: settings.primaryColor }}
          >
            ⭐ Destaque
          </span>
        )}
        {product.originalPrice && product.isAvailable && (
          <span className="absolute top-3 right-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold">
            -{Math.round((1 - product.price / product.originalPrice) * 100)}%
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{product.name}</h3>
        <p className="text-gray-500 text-sm mb-3 line-clamp-2">{product.description}</p>
        
        <div className="flex items-center justify-between">
          <div>
            {product.originalPrice && (
              <span className="text-gray-400 text-sm line-through mr-2">
                R$ {product.originalPrice.toFixed(2)}
              </span>
            )}
            <span className="font-black text-lg" style={{ color: settings.primaryColor }}>
              R$ {product.price.toFixed(2)}
            </span>
          </div>

          {product.isAvailable && (
            <div className="flex items-center gap-2">
              {quantity > 0 ? (
                <>
                  <button
                    onClick={() => updateCartItem(product.id, quantity - 1)}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-bold">{quantity}</span>
                  <button
                    onClick={() => addToCart(product)}
                    className="w-8 h-8 rounded-full text-white flex items-center justify-center transition-colors"
                    style={{ backgroundColor: settings.primaryColor }}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => addToCart(product)}
                  className="w-10 h-10 rounded-full text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                  style={{ backgroundColor: settings.primaryColor }}
                >
                  <Plus className="w-5 h-5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
