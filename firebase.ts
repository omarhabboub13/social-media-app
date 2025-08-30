// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAFiOAg2j4awNgv_7diWkuD0edkysFKPGo",
  authDomain: "posts-34409.firebaseapp.com",
  projectId: "posts-34409",
  storageBucket: "posts-34409.firebasestorage.app",
  messagingSenderId: "204919260379",
  appId: "1:204919260379:web:a1e78989f2e33afa87f8fe",
};


// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
