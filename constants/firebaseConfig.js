import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/database';

// --- TUS CREDENCIALES (Cópialas de tu proyecto anterior o consola) ---
const firebaseConfig = {
  apiKey: "AIzaSyDOL9kmw40d3An7cLlbDXsfzSIuf7ecBWE",
  authDomain: "proyecto-hidroponico-1b4d4.firebaseapp.com",
  databaseURL: "https://proyecto-hidroponico-1b4d4-default-rtdb.firebaseio.com",
  projectId: "proyecto-hidroponico-1b4d4",
  storageBucket: "proyecto-hidroponico-1b4d4.firebasestorage.app",
  messagingSenderId: "188394028226",
  appId: "1:188394028226:web:e525c5eea7e58109c9cf5b",
  measurementId: "G-77C5D9Z0PH"
};

// Inicializar Firebase (Compat)
if (!firebase.apps.length) {
  console.log("Firebase: Initializing app...");
  firebase.initializeApp(firebaseConfig);
} else {
  console.log("Firebase: App already initialized");
}

const auth = firebase.auth();
console.log("Firebase Config: Auth instance created:", auth ? "YES" : "NO");
if (auth) {
    console.log("Firebase Config: Auth methods:", Object.keys(auth).filter(k => k.startsWith('sign')));
}

// Habilitar logs detallados de base de datos para depuración
firebase.database.enableLogging(true);

const db = firebase.database();

// Probemos sin forzar goOnline explicitamente al inicio para evitar crashes
// db.goOnline();

export { auth, db, firebaseConfig };
