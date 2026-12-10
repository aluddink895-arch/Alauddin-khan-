import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Bell, Download, LogIn, Moon, Sun, WifiOff } from 'lucide-react';
import { AddMediaModal, ComposerMode } from './components/AddMediaModal';
import { BottomNav } from './components/BottomNav';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FeedView } from './components/FeedView';
import { FriendsView } from './components/FriendsView';
import { MarketplaceView } from './components/MarketplaceView';
import { NotificationsModal } from './components/NotificationsModal';
import { PlayStoreInstallModal } from './components/PlayStoreInstallModal';
import { ProfileView } from './components/ProfileView';
import { ReelsView } from './components/ReelsView';
import { TopBar } from './components/TopBar';
import {
  AVATAR_PRESETS,
  STARTER_COMMENTS,
  STARTER_MARKETPLACE,
  STARTER_NOTIFICATIONS,
  STARTER_POSTS,
  STARTER_REVIEWS,
  STARTER_STORIES,
  STARTER_USERS,
} from './data/starterData';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import {
  AppSection,
  MarketplaceCategory,
  MarketplaceItem,
  MarketplaceOrder,
  MarketplaceReview,
  NotificationItem,
  Post,
  PostComment,
  PostKind,
  Story,
  UserProfile,
} from './types';

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function getSeconds(ts: unknown): number {
  if (ts && typeof ts === 'object' && 'seconds' in ts && typeof (ts as { seconds: number }).seconds === 'number') {
    return (ts as { seconds: number }).seconds;
  }
  return 0;
}

const GUEST_PROFILE: UserProfile = {
  uid: 'guest_sultagram',
  displayName: 'Sultan Explorer',
  handle: 'sultan.explorer',
  bio: 'Capturing city rooftops, evening markets, Seeri reels, and local craft memories.',
  location: 'Istanbul, Turkey',
  avatarUrl: AVATAR_PRESETS[0],
  coverAccent: '#D94E28',
  followersCount: 128,
  followingCount: 3,
  postsCount: 2,
  visibility: 'public',
};

