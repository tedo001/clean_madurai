# Clean Madurai - Firebase & AI Setup Guide

## 1. Firebase Project Setup
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Create a new project named `Clean Madurai`.
3. Enable **Authentication** and add **Google** and **Phone** providers.
4. Create a **Cloud Firestore** database in test mode (or use rules below).
5. Enable **Cloud Storage**.
6. Enable **Cloud Functions** (requires Blaze plan).
7. Enable **Firebase Hosting**.

## 2. Firestore Security Rules
Copy these into your Firebase Console > Firestore > Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper functions
    function isAuthenticated() { return request.auth != null; }
    function isAdmin() { return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'; }
    function isWorker() { return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'worker'; }

    match /users/{userId} {
      allow read: if isAuthenticated();
      allow write: if request.auth.uid == userId || isAdmin();
    }

    match /complaints/{complaintId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAdmin() || isWorker() || (isAuthenticated() && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['upvotes']));
      allow delete: if isAdmin();
    }

    match /notifications/{notifId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAdmin();
      allow update: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
  }
}
```

## 3. Cloud Functions (index.js)
Basic implementation for auto-assignment and notifications:

```javascript
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.onComplaintCreated = functions.firestore
    .document('complaints/{complaintId}')
    .onCreate(async (snap, context) => {
        const data = snap.data();
        
        // 1. Auto-assign ward (if not already set by AI)
        if (!data.ward) {
            // Logic to determine ward from lat/lng
            await snap.ref.update({ ward: 1 }); 
        }

        // 2. Notify Admins
        const admins = await admin.firestore().collection('users').where('role', '==', 'admin').get();
        const notifications = admins.docs.map(doc => {
            return admin.firestore().collection('notifications').add({
                userId: doc.id,
                complaintId: context.params.complaintId,
                message: `New ${data.issueType} report in Ward ${data.ward}`,
                read: false,
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            });
        });
        return Promise.all(notifications);
    });

exports.onStatusChange = functions.firestore
    .document('complaints/{complaintId}')
    .onUpdate(async (change, context) => {
        const newData = change.after.data();
        const oldData = change.before.data();

        if (newData.status !== oldData.status) {
            // Send Push Notification via FCM
            const payload = {
                notification: {
                    title: 'Complaint Update',
                    body: `Your complaint status is now: ${newData.status}`,
                }
            };
            return admin.messaging().sendToTopic(`user_${newData.userId}`, payload);
        }
        return null;
    });
```

## 4. Deployment
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize: `firebase init`
4. Build App: `npm run build`
5. Deploy: `firebase deploy`

---

## 🎤 GDG Hackathon Pitch (3 Minutes)

**Hook:** "Madurai is the Athens of the East, but its beauty is often masked by garbage piles and overflowing drains. Citizens complain, but where does the complaint go? Into a black hole."

**Problem:** "Lack of transparency and delayed resolution in civic issues leads to public frustration and health hazards."

**Solution:** "Introducing **Clean Madurai**. A Firebase-powered civic reporting platform that bridges the gap between citizens and the PWD."

**Key Features:**
1. **AI-First Reporting:** Gemini automatically classifies issues, detects duplicates, and predicts hotspots for preemptive action.
2. **Real-time Transparency:** Citizens track their complaints from submission to resolution with photo evidence.
3. **Admin Intelligence:** A data-driven dashboard for PWD officials to manage workloads and meet SLAs.

**Differentiator:** "Unlike generic portals, Clean Madurai uses Gemini to predict where the next drainage blockage will happen *before* it overflows, allowing for predictive maintenance."

**Roadmap:** "Integration with IoT sensors in smart bins and automated drone surveillance for large-scale garbage detection."

**Closing:** "Let's make Madurai not just ancient, but the cleanest city in India. Thank you."
