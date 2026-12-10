export type AppSection = 'feed' | 'reels' | 'friends' | 'marketplace' | 'profile';

export type PostKind = 'photo' | 'reel' | 'video' | 'seeri';

export interface UserProfile {
  uid: string;
  displayName: string;
  handle: string;
  bio: string;
  location: string;
  avatarUrl: string;
  coverAccent: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  visibility: 'public';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  kind: PostKind;
  seriesTitle: string;
  caption: string;
  location: string;
  mediaUrl: string;
  aspectRatio: '1:1' | '4:3' | '9:16';
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isMemory: boolean;
  memoryDateLabel: string;
  visibility: 'public';
  createdAtLabel?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PostComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAtLabel?: string;
  createdAt?: unknown;
}

export interface Story {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  caption: string;
  location: string;
  mediaUrl: string;
  likesCount: number;
  visibility: 'public';
  createdAtLabel?: string;
  createdAt?: unknown;
}

export type MarketplaceCategory = 'Ceramics' | 'Leather' | 'Tech' | 'Fashion' | 'Art';

export interface MarketplaceItem {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerHandle: string;
  sellerAvatar: string;
  title: string;
  description: string;
  priceUsd: number;
  location: string;
  category: MarketplaceCategory;
  imageUrl: string;
  ratingAvg: number;
  reviewsCount: number;
  visibility: 'public';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MarketplaceReview {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar: string;
  rating: number;
  comment: string;
  createdAtLabel?: string;
  createdAt?: unknown;
}

export interface MarketplaceOrder {
  id: string;
  buyerId: string;
  itemId: string;
  itemTitle: string;
  sellerId: string;
  amountUsd: number;
  paymentMethod: 'Google Pay';
  status: 'paid';
  createdAtLabel?: string;
  createdAt?: unknown;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  actorAvatar: string;
  type: 'like' | 'comment' | 'follow' | 'review' | 'order' | 'story';
  message: string;
  targetId: string;
  isRead: boolean;
  createdAtLabel?: string;
  createdAt?: unknown;
}

export interface FollowEdge {
  followerId: string;
  targetUserId: string;
  targetName: string;
  targetHandle: string;
  targetAvatar: string;
  createdAt?: unknown;
}