function SultagramShell() {
  const [activeSection, setActiveSection] = useState<AppSection>('feed');
  const [darkMode, setDarkMode] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [currentProfile, setCurrentProfile] = useState<UserProfile>(GUEST_PROFILE);

  const [firestorePosts, setFirestorePosts] = useState<Post[]>([]);
  const [localPosts, setLocalPosts] = useState<Post[]>(STARTER_POSTS);
  const [firestoreStories, setFirestoreStories] = useState<Story[]>([]);
  const [localStories, setLocalStories] = useState<Story[]>(STARTER_STORIES);
  const [firestoreUsers, setFirestoreUsers] = useState<UserProfile[]>([]);
  const [firestoreMarket, setFirestoreMarket] = useState<MarketplaceItem[]>([]);
  const [localMarket, setLocalMarket] = useState<MarketplaceItem[]>(STARTER_MARKETPLACE);

  const [commentsByPost, setCommentsByPost] = useState<Record<string, PostComment[]>>(STARTER_COMMENTS);
  const [reviewsByItem, setReviewsByItem] = useState<Record<string, MarketplaceReview[]>>(STARTER_REVIEWS);
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());
  const [followingIds, setFollowingIds] = useState<Set<string>>(
    new Set(['creator_sultan_01', 'creator_sultan_02'])
  );
  const [savedMemoryIds, setSavedMemoryIds] = useState<Set<string>>(new Set(['post_01', 'post_04']));
  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>(STARTER_NOTIFICATIONS);

  const [selectedLocation, setSelectedLocation] = useState('All');
  const [activeReelPostId, setActiveReelPostId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addModalMode, setAddModalMode] = useState<ComposerMode>('photo');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 2800);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Auth listener & user provisioning
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        setCurrentProfile(GUEST_PROFILE);
        return;
      }

      const userPath = `users/${user.uid}`;
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          setCurrentProfile(snap.data() as UserProfile);
        } else {
          const safeHandle =
            (user.email?.split('@')[0] || 'sultan')
              .replace(/[^a-zA-Z0-9_.]/g, '')
              .slice(0, 28) || 'sultan.user';
          const newProfile: UserProfile = {
            uid: user.uid,
            displayName: (user.displayName || 'Sultagram Creator').slice(0, 60),
            handle: safeHandle,
            bio: 'Sharing location stories, Reels, Seeri episodes, and local Marketplace finds.',
            location: 'Istanbul, Turkey',
            avatarUrl: user.photoURL && user.photoURL.length < 250000 ? user.photoURL : AVATAR_PRESETS[0],
            coverAccent: '#D94E28',
            followersCount: 0,
            followingCount: 0,
            postsCount: 0,
            visibility: 'public',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'users', user.uid), newProfile);
          await setDoc(doc(db, 'users', user.uid, 'private', 'info'), {
            uid: user.uid,
            email: user.email || '',
            playStoreInstalled: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setCurrentProfile({ ...newProfile, createdAt: null, updatedAt: null });
        }

        // Load following edges
        const followSnap = await getDocs(
          query(
            collection(db, 'users', user.uid, 'following'),
            where('followerId', '==', user.uid),
            limit(100)
          )
        );
        if (!followSnap.empty) {
          setFollowingIds(new Set(followSnap.docs.map((d) => d.id)));
        }

        // Load user orders
        const ordersSnap = await getDocs(
          query(collection(db, 'orders'), where('buyerId', '==', user.uid), limit(30))
        );
        setOrders(
          ordersSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<MarketplaceOrder, 'id'>) }))
            .sort((a, b) => getSeconds(b.createdAt) - getSeconds(a.createdAt))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, userPath);
      }
    });
    return unsub;
  }, []);

  // Load public social collections once (plus refresh on auth change)
  useEffect(() => {
    let active = true;
    async function loadPublicCollections() {
      try {
        const [postsSnap, storiesSnap, marketSnap, usersSnap] = await Promise.all([
          getDocs(query(collection(db, 'posts'), where('visibility', '==', 'public'), limit(40))),
          getDocs(query(collection(db, 'stories'), where('visibility', '==', 'public'), limit(30))),
          getDocs(query(collection(db, 'marketplaceItems'), where('visibility', '==', 'public'), limit(30))),
          getDocs(query(collection(db, 'users'), where('visibility', '==', 'public'), limit(30))),
        ]);
        if (!active) return;

        setFirestorePosts(
          postsSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Post, 'id'>) }))
            .sort((a, b) => getSeconds(b.createdAt) - getSeconds(a.createdAt))
        );
        setFirestoreStories(
          storiesSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Story, 'id'>) }))
            .sort((a, b) => getSeconds(b.createdAt) - getSeconds(a.createdAt))
        );
        setFirestoreMarket(
          marketSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<MarketplaceItem, 'id'>) }))
            .sort((a, b) => getSeconds(b.createdAt) - getSeconds(a.createdAt))
        );
        setFirestoreUsers(usersSnap.docs.map((d) => d.data() as UserProfile));
      } catch (err) {
        console.warn('Initial public fetch skipped or pending:', err);
      }
    }
    loadPublicCollections();
    return () => {
      active = false;
    };
  }, [firebaseUser?.uid]);

  // Live notifications listener when signed in
  useEffect(() => {
    if (!authReady || !firebaseUser?.uid) return;
    const path = 'notifications';
    const q = query(
      collection(db, path),
      where('recipientId', '==', firebaseUser.uid),
      limit(40)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) return;
        const docs = snapshot.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationItem, 'id'>) }))
          .sort((a, b) => getSeconds(b.createdAt) - getSeconds(a.createdAt));
        setNotifications(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, [authReady, firebaseUser?.uid]);

  // Merged datasets (Firestore first, then curated starter items)
  const mergedPosts = useMemo(() => {
    const fsIds = new Set(firestorePosts.map((p) => p.id));
    return [...firestorePosts, ...localPosts.filter((p) => !fsIds.has(p.id))];
  }, [firestorePosts, localPosts]);

  const mergedStories = useMemo(() => {
    const fsIds = new Set(firestoreStories.map((s) => s.id));
    return [...firestoreStories, ...localStories.filter((s) => !fsIds.has(s.id))];
  }, [firestoreStories, localStories]);

  const mergedUsers = useMemo(() => {
    const fsIds = new Set(firestoreUsers.map((u) => u.uid));
    return [...firestoreUsers, ...STARTER_USERS.filter((u) => !fsIds.has(u.uid))];
  }, [firestoreUsers]);

  const mergedMarket = useMemo(() => {
    const fsIds = new Set(firestoreMarket.map((m) => m.id));
    return [...firestoreMarket, ...localMarket.filter((m) => !fsIds.has(m.id))];
  }, [firestoreMarket, localMarket]);

  const followingUsers = useMemo(
    () => mergedUsers.filter((u) => followingIds.has(u.uid)),
    [mergedUsers, followingIds]
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in to Sultagram');
    } catch (err) {
      console.error('Sign-in cancelled or failed:', err);
      showToast('Sign-in cancelled');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Signed out');
  };

  const openAddModal = (mode: ComposerMode = 'photo') => {
    setAddModalMode(mode);
    setIsAddModalOpen(true);
  };

  const handlePublishPost = async (payload: {
    kind: PostKind;
    caption: string;
    location: string;
    seriesTitle: string;
    mediaUrl: string;
    aspectRatio: '1:1' | '4:3' | '9:16';
    isMemory: boolean;
    memoryDateLabel: string;
  }) => {
    const postId = makeId('post');
    const newPost: Post = {
      id: postId,
      authorId: currentProfile.uid,
      authorName: currentProfile.displayName,
      authorHandle: currentProfile.handle,
      authorAvatar: currentProfile.avatarUrl,
      kind: payload.kind,
      seriesTitle: payload.seriesTitle,
      caption: payload.caption,
      location: payload.location,
      mediaUrl: payload.mediaUrl,
      aspectRatio: payload.aspectRatio,
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      isMemory: payload.isMemory,
      memoryDateLabel: payload.memoryDateLabel,
      visibility: 'public',
      createdAtLabel: 'Just now',
    };

    if (firebaseUser) {
      const path = `posts/${postId}`;
      try {
        await setDoc(doc(db, 'posts', postId), {
          authorId: firebaseUser.uid,
          authorName: currentProfile.displayName.slice(0, 60),
          authorHandle: currentProfile.handle.slice(0, 40),
          authorAvatar: currentProfile.avatarUrl,
          kind: payload.kind,
          seriesTitle: payload.seriesTitle.slice(0, 80),
          caption: payload.caption.slice(0, 1000),
          location: payload.location.slice(0, 100),
          mediaUrl: payload.mediaUrl,
          aspectRatio: payload.aspectRatio,
          likesCount: 0,
          commentsCount: 0,
          sharesCount: 0,
          isMemory: payload.isMemory,
          memoryDateLabel: payload.memoryDateLabel.slice(0, 40),
          visibility: 'public',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setFirestorePosts((prev) => [newPost, ...prev]);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    } else {
      setLocalPosts((prev) => [newPost, ...prev]);
    }
    showToast('Published to Sultagram');
  };

  const handlePublishStory = async (payload: {
    caption: string;
    location: string;
    mediaUrl: string;
  }) => {
    const storyId = makeId('story');
    const newStory: Story = {
      id: storyId,
      authorId: currentProfile.uid,
      authorName: currentProfile.displayName,
      authorHandle: currentProfile.handle,
      authorAvatar: currentProfile.avatarUrl,
      caption: payload.caption,
      location: payload.location,
      mediaUrl: payload.mediaUrl,
      likesCount: 0,
      visibility: 'public',
      createdAtLabel: 'Just now',
    };

    if (firebaseUser) {
      const path = `stories/${storyId}`;
      try {
        await setDoc(doc(db, 'stories', storyId), {
          authorId: firebaseUser.uid,
          authorName: currentProfile.displayName.slice(0, 60),
          authorHandle: currentProfile.handle.slice(0, 40),
          authorAvatar: currentProfile.avatarUrl,
          caption: payload.caption.slice(0, 220),
          location: payload.location.slice(0, 80),
          mediaUrl: payload.mediaUrl,
          likesCount: 0,
          visibility: 'public',
          createdAt: serverTimestamp(),
        });
        setFirestoreStories((prev) => [newStory, ...prev]);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    } else {
      setLocalStories((prev) => [newStory, ...prev]);
    }
    showToast('Added to Storey');
  };

  const handlePublishMarketplace = async (payload: {
    title: string;
    description: string;
    priceUsd: number;
    location: string;
    category: MarketplaceCategory;
    imageUrl: string;
  }) => {
    const itemId = makeId('market');
    const newItem: MarketplaceItem = {
      id: itemId,
      sellerId: currentProfile.uid,
      sellerName: currentProfile.displayName,
      sellerHandle: currentProfile.handle,
      sellerAvatar: currentProfile.avatarUrl,
      title: payload.title,
      description: payload.description,
      priceUsd: payload.priceUsd,
      location: payload.location,
      category: payload.category,
      imageUrl: payload.imageUrl,
      ratingAvg: 5.0,
      reviewsCount: 0,
      visibility: 'public',
    };

    if (firebaseUser) {
      const path = `marketplaceItems/${itemId}`;
      try {
        await setDoc(doc(db, 'marketplaceItems', itemId), {
          sellerId: firebaseUser.uid,
          sellerName: currentProfile.displayName.slice(0, 60),
          sellerHandle: currentProfile.handle.slice(0, 40),
          sellerAvatar: currentProfile.avatarUrl,
          title: payload.title.slice(0, 90),
          description: payload.description.slice(0, 600),
          priceUsd: payload.priceUsd,
          location: payload.location.slice(0, 100),
          category: payload.category,
          imageUrl: payload.imageUrl,
          ratingAvg: 5.0,
          reviewsCount: 0,
          visibility: 'public',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setFirestoreMarket((prev) => [newItem, ...prev]);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    } else {
      setLocalMarket((prev) => [newItem, ...prev]);
    }
    setActiveSection('marketplace');
    showToast('Listed on Marketplace');
  };

  const handleToggleLikePost = async (post: Post) => {
    const currentlyLiked = likedPostIds.has(post.id);
    const delta = currentlyLiked ? -1 : 1;

    setLikedPostIds((prev) => {
      const next = new Set(prev);
      if (currentlyLiked) next.delete(post.id);
      else next.add(post.id);
      return next;
    });

    const updateList = (list: Post[]) =>
      list.map((p) => (p.id === post.id ? { ...p, likesCount: Math.max(0, p.likesCount + delta) } : p));
    setLocalPosts(updateList);
    setFirestorePosts(updateList);

    const isFirestoreDoc = firestorePosts.some((p) => p.id === post.id);
    if (firebaseUser && isFirestoreDoc) {
      const path = `posts/${post.id}`;
      try {
        const batch = writeBatch(db);
        const likeRef = doc(db, 'posts', post.id, 'likes', firebaseUser.uid);
        if (currentlyLiked) {
          batch.delete(likeRef);
        } else {
          batch.set(likeRef, {
            uid: firebaseUser.uid,
            postId: post.id,
            createdAt: serverTimestamp(),
          });
        }
        batch.update(doc(db, 'posts', post.id), {
          likesCount: Math.max(0, post.likesCount + delta),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
  };

  const handleAddComment = async (post: Post, text: string) => {
    const commentId = makeId('comment');
    const newComment: PostComment = {
      id: commentId,
      authorId: currentProfile.uid,
      authorName: currentProfile.displayName,
      authorAvatar: currentProfile.avatarUrl,
      text,
      createdAtLabel: 'Just now',
    };

    setCommentsByPost((prev) => ({
      ...prev,
      [post.id]: [...(prev[post.id] || []), newComment],
    }));

    const updateList = (list: Post[]) =>
      list.map((p) => (p.id === post.id ? { ...p, commentsCount: p.commentsCount + 1 } : p));
    setLocalPosts(updateList);
    setFirestorePosts(updateList);

    const isFirestoreDoc = firestorePosts.some((p) => p.id === post.id);
    if (firebaseUser && isFirestoreDoc) {
      const path = `posts/${post.id}/comments/${commentId}`;
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'posts', post.id, 'comments', commentId), {
          authorId: firebaseUser.uid,
          authorName: currentProfile.displayName.slice(0, 60),
          authorAvatar: currentProfile.avatarUrl,
          text: text.slice(0, 400),
          createdAt: serverTimestamp(),
        });
        batch.update(doc(db, 'posts', post.id), {
          commentsCount: increment(1),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
  };

  const handleSharePost = async (post: Post) => {
    const updateList = (list: Post[]) =>
      list.map((p) => (p.id === post.id ? { ...p, sharesCount: p.sharesCount + 1 } : p));
    setLocalPosts(updateList);
    setFirestorePosts(updateList);

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Sultagram · ${post.authorName}`,
          text: `${post.caption} (${post.location})`,
          url: window.location.href,
        });
      } catch {
        // user dismissed native share sheet
      }
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${post.authorName} in ${post.location}: ${post.caption}`).catch(() => {});
    }

    const isFirestoreDoc = firestorePosts.some((p) => p.id === post.id);
    if (firebaseUser && isFirestoreDoc) {
      try {
        await updateDoc(doc(db, 'posts', post.id), {
          sharesCount: increment(1),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `posts/${post.id}`);
      }
    }
  };

  const handleToggleFollow = async (target: UserProfile) => {
    const currentlyFollowing = followingIds.has(target.uid);
    setFollowingIds((prev) => {
      const next = new Set(prev);
      if (currentlyFollowing) next.delete(target.uid);
      else next.add(target.uid);
      return next;
    });

    if (firebaseUser) {
      const path = `users/${firebaseUser.uid}/following/${target.uid}`;
      try {
        if (currentlyFollowing) {
          await deleteDoc(doc(db, 'users', firebaseUser.uid, 'following', target.uid));
        } else {
          await setDoc(doc(db, 'users', firebaseUser.uid, 'following', target.uid), {
            followerId: firebaseUser.uid,
            targetUserId: target.uid,
            targetName: target.displayName.slice(0, 60),
            targetHandle: target.handle.slice(0, 40),
            targetAvatar: target.avatarUrl,
            createdAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
    showToast(currentlyFollowing ? `Unfollowed ${target.displayName}` : `Following ${target.displayName}`);
  };

  const handleToggleMemory = (post: Post) => {
    setSavedMemoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(post.id)) {
        next.delete(post.id);
        showToast('Removed from Memory');
      } else {
        next.add(post.id);
        showToast('Saved to Profile Memory');
      }
      return next;
    });
  };

  const handleLikeStory = async (story: Story) => {
    const updateStories = (list: Story[]) =>
      list.map((s) => (s.id === story.id ? { ...s, likesCount: s.likesCount + 1 } : s));
    setLocalStories(updateStories);
    setFirestoreStories(updateStories);

    const isFirestoreDoc = firestoreStories.some((s) => s.id === story.id);
    if (firebaseUser && isFirestoreDoc) {
      try {
        await updateDoc(doc(db, 'stories', story.id), {
          likesCount: increment(1),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `stories/${story.id}`);
      }
    }
  };

  const handleAddReview = async (item: MarketplaceItem, rating: number, comment: string) => {
    const reviewId = makeId('rev');
    const newReview: MarketplaceReview = {
      id: reviewId,
      reviewerId: currentProfile.uid,
      reviewerName: currentProfile.displayName,
      reviewerAvatar: currentProfile.avatarUrl,
      rating,
      comment,
      createdAtLabel: 'Just now',
    };

    const existingReviews = reviewsByItem[item.id] || [];
    const nextReviews = [newReview, ...existingReviews];
    const nextAvg =
      Math.round((nextReviews.reduce((acc, r) => acc + r.rating, 0) / nextReviews.length) * 10) / 10;

    setReviewsByItem((prev) => ({
      ...prev,
      [item.id]: nextReviews,
    }));

    const updateMarket = (list: MarketplaceItem[]) =>
      list.map((m) =>
        m.id === item.id ? { ...m, reviewsCount: m.reviewsCount + 1, ratingAvg: nextAvg } : m
      );
    setLocalMarket(updateMarket);
    setFirestoreMarket(updateMarket);

    const isFirestoreDoc = firestoreMarket.some((m) => m.id === item.id);
    if (firebaseUser && isFirestoreDoc) {
      const path = `marketplaceItems/${item.id}/reviews/${reviewId}`;
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'marketplaceItems', item.id, 'reviews', reviewId), {
          reviewerId: firebaseUser.uid,
          reviewerName: currentProfile.displayName.slice(0, 60),
          reviewerAvatar: currentProfile.avatarUrl,
          rating,
          comment: comment.slice(0, 400),
          createdAt: serverTimestamp(),
        });
        batch.update(doc(db, 'marketplaceItems', item.id), {
          reviewsCount: increment(1),
          ratingAvg: nextAvg,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
    showToast('Review submitted');
  };

  const handleCheckoutGooglePay = async (item: MarketplaceItem) => {
    const orderId = makeId('order');
    const newOrder: MarketplaceOrder = {
      id: orderId,
      buyerId: currentProfile.uid,
      itemId: item.id,
      itemTitle: item.title,
      sellerId: item.sellerId,
      amountUsd: item.priceUsd,
      paymentMethod: 'Google Pay',
      status: 'paid',
      createdAtLabel: 'Just now',
    };

    setOrders((prev) => [newOrder, ...prev]);

    if (firebaseUser) {
      const path = `orders/${orderId}`;
      try {
        await setDoc(doc(db, 'orders', orderId), {
          buyerId: firebaseUser.uid,
          itemId: item.id,
          itemTitle: item.title.slice(0, 90),
          sellerId: item.sellerId,
          amountUsd: item.priceUsd,
          paymentMethod: 'Google Pay',
          status: 'paid',
          createdAt: serverTimestamp(),
        });

        const notifId = makeId('notif');
        await setDoc(doc(db, 'notifications', notifId), {
          recipientId: firebaseUser.uid,
          actorId: firebaseUser.uid,
          actorName: currentProfile.displayName.slice(0, 60),
          actorAvatar: currentProfile.avatarUrl,
          type: 'order',
          message: `paid $${item.priceUsd} via Google Pay for ${item.title}.`,
          targetId: item.id,
          isRead: false,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
  };

  const handleSaveProfile = async (updates: Partial<UserProfile>) => {
    const updated = { ...currentProfile, ...updates };
    setCurrentProfile(updated);

    if (firebaseUser) {
      const path = `users/${firebaseUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          displayName: updated.displayName.slice(0, 60),
          handle: updated.handle.slice(0, 40),
          bio: updated.bio.slice(0, 240),
          location: updated.location.slice(0, 80),
          avatarUrl: updated.avatarUrl,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
    showToast('Profile updated');
  };

  const handleMarkPlayStoreInstalled = async () => {
    if (firebaseUser) {
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid, 'private', 'info'), {
          playStoreInstalled: true,
          updatedAt: serverTimestamp(),
        });
      } catch {
        // optional private flag
      }
    }
    showToast('Sultagram app installed');
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (firebaseUser) {
      const unread = notifications.filter((n) => !n.isRead && n.recipientId === firebaseUser.uid);
      for (const n of unread) {
        try {
          await updateDoc(doc(db, 'notifications', n.id), { isRead: true });
        } catch {
          // ignore local starter notifications
        }
      }
    }
  };

  const handleMarkOneRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    const target = notifications.find((n) => n.id === id);
    if (firebaseUser && target && target.recipientId === firebaseUser.uid) {
      try {
        await updateDoc(doc(db, 'notifications', id), { isRead: true });
      } catch {
        // ignore starter notification
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] dark:bg-[#111110] text-[#141413] dark:text-[#F5F3EF] pb-20 md:pb-10">
      <TopBar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onOpenAddModal={() => openAddModal('photo')}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-5">
        {/* Compact Workspace Utility Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E7E5E1] dark:border-[#262522]">
          <div className="flex items-center gap-2 text-xs text-[#6A665F] dark:text-[#9A958C]">
            <span>{currentProfile.location}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{mergedPosts.length} stories &amp; reels</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setIsNotificationsOpen(true)}
              aria-label="Open notifications"
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F3F1ED] dark:hover:bg-[#242320] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Bell className="w-4 h-4 text-[#D94E28]" />
              <span>Notifications</span>
              {unreadNotificationsCount > 0 && (
                <span className="font-mono-num font-bold text-[#D94E28]">
                  ({unreadNotificationsCount})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsInstallModalOpen(true)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F3F1ED] dark:hover:bg-[#242320] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#0F766E]" />
              <span>Play Store / Install</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              className="min-h-[38px] min-w-[38px] px-2.5 rounded-xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] inline-flex items-center justify-center hover:bg-[#F3F1ED] dark:hover:bg-[#242320] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {firebaseUser ? (
              <button
                type="button"
                onClick={() => setActiveSection('profile')}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#141413] dark:bg-[#F5F3EF] text-white dark:text-[#141413] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>{currentProfile.displayName.split(' ')[0]}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#141413] dark:bg-[#F5F3EF] text-white dark:text-[#141413] text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Active Section */}
        {activeSection === 'feed' && (
          <FeedView
            posts={mergedPosts}
            stories={mergedStories}
            commentsByPost={commentsByPost}
            likedPostIds={likedPostIds}
            followingIds={followingIds}
            savedMemoryIds={savedMemoryIds}
            suggestedUsers={mergedUsers}
            currentUserId={firebaseUser?.uid || null}
            selectedLocation={selectedLocation}
            onSelectLocation={setSelectedLocation}
            onToggleLikePost={handleToggleLikePost}
            onAddComment={handleAddComment}
            onSharePost={handleSharePost}
            onToggleFollow={handleToggleFollow}
            onToggleMemory={handleToggleMemory}
            onLikeStory={handleLikeStory}
            onOpenAddModal={(mode) => openAddModal(mode || 'photo')}
            onOpenInstallModal={() => setIsInstallModalOpen(true)}
            onOpenReelsAt={(postId) => {
              setActiveReelPostId(postId);
              setActiveSection('reels');
            }}
            onOpenMarketplace={() => setActiveSection('marketplace')}
          />
        )}

        {activeSection === 'reels' && (
          <ReelsView
            posts={mergedPosts}
            initialPostId={activeReelPostId}
            commentsByPost={commentsByPost}
            likedPostIds={likedPostIds}
            followingIds={followingIds}
            suggestedUsers={mergedUsers}
            currentUserId={firebaseUser?.uid || null}
            onToggleLikePost={handleToggleLikePost}
            onAddComment={handleAddComment}
            onSharePost={handleSharePost}
            onToggleFollow={handleToggleFollow}
            onOpenAddModal={(mode) => openAddModal(mode || 'reel')}
          />
        )}

        {activeSection === 'friends' && (
          <FriendsView
            users={mergedUsers}
            posts={mergedPosts}
            followingIds={followingIds}
            currentUserId={firebaseUser?.uid || null}
            onToggleFollow={handleToggleFollow}
            onSelectLocationAndGoFeed={(loc) => {
              setSelectedLocation(loc);
              setActiveSection('feed');
            }}
          />
        )}

        {activeSection === 'marketplace' && (
          <MarketplaceView
            items={mergedMarket}
            reviewsByItem={reviewsByItem}
            onAddReview={handleAddReview}
            onCheckoutGooglePay={handleCheckoutGooglePay}
            onOpenListModal={() => openAddModal('marketplace')}
          />
        )}

        {activeSection === 'profile' && (
          <ProfileView
            profile={currentProfile}
            isSignedIn={!!firebaseUser}
            posts={mergedPosts}
            followingUsers={followingUsers}
            savedMemoryIds={savedMemoryIds}
            orders={orders}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onSaveProfile={handleSaveProfile}
            onOpenReelsAt={(postId) => {
              setActiveReelPostId(postId);
              setActiveSection('reels');
            }}
            onOpenInstallModal={() => setIsInstallModalOpen(true)}
            onOpenAddModal={(mode) => openAddModal(mode || 'photo')}
          />
        )}
      </main>

      <BottomNav activeSection={activeSection} onNavigate={setActiveSection} />

      <AddMediaModal
        isOpen={isAddModalOpen}
        initialMode={addModalMode}
        onClose={() => setIsAddModalOpen(false)}
        onPublishPost={handlePublishPost}
        onPublishStory={handlePublishStory}
        onPublishMarketplace={handlePublishMarketplace}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
        onMarkOneRead={handleMarkOneRead}
      />

      <PlayStoreInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onTriggerNativeInstall={install}
        onMarkPlayStoreInstalled={handleMarkPlayStoreInstalled}
      />

      {!isOnline && (
        <div className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
          <WifiOff className="w-4 h-4" />
          <span>Offline Mode — Cached feed active</span>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 rounded-xl bg-[#141413] dark:bg-[#F5F3EF] text-white dark:text-[#141413] px-4 py-2.5 text-xs font-semibold shadow-lg">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SultagramShell />
    </ErrorBoundary>
  );
}
