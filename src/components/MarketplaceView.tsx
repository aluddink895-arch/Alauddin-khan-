import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  Plus,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { MarketplaceCategory, MarketplaceItem, MarketplaceReview } from '../types';
import { SafeImage } from './SafeImage';

interface MarketplaceViewProps {
  items: MarketplaceItem[];
  reviewsByItem: Record<string, MarketplaceReview[]>;
  onAddReview: (item: MarketplaceItem, rating: number, comment: string) => Promise<void>;
  onCheckoutGooglePay: (item: MarketplaceItem) => Promise<void>;
  onOpenListModal: () => void;
}

const CATEGORIES: ('All' | MarketplaceCategory)[] = [
  'All',
  'Ceramics',
  'Leather',
  'Art',
  'Fashion',
  'Tech',
];

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  items,
  reviewsByItem,
  onAddReview,
  onCheckoutGooglePay,
  onOpenListModal,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'All' | MarketplaceCategory>('All');
  const [reviewTarget, setReviewTarget] = useState<MarketplaceItem | null>(null);
  const [payTarget, setPayTarget] = useState<MarketplaceItem | null>(null);
  const [ratingInput, setRatingInput] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [payState, setPayState] = useState<'ready' | 'processing' | 'done'>('ready');

  const filteredItems = useMemo(() => {
    if (categoryFilter === 'All') return items;
    return items.filter((item) => item.category === categoryFilter);
  }, [items, categoryFilter]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget || !reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await onAddReview(reviewTarget, ratingInput, reviewComment.trim());
      setReviewComment('');
      setRatingInput(5);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handlePayNow = async () => {
    if (!payTarget) return;
    setPayState('processing');
    try {
      await onCheckoutGooglePay(payTarget);
      setPayState('done');
    } catch {
      setPayState('ready');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141413] dark:text-[#F5F3EF]">
            Sultagram Marketplace
          </h1>
          <p className="text-sm text-[#6A665F] dark:text-[#9A958C]">
            Shop handmade local goods with verified community reviews and instant Google Pay checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenListModal}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D94E28] hover:bg-[#BF411F] text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>List Item</span>
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1 p-1 bg-[#EFECE6] dark:bg-[#1F1E1C] rounded-xl overflow-x-auto no-scrollbar max-w-full w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              categoryFilter === cat
                ? 'bg-white dark:bg-[#2C2A27] text-[#141413] dark:text-[#F5F3EF] shadow-xs'
                : 'text-[#6A665F] dark:text-[#9A958C]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Marketplace Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => {
          const itemReviews = reviewsByItem[item.id] || [];
          const count = Math.max(item.reviewsCount, itemReviews.length);
          return (
            <article
              key={item.id}
              className="rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F3F1ED] dark:bg-[#111110] overflow-hidden">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[#6A665F] dark:text-[#9A958C]">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {item.location}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-base font-bold text-[#141413] dark:text-[#F5F3EF] leading-snug">
                      {item.title}
                    </h2>
                    <span className="font-mono-num text-base font-bold text-[#141413] dark:text-[#F5F3EF] shrink-0">
                      ${item.priceUsd}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#57544F] dark:text-[#A8A49C] line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#EFECE6] dark:border-[#262522]">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <SafeImage
                        src={item.sellerAvatar}
                        alt={item.sellerName}
                        className="w-6 h-6 rounded-full object-cover shrink-0"
                      />
                      <span className="text-[#57544F] dark:text-[#B5B0A6] truncate">
                        {item.sellerName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReviewTarget(item)}
                      className="inline-flex items-center gap-1 font-medium text-[#141413] dark:text-[#F5F3EF] hover:text-[#D94E28] cursor-pointer shrink-0"
                    >
                      <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      <span className="font-mono-num">{item.ratingAvg.toFixed(1)}</span>
                      <span className="text-[#7A756E]">({count} reviews)</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setReviewTarget(item)}
                      className="min-h-[42px] px-3 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] text-xs font-semibold text-[#141413] dark:text-[#F5F3EF] hover:bg-[#F3F1ED] dark:hover:bg-[#242320] transition-colors cursor-pointer"
                    >
                      Reviews
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPayTarget(item);
                        setPayState('ready');
                      }}
                      className="min-h-[42px] px-3 rounded-xl bg-[#141413] dark:bg-[#F5F3EF] text-white dark:text-[#141413] text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5 transition-opacity cursor-pointer whitespace-nowrap"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Google Pay</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Reviews Modal */}
      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#191917] border border-[#E7E5E1] dark:border-[#2A2926] p-6 shadow-2xl space-y-5 max-h-[88vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#141413] dark:text-[#F5F3EF]">
                  Reviews · {reviewTarget.title}
                </h2>
                <p className="text-xs text-[#6A665F] dark:text-[#9A958C]">
                  {reviewTarget.ratingAvg.toFixed(1)} average rating · {reviewTarget.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                aria-label="Close reviews"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-[#F3F1ED] dark:hover:bg-[#242320] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {(reviewsByItem[reviewTarget.id] || []).length === 0 ? (
                <p className="text-sm text-[#6A665F]">No reviews yet. Be the first to review!</p>
              ) : (
                (reviewsByItem[reviewTarget.id] || []).map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-xl bg-[#FAF9F7] dark:bg-[#111110] border border-[#E7E5E1] dark:border-[#262522] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <SafeImage
                          src={rev.reviewerAvatar}
                          alt={rev.reviewerName}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                        <span className="text-xs font-semibold">{rev.reviewerName}</span>
                      </div>
                      <span className="font-mono-num text-xs font-semibold text-[#D94E28]">
                        {rev.rating} ★
                      </span>
                    </div>
                    <p className="text-sm text-[#3F3D39] dark:text-[#D5D1C8]">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-3 pt-3 border-t border-[#E7E5E1] dark:border-[#2A2926]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#141413] dark:text-[#F5F3EF]">
                  Write a Review
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingInput(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= ratingInput
                            ? 'fill-[#F59E0B] text-[#F59E0B]'
                            : 'text-[#C7C2B9] dark:text-[#4A4741]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={2}
                required
                maxLength={400}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share quality, shipping, and craft feedback..."
                className="w-full p-3 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-[#FAF9F7] dark:bg-[#111110] text-sm focus:outline-none focus:ring-2 focus:ring-[#D94E28]"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full min-h-[44px] rounded-xl bg-[#D94E28] hover:bg-[#BF411F] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {submittingReview ? 'Submitting Review...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Google Pay Checkout Sheet */}
      {payTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#191917] border border-[#E7E5E1] dark:border-[#2A2926] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-display text-lg font-bold text-[#141413] dark:text-[#F5F3EF]">
                <CreditCard className="w-5 h-5 text-[#0F766E]" />
                <span>Google Pay</span>
              </div>
              <button
                type="button"
                onClick={() => setPayTarget(null)}
                aria-label="Close Google Pay checkout"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-[#F3F1ED] dark:hover:bg-[#242320] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {payState === 'done' ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 mx-auto text-[#0F766E]" />
                <h3 className="font-display text-lg font-bold text-[#141413] dark:text-[#F5F3EF]">
                  Payment Complete
                </h3>
                <p className="text-sm text-[#57544F] dark:text-[#A8A49C]">
                  Your order for <strong>{payTarget.title}</strong> (${payTarget.priceUsd}) via Google Pay has been saved to your profile receipts.
                </p>
                <button
                  type="button"
                  onClick={() => setPayTarget(null)}
                  className="w-full min-h-[44px] rounded-xl bg-[#141413] dark:bg-[#F5F3EF] text-white dark:text-[#141413] text-sm font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#FAF9F7] dark:bg-[#111110] border border-[#E7E5E1] dark:border-[#262522]">
                  <SafeImage
                    src={payTarget.imageUrl}
                    alt={payTarget.title}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-[#141413] dark:text-[#F5F3EF] truncate">
                      {payTarget.title}
                    </div>
                    <div className="text-xs text-[#6A665F] dark:text-[#9A958C]">
                      Seller: {payTarget.sellerName} · {payTarget.location}
                    </div>
                    <div className="font-mono-num text-sm font-bold text-[#0F766E] mt-1">
                      ${payTarget.priceUsd}.00 USD
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-[#57544F] dark:text-[#B5B0A6]">
                  <div className="flex items-center justify-between py-2 border-b border-[#EFECE6] dark:border-[#262522]">
                    <span>Payment Method</span>
                    <span className="font-semibold text-[#141413] dark:text-[#F5F3EF]">
                      Google Pay · Visa •••• 4821
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#EFECE6] dark:border-[#262522]">
                    <span>Buyer Protection</span>
                    <span className="inline-flex items-center gap-1 text-[#0F766E] font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Verified Escrow
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePayNow}
                  disabled={payState === 'processing'}
                  className="w-full min-h-[48px] rounded-xl bg-[#141413] dark:bg-[#F5F3EF] text-white dark:text-[#141413] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
                >
                  {payState === 'processing'
                    ? 'Processing Google Pay...'
                    : `Pay $${payTarget.priceUsd}.00 with Google Pay`}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
