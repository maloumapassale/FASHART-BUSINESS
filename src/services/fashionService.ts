import { User } from 'firebase/auth';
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
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  FashionCategory,
  FashionComment,
  FashionPost,
  FIELD_LIMITS,
  PublicCreatorProfile,
  validateFashionTopic,
} from '../types/fashion';

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'number') return ts;
  return Date.now();
}

function sanitizeHandle(raw: string, fallbackUid: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, '')
    .slice(0, 28);
  const base = cleaned || `mode_${fallbackUid.slice(0, 6).toLowerCase()}`;
  return base.startsWith('@') ? base : `@${base}`;
}

export async function ensureUserProfile(user: User): Promise<PublicCreatorProfile> {
  const uid = user.uid;
  const privatePath = `users/${uid}`;
  const publicPath = `publicProfiles/${uid}`;
  const displayName = (user.displayName || 'Artiste & Créateur').slice(0, FIELD_LIMITS.displayNameMax);
  const email = (user.email || '').slice(0, 160);

  try {
    const privateRef = doc(db, 'users', uid);
    const privateSnap = await getDoc(privateRef);
    if (!privateSnap.exists()) {
      await setDoc(privateRef, {
        uid,
        email,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }

  try {
    const publicRef = doc(db, 'publicProfiles', uid);
    const publicSnap = await getDoc(publicRef);
    if (!publicSnap.exists()) {
      const handle = sanitizeHandle(
        (user.email ? user.email.split('@')[0] : displayName) || 'atelier',
        uid,
      ).slice(0, FIELD_LIMITS.handleMax);

      await setDoc(publicRef, {
        uid,
        handle,
        displayName,
        bio: 'Créateur sur FASHART BUSINESS · Arts, mode et entrepreneuriat professionnel.',
        styleSignature: 'Art & Business',
        profileStatus: 'Créateur Indépendant',
        isPublic: true,
        followersCount: 0,
        followingCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return {
        uid,
        handle,
        displayName,
        bio: 'Créateur sur FASHART BUSINESS · Arts, mode et entrepreneuriat professionnel.',
        styleSignature: 'Art & Business',
        profileStatus: 'Créateur Indépendant',
        preferredMusicUrl: '',
        preferredMusicTitle: '',
        isPublic: true,
        followersCount: 0,
        followingCount: 0,
        createdAtMs: Date.now(),
      };
    }

    const d = publicSnap.data();
    return {
      uid: String(d.uid || uid),
      handle: String(d.handle || '@createur'),
      displayName: String(d.displayName || displayName),
      bio: String(d.bio || ''),
      styleSignature: String(d.styleSignature || 'Art & Mode'),
      profileStatus: d.profileStatus ? String(d.profileStatus) : 'Créateur Indépendant',
      preferredMusicUrl: d.preferredMusicUrl ? String(d.preferredMusicUrl) : '',
      preferredMusicTitle: d.preferredMusicTitle ? String(d.preferredMusicTitle) : '',
      isPublic: true,
      followersCount: Number(d.followersCount || 0),
      followingCount: Number(d.followingCount || 0),
      createdAtMs: toMillis(d.createdAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, publicPath);
  }
}

export async function updateCreatorProfile(
  uid: string,
  updates: {
    displayName: string;
    handle: string;
    bio: string;
    styleSignature: string;
    profileStatus?: string;
    preferredMusicUrl?: string;
    preferredMusicTitle?: string;
  },
): Promise<void> {
  const path = `publicProfiles/${uid}`;
  const cleanHandle = (
    updates.handle.trim().startsWith('@') ? updates.handle.trim() : `@${updates.handle.trim()}`
  ).slice(0, FIELD_LIMITS.handleMax);

  const payload: Record<string, unknown> = {
    displayName: updates.displayName.trim().slice(0, FIELD_LIMITS.displayNameMax) || 'Créateur Mode',
    handle: cleanHandle.length >= 2 ? cleanHandle : '@createur',
    bio: updates.bio.trim().slice(0, FIELD_LIMITS.bioMax),
    styleSignature: updates.styleSignature.trim().slice(0, FIELD_LIMITS.styleSignatureMax) || 'Mode',
    updatedAt: serverTimestamp(),
  };
  if (typeof updates.profileStatus === 'string') {
    payload.profileStatus = updates.profileStatus.trim().slice(0, FIELD_LIMITS.profileStatusMax);
  }
  if (typeof updates.preferredMusicUrl === 'string') {
    payload.preferredMusicUrl = updates.preferredMusicUrl.trim().slice(0, FIELD_LIMITS.musicUrlMax);
  }
  if (typeof updates.preferredMusicTitle === 'string') {
    payload.preferredMusicTitle = updates.preferredMusicTitle.trim().slice(0, FIELD_LIMITS.soundTitleMax);
  }

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'publicProfiles', uid), payload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPublicPosts(): Promise<FashionPost[]> {
  const path = 'posts';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'public'),
      limit(60),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          authorId: String(d.authorId),
          authorName: String(d.authorName),
          authorHandle: String(d.authorHandle),
          caption: String(d.caption),
          category: d.category as FashionCategory,
          season: String(d.season),
          city: String(d.city),
          soundTitle: String(d.soundTitle),
          musicUrl: d.musicUrl ? String(d.musicUrl) : '',
          mediaType: d.mediaType === 'video' ? ('video' as const) : ('image' as const),
          mediaUrl: String(d.mediaUrl),
          accentColor: String(d.accentColor || '#9f1239'),
          tags: Array.isArray(d.tags) ? d.tags.map(String).slice(0, FIELD_LIMITS.tagsMaxCount) : [],
          piecesSummary: String(d.piecesSummary || ''),
          contactWhatsapp: String(d.contactWhatsapp || ''),
          visibility: 'public' as const,
          likesCount: Number(d.likesCount || 0),
          commentsCount: Number(d.commentsCount || 0),
          savesCount: Number(d.savesCount || 0),
          createdAtMs: toMillis(d.createdAt),
          isCurated: false,
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserInteractions(uid: string): Promise<{
  likedIds: string[];
  bookmarkedIds: string[];
  followingIds: string[];
}> {
  try {
    const [likesSnap, bookmarksSnap, followingSnap] = await Promise.all([
      getDocs(query(collection(db, `users/${uid}/likes`), where('userId', '==', uid), limit(100))),
      getDocs(query(collection(db, `users/${uid}/bookmarks`), where('userId', '==', uid), limit(100))),
      getDocs(query(collection(db, `users/${uid}/following`), where('userId', '==', uid), limit(100))),
    ]);
    return {
      likedIds: likesSnap.docs.map((d) => d.id),
      bookmarkedIds: bookmarksSnap.docs.map((d) => d.id),
      followingIds: followingSnap.docs.map((d) => d.id),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}`);
  }
}

export interface CreatePostInput {
  authorId: string;
  authorName: string;
  authorHandle: string;
  caption: string;
  category: FashionCategory;
  season: string;
  city: string;
  soundTitle: string;
  musicUrl?: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  accentColor: string;
  tags: string[];
  piecesSummary: string;
  contactWhatsapp: string;
}

export async function createFashionPost(input: CreatePostInput): Promise<FashionPost> {
  const topicCheck = validateFashionTopic(`${input.caption} ${input.piecesSummary} ${input.tags.join(' ')}`);
  if (!topicCheck.valid) {
    throw new Error(topicCheck.reason);
  }

  const postId = `look_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `posts/${postId}`;

  const cleanTags = input.tags
    .map((t) => t.replace(/^#/, '').trim().slice(0, FIELD_LIMITS.tagMaxLen))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.tagsMaxCount);

  const payload = {
    authorId: input.authorId,
    authorName: input.authorName.trim().slice(0, FIELD_LIMITS.displayNameMax) || 'Créateur',
    authorHandle: input.authorHandle.trim().slice(0, FIELD_LIMITS.handleMax) || '@createur',
    caption: input.caption.trim().slice(0, FIELD_LIMITS.captionMax),
    category: input.category,
    season: input.season.trim().slice(0, FIELD_LIMITS.seasonMax) || 'Collection 2026',
    city: input.city.trim().slice(0, FIELD_LIMITS.cityMax) || 'Kinshasa',
    soundTitle: input.soundTitle.trim().slice(0, FIELD_LIMITS.soundTitleMax) || 'Atelier · Ambiance Création',
    musicUrl: (input.musicUrl || '').trim().slice(0, FIELD_LIMITS.musicUrlMax),
    mediaType: input.mediaType,
    mediaUrl: input.mediaUrl.trim().slice(0, FIELD_LIMITS.mediaUrlMax),
    accentColor: input.accentColor.slice(0, 24) || '#e11d48',
    tags: cleanTags,
    piecesSummary: input.piecesSummary.trim().slice(0, FIELD_LIMITS.piecesSummaryMax),
    contactWhatsapp: input.contactWhatsapp.trim().slice(0, FIELD_LIMITS.whatsappMax),
    visibility: 'public' as const,
    likesCount: 0,
    commentsCount: 0,
    savesCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'posts', postId), payload);
    return {
      id: postId,
      ...payload,
      createdAtMs: Date.now(),
      isCurated: false,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFashionPost(postId: string): Promise<void> {
  const path = `posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'posts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleLikePost(
  uid: string,
  postId: string,
  currentlyLiked: boolean,
): Promise<void> {
  const path = `posts/${postId}`;
  const likeRef = doc(db, 'users', uid, 'likes', postId);
  const postRef = doc(db, 'posts', postId);

  try {
    const batch = writeBatch(db);
    if (currentlyLiked) {
      batch.delete(likeRef);
      batch.update(postRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(likeRef, {
        userId: uid,
        targetId: postId,
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleBookmarkPost(
  uid: string,
  postId: string,
  currentlyBookmarked: boolean,
): Promise<void> {
  const path = `posts/${postId}`;
  const bookmarkRef = doc(db, 'users', uid, 'bookmarks', postId);
  const postRef = doc(db, 'posts', postId);

  try {
    const batch = writeBatch(db);
    if (currentlyBookmarked) {
      batch.delete(bookmarkRef);
      batch.update(postRef, {
        savesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(bookmarkRef, {
        userId: uid,
        targetId: postId,
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, {
        savesCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPostComments(
  postId: string,
  includeLegacySubcollection = true,
): Promise<FashionComment[]> {
  const byId = new Map<string, FashionComment>();
  try {
    const publicQ = query(
      collection(db, 'publicComments'),
      where('postVisibility', '==', 'public'),
      where('postId', '==', postId),
      limit(60),
    );
    const publicSnap = await getDocs(publicQ);
    publicSnap.docs.forEach((d) => {
      const data = d.data();
      byId.set(d.id, {
        id: d.id,
        postId: String(data.postId),
        authorId: String(data.authorId),
        authorName: String(data.authorName),
        authorHandle: String(data.authorHandle),
        text: String(data.text),
        createdAtMs: toMillis(data.createdAt),
      });
    });

    if (includeLegacySubcollection && !postId.startsWith('curated_') && !postId.startsWith('local_')) {
      try {
        const legacyQ = query(
          collection(db, `posts/${postId}/comments`),
          where('postVisibility', '==', 'public'),
          limit(40),
        );
        const legacySnap = await getDocs(legacyQ);
        legacySnap.docs.forEach((d) => {
          if (!byId.has(d.id)) {
            const data = d.data();
            byId.set(d.id, {
              id: d.id,
              postId: String(data.postId),
              authorId: String(data.authorId),
              authorName: String(data.authorName),
              authorHandle: String(data.authorHandle),
              text: String(data.text),
              createdAtMs: toMillis(data.createdAt),
            });
          }
        });
      } catch {
        // Legacy subcollection optional fallback
      }
    }

    return Array.from(byId.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `publicComments`);
  }
}

export function subscribePostComments(
  postId: string,
  onComments: (comments: FashionComment[]) => void,
): () => void {
  const q = query(
    collection(db, 'publicComments'),
    where('postVisibility', '==', 'public'),
    where('postId', '==', postId),
    limit(60),
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: FashionComment[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            postId: String(data.postId),
            authorId: String(data.authorId),
            authorName: String(data.authorName),
            authorHandle: String(data.authorHandle),
            text: String(data.text),
            createdAtMs: toMillis(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onComments(list);
    },
    (err) => {
      console.error('Comments live subscription error:', err);
    },
  );
}

export async function addFashionComment(input: {
  postId: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  text: string;
  isCommunityPost?: boolean;
}): Promise<FashionComment> {
  const topicCheck = validateFashionTopic(input.text);
  if (!topicCheck.valid) {
    throw new Error(topicCheck.reason);
  }

  const commentId = `com_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `publicComments/${commentId}`;
  const cleanName = input.authorName.trim().slice(0, FIELD_LIMITS.displayNameMax) || 'Créateur';
  const cleanHandle = input.authorHandle.trim().slice(0, FIELD_LIMITS.handleMax) || '@createur';
  const cleanText = input.text.trim().slice(0, FIELD_LIMITS.commentMax);

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'publicComments', commentId), {
      postId: input.postId,
      postVisibility: 'public',
      authorId: input.authorId,
      authorName: cleanName,
      authorHandle: cleanHandle,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
    if (input.isCommunityPost && !input.postId.startsWith('curated_') && !input.postId.startsWith('local_')) {
      batch.update(doc(db, 'posts', input.postId), {
        commentsCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();

    return {
      id: commentId,
      postId: input.postId,
      authorId: input.authorId,
      authorName: cleanName,
      authorHandle: cleanHandle,
      text: cleanText,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleFollowCreator(
  uid: string,
  targetUserId: string,
  currentlyFollowing: boolean,
): Promise<void> {
  const path = `users/${uid}/following/${targetUserId}`;
  const followRef = doc(db, 'users', uid, 'following', targetUserId);
  const myProfileRef = doc(db, 'publicProfiles', uid);
  const targetProfileRef = doc(db, 'publicProfiles', targetUserId);

  try {
    const targetSnap = await getDoc(targetProfileRef);
    if (!targetSnap.exists()) return;

    const batch = writeBatch(db);
    if (currentlyFollowing) {
      batch.delete(followRef);
      batch.update(myProfileRef, {
        followingCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
      batch.update(targetProfileRef, {
        followersCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(followRef, {
        userId: uid,
        targetId: targetUserId,
        createdAt: serverTimestamp(),
      });
      batch.update(myProfileRef, {
        followingCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      batch.update(targetProfileRef, {
        followersCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
