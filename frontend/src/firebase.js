// // src/firebase.js
// import { initializeApp } from "firebase/app";
// import { getAuth } from "firebase/auth";  // ✅ You forgot this import earlier

// // Your web app's Firebase configuration
// const firebaseConfig = {
//   apiKey: "AIzaSyBx_VYfcaoet05AxbM6Jr15a6WI8cIahMQ",
//   authDomain: "reflexes-823f5.firebaseapp.com",
//   projectId: "reflexes-823f5",
//   storageBucket: "reflexes-823f5.appspot.com",   // ✅ fix this typo (.app → .appspot.com)
//   messagingSenderId: "918490960511",
//   appId: "1:918490960511:web:dacb1167b473dc0f6f654a"
// };

// // Initialize Firebase
// const app = initializeApp(firebaseConfig);

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCP1H0w2a6sRGMU828uLSdvJCH6wJkC_Ac",
  authDomain: "creditseva-80373.firebaseapp.com",
  projectId: "creditseva-80373",
  // storageBucket: "creditseva-80373.firebasestorage.app",
  storageBucket: "creditseva-80373.firebasestorage.app",
  messagingSenderId: "1010842801727",
  appId: "1:1010842801727:web:29b7bfb48c2eb34f4bca8a",
  measurementId: "G-ZF0C03C01Y"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
const auth = getAuth(app);

export { db,app, auth };
