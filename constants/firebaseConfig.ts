import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
apiKey: "AIzaSyDl29Woy0VDNo0BLfKcYGO8I72ztVDc1xQ",
authDomain: "fir-mhsexpo-39ee7.firebaseapp.com",
projectId: "fir-mhsexpo-39ee7",
storageBucket: "fir-mhsexpo-39ee7.firebasestorage.app",
messagingSenderId: "973901411778",
appId: "1:973901411778:web:786a07a7237b8ce7b6925b",
measurementId: "G-H3M5ER5KEN",
};


const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;