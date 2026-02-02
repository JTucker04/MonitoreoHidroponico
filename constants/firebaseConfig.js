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

import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';

// ... config ...

// Inicializar Firebase (Compat)
let app;
if (!firebase.apps.length) {
  console.log("Firebase: Initializing app...");
  app = firebase.initializeApp(firebaseConfig);
  
  // COMENTADO TEMPORALMENTE: Persistencia puede causar bloqueos si hay datos corruptos
  // try {
  //   initializeAuth(app, {
  //     persistence: getReactNativePersistence(AsyncStorage)
  //   });
  //   console.log("Firebase: Auth initialized with AsyncStorage persistence");
  // } catch (e) {
  //   console.log("Firebase: Auth already initialized or error", e);
  // }

} else {
  console.log("Firebase: App already initialized");
  app = firebase.app();
}

const auth = firebase.auth();
// firebase.database.enableLogging(true); // Deshabilitamos logs ruidosos para limpiar consola

const db = firebase.database();
export { auth, db, firebaseConfig };
