import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';

interface LikeButtonProps {
  productId: string;
  productName: string;
  category: string;
  initialLikes?: number;
  isLiked?: boolean;
  onLikeChange?: (productId: string, isLiked: boolean, newCount: number) => void;
  size?: 'sm' | 'md' | 'lg';
  showCount?: boolean;
}

const LikeButton: React.FC<LikeButtonProps> = ({
  productId,
  productName,
  category,
  initialLikes = 0,
  isLiked = false,
  onLikeChange,
  size = 'md',
  showCount = true
}) => {
  const [liked, setLiked] = useState(isLiked);
  const [loading, setLoading] = useState(false);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [currentLikes, setCurrentLikes] = useState(initialLikes);

  useEffect(() => {
    // Get user token
    const token = localStorage.getItem('userInfo')
      ? JSON.parse(localStorage.getItem('userInfo') || '{}').token
      : null;
    setUserToken(token);

    // Load user's like status if logged in
    if (token) {
      checkLikeStatus(token);
    }
  }, [productId]);

  useEffect(() => {
    // Update current likes when initialLikes prop changes
    setCurrentLikes(initialLikes);
  }, [initialLikes]);

  const checkLikeStatus = async (token: string) => {
    try {
      const response = await fetch('/api/product-interest/my-interests', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const userLikes = data.interests || [];
        const isProductLiked = userLikes.some((interest: any) =>
          interest.product?.name === productName ||
          interest.product === productId
        );
        setLiked(isProductLiked);
      }
    } catch (error) {
      console.error('Error checking like status:', error);
    }
  };

  const handleLike = async () => {
    if (!userToken) {
      // Redirect to auth if not logged in
      window.location.href = '/auth';
      return;
    }

    if (loading) return;

    setLoading(true);
    const wasLiked = liked;
    const newLikedState = !wasLiked;

    // Optimistic update
    setLiked(newLikedState);

    try {
      if (wasLiked) {
        // Unlike the product - remove from interests
        const response = await fetch(`/api/product-interest/${productId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${userToken}`
          }
        });

        if (response.ok) {
          // Update local count - decrease by 1
          const newCount = Math.max(0, currentLikes - 1);
          setCurrentLikes(newCount);

          // Update localStorage to persist the change
          const storedLikes = JSON.parse(localStorage.getItem('productLikes') || '[]');
          const updatedLikes = storedLikes.filter((id: string) => id !== productId);
          localStorage.setItem('productLikes', JSON.stringify(updatedLikes));

          // Notify parent component
          if (onLikeChange) {
            onLikeChange(productId, newLikedState, newCount);
          }
        } else {
          throw new Error('Failed to unlike product');
        }
      } else {
        // Like the product - add to interests
        const response = await fetch('/api/product-interest/log', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${userToken}`
          },
          body: JSON.stringify({
            product: productId,
            category,
            source: 'Platform'
          })
        });

        if (response.ok) {
          const data = await response.json();
          
          // Update local count - increase by 1
          const newCount = currentLikes + 1;
          setCurrentLikes(newCount);

          // Update localStorage to persist the change
          const storedLikes = JSON.parse(localStorage.getItem('productLikes') || '[]');
          if (!storedLikes.includes(productId)) {
            storedLikes.push(productId);
            localStorage.setItem('productLikes', JSON.stringify(storedLikes));
          }

          // Create like notification if product owner exists
          if (data.productOwnerId && data.productOwnerId !== JSON.parse(localStorage.getItem('userInfo') || '{}')._id) {
            try {
              await fetch('/api/notifications/like', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${userToken}`
                },
                body: JSON.stringify({
                  productId,
                  productOwnerId: data.productOwnerId
                })
              });
            } catch (notifError) {
              console.error('Error creating like notification:', notifError);
            }
          }

          // Notify parent component
          if (onLikeChange) {
            onLikeChange(productId, newLikedState, newCount);
          }
        } else {
          throw new Error('Failed to like product');
        }
      }
    } catch (error) {
      console.error('Error updating like:', error);
      // Revert optimistic update on error
      setLiked(wasLiked);
    } finally {
      setLoading(false);
    }
  };

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24
  };

  return (
    <button
      onClick={handleLike}
      disabled={loading}
      className={`
        ${sizeClasses[size]}
        flex items-center justify-center rounded-full transition-all duration-200
        ${liked
          ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg'
          : 'bg-gray-200 hover:bg-gray-300 text-gray-600 hover:text-red-500'
        }
        ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        group
      `}
      title={liked ? 'Unlike this product' : 'Like this product'}
    >
      <Heart
        size={iconSizes[size]}
        className={`transition-all duration-200 ${
          liked
            ? 'fill-current text-white'
            : 'group-hover:fill-current group-hover:text-red-500'
        }`}
      />
      {showCount && (
        <span className={`ml-1 text-xs font-medium ${liked ? 'text-white' : 'text-gray-600'}`}>
          {currentLikes}
        </span>
      )}
    </button>
  );
};

export default LikeButton;