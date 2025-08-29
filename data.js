export const projectData = {
"app.json": `
{
  "expo": {
    "name": "twitter-reddit-clone",
    "slug": "twitter-reddit-clone",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.yourcompany.twitterredditclone"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "package": "com.yourcompany.twitterredditclone"
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      "expo-router",
      "react-native-reanimated/plugin"
    ],
    "extra": {
      "eas": {
        "projectId": "YOUR_EAS_PROJECT_ID"
      },
      "firebase": {
        "apiKey": "YOUR_API_KEY",
        "authDomain": "YOUR_AUTH_DOMAIN",
        "projectId": "YOUR_PROJECT_ID",
        "storageBucket": "YOUR_STORAGE_BUCKET",
        "messagingSenderId": "YOUR_MESSAGING_SENDER_ID",
        "appId": "YOUR_APP_ID"
      }
    },
    "scheme": "myapp"
  }
}
`,
"babel.config.js": `
module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'nativewind/babel',
      'react-native-reanimated/plugin',
    ],
  };
};
`,
"firestore.indexes.json": `
{
  "indexes": [
    {
      "collectionGroup": "posts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "comments",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "postId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "items",
      "queryScope": "COLLECTION_GROUP",
      "fields": [
        { "fieldPath": "uid", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "conversations",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "memberIds", "arrayConfig": "CONTAINS" },
        { "fieldPath": "updatedAt", "order": "DESCENDING" }
      ]
    }
  ],
  "fieldOverrides": []
}
`,
"firestore.rules": `
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
  

    function isSignedIn() {
      return request.auth != null;
    }
    

    function isOwner(userId) {
      return request.auth.uid == userId;
    }


    match /users/{userId} {
      allow read: if true;
      allow create: if isOwner(userId);
      allow update: if isOwner(userId)

                    && !('proEntitled' in request.resource.data)
                    && !('rcCustomerId' in request.resource.data);
    }
    

    match /posts/{postId} {
      allow read: if resource.data.status == 'active';
      allow create: if isSignedIn() 
                    && request.resource.data.authorId == request.auth.uid
                    && request.resource.data.status == 'active'; // Status must be checked by function
      allow update: if isSignedIn() 
                    && resource.data.authorId == request.auth.uid
                    && request.resource.data.status == 'active'; // Can't edit a rejected post
      allow delete: if isSignedIn() && resource.data.authorId == request.auth.uid;
    }
    

    match /posts/{postId}/likes/{userId} {
      allow read: if false;
      allow write: if isOwner(userId); // Create/delete like
    }
    

    match /posts/{postId}/comments/{commentId} {
      allow read: if resource.data.status == 'active';
      allow create: if isSignedIn() && request.resource.data.authorId == request.auth.uid;
      allow update, delete: if isSignedIn() && resource.data.authorId == request.auth.uid;
    }
    

    match /follows/{userId}/following/{targetId} {
      allow read, write: if isOwner(userId);
    }
    match /follows/{userId}/followers/{followerId} {
       allow read: if true;

       allow write: if false; 
    }
    

    match /conversations/{convId} {
      allow read, update: if isSignedIn() && request.auth.uid in resource.data.memberIds;
      allow create: if isSignedIn() && request.auth.uid in request.resource.data.memberIds;
    }


    match /conversations/{convId}/messages/{msgId} {
      allow read: if isSignedIn() && request.auth.uid in get(/databases/$(database)/documents/conversations/$(convId)).data.memberIds;
      allow create: if isSignedIn() && request.resource.data.senderId == request.auth.uid 
                  && request.auth.uid in get(/databases/$(database)/documents/conversations/$(convId)).data.memberIds;
    }
    

    match /notifications/{userId}/items/{notifId} {
      allow read, write: if isOwner(userId);
    }
    

    match /config/profanity {
      allow read: if isSignedIn();
      allow write: if false; // Must be updated via Admin SDK in a function
    }
  }
}
`,
"package.json": `
{
  "name": "twitter-reddit-clone",
  "version": "1.0.0",
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  },
  "dependencies": {
    "@react-navigation/bottom-tabs": "^6.5.20",
    "@react-navigation/native": "^6.1.17",
    "@react-navigation/native-stack": "^6.9.26",
    "@shopify/flash-list": "1.6.3",
    "expo": "~51.0.8",
    "expo-constants": "~16.0.1",
    "expo-linking": "~6.3.1",
    "expo-notifications": "~0.28.3",
    "expo-router": "~3.5.14",
    "expo-status-bar": "~1.12.1",
    "firebase": "^10.12.2",
    "nativewind": "^2.0.11",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "react-native": "0.74.1",
    "react-native-gesture-handler": "~2.16.1",
    "react-native-gifted-chat": "^2.4.0",
    "react-native-purchases": "^7.30.0",
    "react-native-reanimated": "~3.10.1",
    "react-native-safe-area-context": "4.10.1",
    "react-native-screens": "3.31.1",
    "react-native-vector-icons": "^10.1.0",
    "react-native-web": "~0.19.10",
    "unique-names-generator": "^4.7.1"
  },
  "devDependencies": {
    "@babel/core": "^7.20.0",
    "@types/react": "~18.2.45",
    "@types/react-native-vector-icons": "^6.4.18",
    "tailwindcss": "3.3.2",
    "typescript": "~5.3.3"
  },
  "private": true
}
`,
"storage.rules": `
rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {
    

    function isSignedIn() {
      return request.auth != null;
    }
    

    match /users/{userId}/{allPaths=**} {

      allow write: if isSignedIn() && request.auth.uid == userId;
    }




    allow read: if true;
  }
}
`,
"tailwind.config.js": `
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}", 
    "./components/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
`,
"types.ts": `
import { Timestamp } from "firebase/firestore";

export interface User {
  username: string;
  avatarUrl: string;
  gender: 'male' | 'female' | 'non-binary' | 'private';
  createdAt: Timestamp;
  proEntitled: boolean;
  rcCustomerId?: string;
  stats: {
    posts: number;
    followers: number;
    following: number;
  };
  settings: {
    pushEnabled: boolean;
    theme: 'dark' | 'light' | 'system';
  };
}

export interface Poll {
  options: {
    id: string;
    text: string;
    votes: number;
  }[];
  multi: boolean;
  closesAt?: Timestamp;
}

export interface Post {
  authorId: string;
  text: string;
  imageUrl?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  likeCount: number;
  commentCount: number;
  poll?: Poll;
  status: 'active' | 'rejected' | 'pending';
}

export interface Like {
  createdAt: Timestamp;
}

export interface Comment {
  authorId: string;
  text: string;
  createdAt: Timestamp;
  parentId?: string; // For nesting replies
  depth: number;
  likeCount: number;
  status: 'active' | 'rejected' | 'pending';
}

export interface Follow {
  createdAt: Timestamp;
}

export interface Message {
  _id: string; // For Gifted Chat
  senderId: string;
  text?: string;
  imageUrl?: string;
  createdAt: Timestamp;
  readBy: string[];
  user: { // For Gifted Chat
    _id: string;
    name: string;
    avatar: string;
  };
}

export interface Conversation {
  memberIds: string[];
  lastMessage?: {
    text: string;
    senderId: string;
    createdAt: Timestamp;
  };
  updatedAt: Timestamp;
}

export interface Notification {
  type: 'like' | 'reply' | 'mention' | 'follow' | 'message' | 'system';
  ref?: {
    postId?: string;
    commentId?: string;
    convId?: string;
  };
  fromUser?: { // Optional info about who triggered it
    id: string;
    username: string;
    avatarUrl: string;
  }
  createdAt: Timestamp;
  read: boolean;
}

export interface ProfanityConfig {
  words: string[];
  phrases: string[];
}
`,
"functions/package.json": `
{
  "name": "functions",
  "scripts": {
    "lint": "eslint --ext .js,.ts .",
    "build": "tsc",
    "serve": "npm run build && firebase emulators:start --only functions",
    "shell": "npm run build && firebase functions:shell",
    "start": "npm run shell",
    "deploy": "firebase deploy --only functions",
    "logs": "firebase functions:log"
  },
  "engines": {
    "node": "18"
  },
  "main": "lib/index.js",
  "dependencies": {
    "firebase-admin": "^12.1.0",
    "firebase-functions": "^5.0.1",
    "unique-names-generator": "^4.7.1"
  },
  "devDependencies": {
    "@typescript-eslint/eslint-plugin": "^5.12.0",
    "@typescript-eslint/parser": "^5.12.0",
    "eslint": "^8.9.0",
    "eslint-config-google": "^0.14.0",
    "eslint-plugin-import": "^2.25.4",
    "typescript": "^4.9.0",
    "firebase-functions-test": "^3.1.0"
  },
  "private": true
}
`,
"functions/tsconfig.json": `
{
  "compilerOptions": {
    "module": "commonjs",
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "outDir": "lib",
    "sourceMap": true,
    "strict": true,
    "target": "es2021",
    "esModuleInterop": true,
    "resolveJsonModule": true
  },
  "compileOnSave": true,
  "include": [
    "src"
  ]
}
`,
"functions/src/index.ts": `
import * as admin from "firebase-admin";

admin.initializeApp();

export * from "./posts";
export * from "./messages";
export * from "./polls";
export * from "./webhooks";
export * from "./admin";
`,
"functions/src/types.ts": `




export * from "../../../types";
`,
"functions/src/posts.ts": `
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { Post, Comment } from "./types";
import { sanitizeAndCheckText } from "./utils/moderation";

const db = admin.firestore();

export const onPostCreate = functions.firestore
  .document("posts/{postId}")
  .onCreate(async (snap, context) => {
    const post = snap.data() as Post;
    const { postId } = context.params;


    const isClean = await sanitizeAndCheckText(post.text);
    if (!isClean) {
      await snap.ref.update({ status: "rejected" });

      return;
    }


    const userRef = db.doc(\`users/\${post.authorId}\`);
    await userRef.update({ "stats.posts": admin.firestore.FieldValue.increment(1) });


    console.log(\`New post \${postId} created by \${post.authorId}\`);
  });

export const onCommentCreate = functions.firestore
  .document("posts/{postId}/comments/{commentId}")
  .onCreate(async (snap, context) => {
    const comment = snap.data() as Comment;
    const { postId } = context.params;


    const isClean = await sanitizeAndCheckText(comment.text);
    if (!isClean) {
      await snap.ref.update({ status: "rejected" });
      return;
    }


    const postRef = db.doc(\`posts/\${postId}\`);
    await postRef.update({ commentCount: admin.firestore.FieldValue.increment(1) });
    

    const postDoc = await postRef.get();
    const post = postDoc.data() as Post;

    if (post && post.authorId !== comment.authorId) {
        const notificationRef = db.collection(\`notifications/\${post.authorId}/items\`).doc();
        await notificationRef.set({
            type: "reply",
            ref: { postId },
            fromUser: { id: comment.authorId, /* fetch username/avatar */ },
            createdAt: admin.firestore.Timestamp.now(),
            read: false,
        });
    }


  });

export const onLikeCreate = functions.firestore
  .document("posts/{postId}/likes/{userId}")
  .onCreate(async (snap, context) => {
    const { postId, userId } = context.params;
    const postRef = db.doc(\`posts/\${postId}\`);


    await postRef.update({ likeCount: admin.firestore.FieldValue.increment(1) });
    
    const postDoc = await postRef.get();
    const post = postDoc.data() as Post;
    

    if (post && post.authorId !== userId) {
        const notificationRef = db.collection(\`notifications/\${post.authorId}/items\`).doc();
        await notificationRef.set({
            type: "like",
            ref: { postId },
            fromUser: { id: userId, /* fetch username/avatar */ },
            createdAt: admin.firestore.Timestamp.now(),
            read: false,
        });
    }
  });



`,
"functions/src/messages.ts": `
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { Message, Conversation } from "./types";

const db = admin.firestore();

export const onMessageCreate = functions.firestore
  .document("conversations/{convId}/messages/{msgId}")
  .onCreate(async (snap, context) => {
    const message = snap.data() as Message;
    const { convId } = context.params;
    const convRef = db.doc(\`conversations/\${convId}\`);


    await convRef.update({
      lastMessage: {
        text: message.text || "Image",
        senderId: message.senderId,
        createdAt: message.createdAt,
      },
      updatedAt: message.createdAt,
    });


    const convDoc = await convRef.get();
    const conversation = convDoc.data() as Conversation;
    
    const tokens: string[] = []; // You would get these from user documents
    const payload = {
      notification: {
        title: \`New message from \${message.user.name}\`,
        body: message.text || "Sent an image.",
      },
      data: {
        convId,
      }
    };

    conversation.memberIds.forEach(memberId => {
      if (memberId !== message.senderId) {



        console.log(\`Would send push to \${memberId}\`);
      }
    });

    if (tokens.length > 0) {

    }
  });
`,
"functions/src/polls.ts": `
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { Post } from "./types";

const db = admin.firestore();

interface VoteData {
  postId: string;
  optionId: string;
}


export const voteOnPoll = functions.https.onCall(async (data: VoteData, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "You must be logged in to vote.");
  }

  const { postId, optionId } = data;
  const userId = context.auth.uid;

  const postRef = db.doc(\`posts/\${postId}\`);

  const voteRef = db.doc(\`posts/\${postId}/voters/\${userId}\`);

  try {
    await db.runTransaction(async (transaction) => {
      const voteDoc = await transaction.get(voteRef);
      if (voteDoc.exists) {
        throw new functions.https.HttpsError("already-exists", "You have already voted on this poll.");
      }

      const postDoc = await transaction.get(postRef);
      if (!postDoc.exists) {
        throw new functions.https.HttpsError("not-found", "Post not found.");
      }
      
      const post = postDoc.data() as Post;
      if (!post.poll) {
        throw new functions.https.HttpsError("failed-precondition", "This post is not a poll.");
      }

      const optionIndex = post.poll.options.findIndex(opt => opt.id === optionId);
      if (optionIndex === -1) {
        throw new functions.https.HttpsError("not-found", "Poll option not found.");
      }


      const newOptions = [...post.poll.options];
      newOptions[optionIndex].votes += 1;
      
      transaction.update(postRef, { "poll.options": newOptions });
      transaction.set(voteRef, { createdAt: admin.firestore.Timestamp.now() });
    });

    return { success: true, message: "Vote cast successfully." };
  } catch (error) {
    console.error("Poll voting failed:", error);
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    throw new functions.https.HttpsError("internal", "An internal error occurred while casting your vote.");
  }
});
`,
"functions/src/webhooks.ts": `
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

const db = admin.firestore();



export const onRevenueCatWebhook = functions.https.onRequest(async (req, res) => {

  const providedAuth = req.headers.authorization;
  const expectedAuth = \`Bearer \${process.env.REVENUECAT_WEBHOOK_TOKEN}\`; // Set this in your function environment variables

  if (providedAuth !== expectedAuth) {
    res.status(401).send("Unauthorized");
    return;
  }

  const event = req.body.event;
  if (!event || !event.app_user_id || !event.entitlements) {
    res.status(400).send("Bad Request: Missing required event data.");
    return;
  }
  
  const userId = event.app_user_id; // This is your app's user ID (uid)
  const userRef = db.doc(\`users/\${userId}\`);

  try {

    const proEntitlement = event.entitlements.pro; // 'pro' is the ID of your entitlement in RevenueCat
    const isPro = proEntitlement && new Date(proEntitlement.expires_date) > new Date();


    await userRef.update({
      proEntitled: isPro,
      rcCustomerId: event.original_app_user_id, // Store the RevenueCat customer ID
    });
    
    console.log(\`Updated pro status for user \${userId} to \${isPro}\`);
    res.status(200).send("OK");
  } catch (error) {
    console.error("RevenueCat webhook processing failed:", error);
    res.status(500).send("Internal Server Error");
  }
});
`,
"functions/src/admin.ts": `
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { uniqueNamesGenerator, adjectives, animals, colors } from "unique-names-generator";

const db = admin.firestore();




export const createSeedData = functions.https.onCall(async (data, context) => {
  if (context.auth?.token.admin !== true) {
    throw new functions.https.HttpsError("permission-denied", "Must be an admin to run this operation.");
  }

  const batch = db.batch();
  const userIds: string[] = [];


  for (let i = 0; i < 10; i++) {
    const username = uniqueNamesGenerator({
      dictionaries: [adjectives, animals],
      separator: '-',
      length: 2,
    });

    const newUserRef = db.collection("users").doc();
    userIds.push(newUserRef.id);
    batch.set(newUserRef, {
      username: \`\${username}-\${Math.floor(Math.random() * 100)}\`,
      avatarUrl: \`https://api.dicebear.com/7.x/bottts/png?seed=\${username}\`,
      gender: 'private',
      createdAt: admin.firestore.Timestamp.now(),
      proEntitled: Math.random() > 0.8, // 20% chance of being pro
      stats: { posts: 0, followers: 0, following: 0 },
      settings: { pushEnabled: true, theme: 'dark' },
    });
  }


  for (let i = 0; i < 20; i++) {
    const authorId = userIds[Math.floor(Math.random() * userIds.length)];
    const newPostRef = db.collection("posts").doc();
    batch.set(newPostRef, {
      authorId: authorId,
      text: \`This is a sample post number \${i + 1} from a seeded user!\`,
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
      likeCount: 0,
      commentCount: 0,
      status: 'active',
    });
  }

  await batch.commit();

  return { success: true, message: "Seed data created successfully." };
});
`,
"functions/src/utils/moderation.ts": `
import * as admin from "firebase-admin";
import { ProfanityConfig } from "../types";

const db = admin.firestore();

let profanityConfig: ProfanityConfig | null = null;
let lastFetchTime = 0;

async function getProfanityList(): Promise<ProfanityConfig> {
  const now = Date.now();

  if (profanityConfig && now - lastFetchTime < 5 * 60 * 1000) {
    return profanityConfig;
  }

  const configDoc = await db.doc("config/profanity").get();
  if (configDoc.exists) {
    profanityConfig = configDoc.data() as ProfanityConfig;
    lastFetchTime = now;
    return profanityConfig;
  }
  

  return { words: [], phrases: [] };
}

export async function sanitizeAndCheckText(text: string): Promise<boolean> {
  const { words, phrases } = await getProfanityList();
  
  if (!text) return true;

  const lowerCaseText = text.toLowerCase();

  for (const word of words) {
    const regex = new RegExp(\`\\\\b\${word}\\\\b\`, "i");
    if (regex.test(lowerCaseText)) {
      console.log(\`Moderation failed: found word '\${word}'\`);
      return false;
    }
  }
  
  for (const phrase of phrases) {
    if (lowerCaseText.includes(phrase.toLowerCase())) {
        console.log(\`Moderation failed: found phrase '\${phrase}'\`);
        return false;
    }
  }

  return true;
}
`,

};
